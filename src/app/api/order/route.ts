/**
 * POST /api/order
 *
 * Buyurtmani qabul qiladi, barcha 10 ta katalog bo'limi (209 ta mahsulot) bo'yicha tekshiradi
 * va Telegram botga yuboradi. Bot token va chat ID FAQAT server environment o'zgaruvchilarida.
 */

import { NextRequest, NextResponse } from 'next/server';
import { getAllItems, type KarnizItem } from '@/data/karnizlar';
import { escHtml, sendTelegram, tashkentTime } from '@/lib/telegram';
import { asCleanString, createRateLimiter, getClientIp, sanitizePageUrl } from '@/lib/rateLimit';

const isRateLimited = createRateLimiter(5, 60_000);
const MAX_ORDER_ITEMS = 50;
const MAX_TELEGRAM_LEN = 3900;

interface OrderItem {
    kod: string;
    miqdor: number;
}

const ALL_ITEMS_MAP = new Map<string, KarnizItem>(getAllItems().map((item) => [item.kod, item]));

function generateOrderId(): string {
    const now = new Date();
    const pad = (n: number) => String(n).padStart(2, '0');
    return `${now.getFullYear().toString().slice(-2)}${pad(now.getMonth() + 1)}${pad(now.getDate())}-${pad(now.getHours())}${pad(now.getMinutes())}${pad(now.getSeconds())}`;
}

function buildTelegramMessage(
    orderId: string,
    fields: { ism: string; telefon: string; email: string; izoh: string; sahifaUrl: string },
    resolvedItems: Array<{ item: OrderItem; product: KarnizItem }>
): string {
    const itemLines = resolvedItems
        .map((r, i) => {
            const unit = r.product.birlik || 'p.m.';
            return `  ${i + 1}. ${escHtml(r.product.korsatiladigan_kod)} (${escHtml(r.product.katalog_nomi)}) — ${r.item.miqdor} ${escHtml(unit)}`;
        })
        .join('\n');

    const jamiMiqdor = resolvedItems.reduce((s, r) => s + r.item.miqdor, 0);

    const msg = `🛒 <b>BUYURTMA #${escHtml(orderId)}</b> (savat orqali)
👤 Ism: ${escHtml(fields.ism)}
📞 Telefon: ${escHtml(fields.telefon)}${fields.email ? `\n✉️ Email: ${escHtml(fields.email)}` : ''}${fields.izoh ? `\n💬 Izoh: ${escHtml(fields.izoh)}` : ''}

<b>Mahsulotlar:</b>
${itemLines}

Jami: ${resolvedItems.length} pozitsiya, ${jamiMiqdor} birlik
🕒 Vaqt: ${tashkentTime()}${fields.sahifaUrl ? `\n🌐 Sahifa: ${escHtml(fields.sahifaUrl)}` : ''}`;

    return msg.length > MAX_TELEGRAM_LEN ? `${msg.slice(0, MAX_TELEGRAM_LEN)}...` : msg;
}

export async function POST(req: NextRequest): Promise<NextResponse> {
    // 1. IP rate limit
    if (isRateLimited(getClientIp(req))) {
        return NextResponse.json({ error: "Juda ko'p so'rov. Biroz kuting." }, { status: 429 });
    }

    // 2. Parse JSON body safely
    let rawBody: unknown;
    try {
        rawBody = await req.json();
    } catch {
        return NextResponse.json({ error: "Noto'g'ri so'rov formati" }, { status: 400 });
    }

    if (!rawBody || typeof rawBody !== 'object' || Array.isArray(rawBody)) {
        return NextResponse.json({ error: "Noto'g'ri so'rov formati" }, { status: 400 });
    }

    const body = rawBody as Record<string, unknown>;

    // 3. Honeypot: agar "website" maydoni to'ldirilgan bo'lsa — bot
    if (typeof body.website === 'string' && body.website.trim().length > 0) {
        return NextResponse.json({ ok: true, orderId: '0000' });
    }

    // 4. Server-side strict validation
    const errors: string[] = [];

    const ism = asCleanString(body.ism, 101);
    if (ism.length < 2) errors.push("Ism noto'g'ri");
    if (ism.length > 100) errors.push('Ism juda uzun');

    const telefonRaw = asCleanString(body.telefon, 30);
    const phoneClean = telefonRaw.replace(/\s|\(|\)|-/g, '');
    if (!phoneClean || !/^\+?998\d{9}$/.test(phoneClean)) {
        errors.push("Telefon formati noto'g'ri (+998XXXXXXXXX)");
    }

    const email = asCleanString(body.email, 120);
    if (email.length > 0 && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        errors.push("Email formati noto'g'ri");
    }

    const izoh = asCleanString(body.izoh, 1001);
    if (izoh.length > 1000) errors.push('Izoh juda uzun');

    const sahifaUrl = sanitizePageUrl(body.sahifa_url);

    if (!Array.isArray(body.mahsulotlar) || body.mahsulotlar.length === 0) {
        errors.push("Savat bo'sh");
    } else if (body.mahsulotlar.length > MAX_ORDER_ITEMS) {
        errors.push(`Bir buyurtmada eng ko'pi bilan ${MAX_ORDER_ITEMS} ta mahsulot bo'lishi mumkin`);
    }

    if (errors.length > 0) {
        return NextResponse.json({ error: errors.join('. ') }, { status: 422 });
    }

    // 5. Barcha 10 ta bo'limdagi mahsulot kodlarini tekshirish
    const resolvedItems: Array<{ item: OrderItem; product: KarnizItem }> = [];
    const invalidKodlar: string[] = [];

    for (const rawItem of body.mahsulotlar as unknown[]) {
        if (!rawItem || typeof rawItem !== 'object' || Array.isArray(rawItem)) {
            return NextResponse.json({ error: "Noto'g'ri mahsulot formati" }, { status: 422 });
        }
        const rec = rawItem as Record<string, unknown>;
        const kod = asCleanString(rec.kod, 64);
        const miqdor = rec.miqdor;

        const product = ALL_ITEMS_MAP.get(kod);
        if (!product) {
            invalidKodlar.push(kod || '?');
            continue;
        }
        if (typeof miqdor !== 'number' || !Number.isInteger(miqdor) || miqdor <= 0 || miqdor > 10000) {
            return NextResponse.json({ error: `Noto'g'ri miqdor: ${kod}` }, { status: 422 });
        }
        resolvedItems.push({ item: { kod, miqdor }, product });
    }

    if (invalidKodlar.length > 0) {
        return NextResponse.json(
            { error: `Noto'g'ri mahsulot kodlari: ${invalidKodlar.slice(0, 5).join(', ')}` },
            { status: 422 }
        );
    }

    if (resolvedItems.length === 0) {
        return NextResponse.json({ error: 'Hech qanday mahsulot topilmadi' }, { status: 422 });
    }

    // 6. Buyurtma raqami va Telegram xabari
    const orderId = generateOrderId();
    const message = buildTelegramMessage(
        orderId,
        { ism, telefon: telefonRaw, email, izoh, sahifaUrl },
        resolvedItems
    );

    const sent = await sendTelegram(message);
    if (!sent.ok) {
        console.error(`[order] Telegram xato (${sent.reason}). OrderId: ${orderId}`);
        return NextResponse.json(
            { error: "Yuborib bo'lmadi. Qayta urinib ko'ring yoki qo'ng'iroq qiling." },
            { status: sent.reason === 'config' ? 503 : 502 }
        );
    }

    return NextResponse.json({ ok: true, orderId });
}
