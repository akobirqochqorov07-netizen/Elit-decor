/**
 * GET /api/telegram-check — Telegram sozlamalarini tekshirish uchun diagnostika endpointi.
 *
 * Production muhitida yopiq: faqat `TELEGRAM_CHECK_SECRET` environment o'zgaruvchisi
 * va mos `Authorization: Bearer <secret>` sarlavhasi bilan ishlaydi, aks holda 404 qaytaradi.
 */
import crypto from 'node:crypto';
import { NextRequest, NextResponse } from 'next/server';
import { getTelegramConfig } from '@/lib/telegram';
import { createRateLimiter, getClientIp } from '@/lib/rateLimit';

export const dynamic = 'force-dynamic';

const isRateLimited = createRateLimiter(5, 60_000);

function isAuthorized(req: NextRequest): boolean {
    if (process.env.NODE_ENV !== 'production') {
        return true;
    }

    const secret = (process.env.TELEGRAM_CHECK_SECRET ?? '').trim();
    if (secret.length < 16) return false;

    const authHeader = req.headers.get('authorization') ?? '';
    const match = authHeader.match(/^Bearer\s+(.+)$/i);
    if (!match) return false;

    const provided = Buffer.from(match[1].trim());
    const expected = Buffer.from(secret);
    if (provided.length !== expected.length) return false;

    return crypto.timingSafeEqual(provided, expected);
}

async function tg(token: string, method: string, query = '') {
    const r = await fetch(`https://api.telegram.org/bot${token}/${method}${query}`, {
        signal: AbortSignal.timeout(6000),
    });
    const data = await r.json().catch(() => ({}));
    return { ok: r.ok && data?.ok === true, data, status: r.status };
}

export async function GET(req: NextRequest): Promise<NextResponse> {
    if (!isAuthorized(req)) {
        return NextResponse.json({ error: 'Not Found' }, { status: 404 });
    }

    if (isRateLimited(getClientIp(req))) {
        return NextResponse.json({ error: 'Too Many Requests' }, { status: 429 });
    }

    const { token, chatIds } = getTelegramConfig();

    const result: Record<string, unknown> = {
        tokenSet: token.length > 0,
        tokenLooksOk: /^\d{6,}:[A-Za-z0-9_-]{30,}$/.test(token),
        chatIdCount: chatIds.length,
        tokenValid: false,
        chats: [] as unknown[],
    };

    if (token) {
        try {
            const me = await tg(token, 'getMe');
            result.tokenValid = me.ok;
            if (!me.ok) result.telegramError = `HTTP ${me.status}`;

            if (me.ok) {
                const chats = [];
                for (let i = 0; i < chatIds.length; i++) {
                    const id = chatIds[i];
                    const r = await tg(token, 'getChat', `?chat_id=${encodeURIComponent(id)}`);
                    chats.push({
                        n: i + 1,
                        reachable: r.ok,
                    });
                }
                result.chats = chats;
            }
        } catch {
            result.telegramError = "Telegramga ulanib bo'lmadi";
        }
    }

    const chats = result.chats as { reachable: boolean }[];
    result.ready = result.tokenValid === true && chats.some((c) => c.reachable);

    return NextResponse.json(result, { headers: { 'Cache-Control': 'no-store' } });
}
