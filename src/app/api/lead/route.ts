/**
 * POST /api/lead — qo'ng'iroq / kontakt so'rovi (mahsulotsiz).
 */

import { NextRequest, NextResponse } from 'next/server';
import { escHtml, sendTelegram, tashkentTime } from '@/lib/telegram';
import { asCleanString, createRateLimiter, getClientIp, sanitizePageUrl } from '@/lib/rateLimit';

const isRateLimited = createRateLimiter(5, 60_000);

export async function POST(req: NextRequest): Promise<NextResponse> {
    if (isRateLimited(getClientIp(req))) {
        return NextResponse.json({ error: "Juda ko'p so'rov. Biroz kuting." }, { status: 429 });
    }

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

    // Honeypot
    if (typeof body.website === 'string' && body.website.trim().length > 0) {
        return NextResponse.json({ ok: true });
    }

    const ism = asCleanString(body.ism, 101);
    const telefon = asCleanString(body.telefon, 30);
    const email = asCleanString(body.email, 120);
    const izoh = asCleanString(body.izoh, 1001);
    const manba = asCleanString(body.manba, 80) || 'Aloqa formasi';
    const sahifaUrl = sanitizePageUrl(body.sahifa_url);

    if (ism.length < 2 || ism.length > 100) {
        return NextResponse.json({ error: "Ism noto'g'ri" }, { status: 422 });
    }

    const digitsOnly = telefon.replace(/\D/g, '');
    if (digitsOnly.length < 7 || digitsOnly.length > 15) {
        return NextResponse.json({ error: "Telefon noto'g'ri" }, { status: 422 });
    }

    if (email.length > 0 && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        return NextResponse.json({ error: "Email formati noto'g'ri" }, { status: 422 });
    }

    if (izoh.length > 1000) {
        return NextResponse.json({ error: 'Izoh juda uzun' }, { status: 422 });
    }

    const message = `💬 <b>MUROJAAT</b> (oddiy so'rov, buyurtma emas)
📍 Manba: ${escHtml(manba)}
👤 Ism: ${escHtml(ism)}
📞 Telefon: ${escHtml(telefon)}${email ? `\n✉️ Email: ${escHtml(email)}` : ''}${izoh ? `\n💬 Izoh: ${escHtml(izoh)}` : ''}
🕒 Vaqt: ${tashkentTime()}${sahifaUrl ? `\n🌐 Sahifa: ${escHtml(sahifaUrl)}` : ''}`;

    const sent = await sendTelegram(message);
    if (!sent.ok) {
        console.error(`[lead] Telegram xato (${sent.reason})`);
        return NextResponse.json(
            { error: "Yuborib bo'lmadi. Qayta urinib ko'ring." },
            { status: sent.reason === 'config' ? 503 : 502 }
        );
    }

    return NextResponse.json({ ok: true });
}
