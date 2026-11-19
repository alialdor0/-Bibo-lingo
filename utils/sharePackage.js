// حزمة مشاركة التقدم: ملخص للقراءة فقط يرسله الطالب لولي أمره أو معلمه، مشفراً بكلمة مرور.
// لا تحتوي أسئلة ولا إجابات ولا ملاحظات، ولا يمكن لاستيرادها أن يغيّر درجات أحد (لا دالة هنا تكتب في التقدم).
// تنبيه أمني: التشفير مبني على مكتبة داخلية (PBKDF2 + AES-CTR + HMAC) مختبَرة مقابل Node لكنها لم تخضع لمراجعة أمنية مستقلة.
import { decryptText, encryptText, isEncrypted } from './crypto';
import { buildFamilyReport } from './familyReport';
import { subjectStats, chapterProgress } from './stats';
import { qIndex } from './qindex';

export const SHARE_KIND = 'e-school-share';
export const SCOPES = [['week', 'ملخص الأسبوع'], ['subject', 'تقدمي في مادة'], ['exam', 'نتيجة اختبار']];
export const MIN_PASSWORD = 6;
export const MAX_BYTES = 60000;
export const SECURITY_NOTE = 'تنبيه: تشفير هذه الحزمة لم يخضع لمراجعة أمنية مستقلة. لا ترسل بها معلومات شديدة الحساسية، واختر كلمة مرور طويلة ولا تكتبها في نفس الرسالة.';

const clip = (s, n = 400) => String(s == null ? '' : s).slice(0, n);

export function buildPackage({ scope, gradeId, gp, user, subject, examId, now = new Date() }) {
  const base = { kind: SHARE_KIND, v: 1, scope, readOnly: true, created: now.toISOString(), student: { name: clip(user && user.name, 60) } };
  if (scope === 'week') {
    const r = buildFamilyReport(gradeId, gp, now);
    return { ...base, title: 'ملخص الأسبوع', lines: r.lines.map((l) => clip(l)), data: { activeDays: r.activeDays, minutes: r.minutes, accuracy: r.accuracy, trend: r.trend } };
  }
  if (scope === 'subject') {
    const s = subjectStats(gradeId, gp).find((x) => x.name === subject);
    if (!s) throw new Error('مادة غير موجودة');
    const cp = chapterProgress(gradeId, gp);
    const chs = qIndex(gradeId).chapters.filter((c) => c.subject === subject);
    const lines = [`أنجز ${s.doneChapters} من ${s.chapters} وحدات (${s.coverage}٪).`, s.avg === null ? 'لا اختبارات رسمية بعد.' : `معدل الاختبارات ${s.avg} من 100.`, `أخطاء مفتوحة: ${s.openErrors}.`, ...chs.map((c) => `${c.ch.title}: ${cp[c.key].done ? 'أنجزه' : 'لم ينجزه'}${cp[c.key].best !== null ? `، أفضل نتيجة ${cp[c.key].best}` : ''}`)];
    return { ...base, title: `تقدم في ${subject}`, lines: lines.slice(0, 40).map((l) => clip(l)), data: { subject, coverage: s.coverage, avg: s.avg } };
  }
  if (scope === 'exam') {
    const r = [...(gp.results || [])].reverse().find((x) => x.examId === examId);
    if (!r) throw new Error('اختبار غير موجود');
    return { ...base, title: `نتيجة: ${clip(r.title, 80)}`, lines: [`${clip(r.subject, 60)}: ${r.percent} من 100.`, `التاريخ: ${String(r.date).slice(0, 10)}.`, `عدد الأخطاء: ${(r.wrong || []).length}.`], data: { percent: r.percent } };
  }
  throw new Error('نطاق غير معروف');
}

export function encryptPackage(pkg, password) {
  if (!password || String(password).length < MIN_PASSWORD) throw new Error(`كلمة المرور أقل من ${MIN_PASSWORD} أحرف`);
  return encryptText(JSON.stringify(pkg), password);
}

// يتحقق من شكل الحزمة بصرامة، ويرفض أي شيء غير متوقع.
export function validatePackage(d) {
  if (!d || d.kind !== SHARE_KIND || d.v !== 1 || d.readOnly !== true) return null;
  if (!SCOPES.some(([k]) => k === d.scope)) return null;
  if (typeof d.title !== 'string' || !d.student || typeof d.student.name !== 'string') return null;
  if (!Array.isArray(d.lines) || d.lines.length > 40 || d.lines.some((l) => typeof l !== 'string' || l.length > 400)) return null;
  if (typeof d.created !== 'string' || Number.isNaN(new Date(d.created).getTime())) return null;
  return { kind: d.kind, v: 1, scope: d.scope, readOnly: true, created: d.created, student: { name: clip(d.student.name, 60) }, title: clip(d.title, 120), lines: d.lines.map((l) => clip(l)) };
}

// status: ok | password | wrong | invalid | toolarge
export function parsePackage(text, password) {
  const t = String(text || '').trim();
  if (t.length > MAX_BYTES) return { status: 'toolarge' };
  let json = t;
  if (isEncrypted(t)) {
    if (!password) return { status: 'password' };
    json = decryptText(t, password);
    if (json === null) return { status: 'wrong' };
  } else return { status: 'invalid' }; // لا نقبل حزماً غير مشفرة
  try { const pkg = validatePackage(JSON.parse(json)); return pkg ? { status: 'ok', pkg } : { status: 'invalid' }; } catch (e) { return { status: 'invalid' }; }
}
