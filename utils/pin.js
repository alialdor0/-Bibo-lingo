// تجزئة الأرقام السرية (قفل خصوصية بسيط وليس تشفيراً).
import { sha256, toB64, utf8 } from './crypto';
export const pinHash = (scope, pin) => toB64(sha256(utf8(`e-school-${scope}:${pin}`)));

// حماية من التخمين: خمس محاولات حرة، ثم تعليق يتضاعف (30 ثانية، 60، 120 ... حتى 15 دقيقة).
export const FREE_TRIES = 5;
export const MAX_LOCK_MS = 15 * 60 * 1000;
export const lockoutMs = (fails) => (fails < FREE_TRIES ? 0 : Math.min(MAX_LOCK_MS, 30000 * 2 ** (fails - FREE_TRIES)));
// الزمن المتبقي للتعليق. يُقصّ عند الحد الأقصى حتى لا يُعلّق التطبيق طويلاً إن غُيّرت ساعة الجهاز.
export const lockRemainingMs = (st, now = Date.now()) => (st && st.until > now ? Math.min(st.until - now, MAX_LOCK_MS) : 0);
export const nextFail = (st, now = Date.now()) => { const n = ((st && st.n) || 0) + 1; return { n, until: now + lockoutMs(n) }; };
