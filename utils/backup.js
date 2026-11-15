// نسخة احتياطية لطالب واحد كنص JSON، اختيارياً مشفّرة بكلمة مرور، مع معاينة قبل الاستعادة ونسخ محلية متعددة.
import { loadJSON, saveJSON } from './storage';
import { decryptText, encryptText, isEncrypted } from './crypto';

export const buildBackup = (p) => ({ kind: 'e-school-backup', v: 1, at: new Date().toISOString(), user: p.user, gradeId: p.gradeId, gems: p.gems, inv: p.inv, progress: p.progress });

const isStr = (x) => typeof x === 'string' && x.trim().length > 0 && x.length <= 120;

export function validateBackup(d) {
  if (!d || d.kind !== 'e-school-backup' || d.v !== 1) return null;
  const u = d.user;
  if (!u || !isStr(u.name) || !isStr(u.school) || !isStr(u.section)) return null;
  if (d.gradeId !== null && typeof d.gradeId !== 'string') return null;
  if (typeof d.gems !== 'number' || !isFinite(d.gems)) return null;
  const inv = d.inv || {};
  if (inv.owned !== undefined && !Array.isArray(inv.owned)) return null;
  if (!d.progress || typeof d.progress !== 'object' || Array.isArray(d.progress)) return null;
  const equipped = {};
  Object.keys(inv.equipped || {}).forEach((k) => { const v = inv.equipped[k]; if (typeof v === 'string') equipped[k] = v; });
  const log = (Array.isArray(inv.log) ? inv.log : []).filter((x) => x && typeof x.id === 'string' && typeof x.at === 'string').slice(-200);
  return {
    user: { name: u.name.trim(), school: u.school.trim(), section: u.section.trim() },
    gradeId: d.gradeId, gems: Math.max(0, Math.floor(d.gems)),
    inv: { owned: (inv.owned || []).filter((x) => typeof x === 'string'), equipped, log },
    progress: d.progress, at: typeof d.at === 'string' ? d.at : null,
  };
}

export function parseBackup(text) {
  try { return validateBackup(JSON.parse(String(text).trim())); } catch (e) { return null; }
}

// يُنتج نص النسخة: مشفراً إن وُجدت كلمة مرور.
export function makeBackupText(profile, password) {
  const json = JSON.stringify(buildBackup(profile));
  return password ? encryptText(json, password) : json;
}

// يقرأ نصاً مُلصقاً: status = ok | password (مشفرة وتحتاج كلمة) | wrong (كلمة خاطئة) | invalid.
export function readBackupText(text, password) {
  const t = String(text || '').trim();
  if (isEncrypted(t)) {
    if (!password) return { status: 'password' };
    const plain = decryptText(t, password);
    if (plain === null) return { status: 'wrong' };
    const data = parseBackup(plain);
    return data ? { status: 'ok', data } : { status: 'invalid' };
  }
  const data = parseBackup(t);
  return data ? { status: 'ok', data } : { status: 'invalid' };
}

// معاينة ما سيُستعاد.
export function previewOf(data) {
  const gp = data.progress || {};
  const grades = Object.keys(gp);
  const count = (key) => grades.reduce((s, g) => s + (Array.isArray(gp[g] && gp[g][key]) ? gp[g][key].length : 0), 0);
  const errs = grades.reduce((s, g) => s + Object.keys((gp[g] && gp[g].errors) || {}).length, 0);
  const days = grades.reduce((s, g) => s + Object.keys((gp[g] && gp[g].activity) || {}).length, 0);
  return { name: data.user.name, school: data.user.school, section: data.user.section, gradeId: data.gradeId, gems: data.gems, results: count('results'), notes: count('notes'), homework: count('homework'), errors: errs, days, at: data.at };
}

// ----- نسخ محلية متعددة (آخر 5) -----
const SNAP_KEY = 'school:backups:v1';
export const KEEP_COPIES = 5;
export const listSnapshots = () => loadJSON(SNAP_KEY, []);

export async function addSnapshot(profile, auto = false) {
  const list = await listSnapshots();
  const entry = { id: Date.now().toString(36), at: new Date().toISOString(), auto, name: profile.user ? profile.user.name : '', text: JSON.stringify(buildBackup(profile)) };
  const next = [entry, ...list].slice(0, KEEP_COPIES);
  await saveJSON(SNAP_KEY, next);
  return next;
}
export async function deleteSnapshot(id) {
  const next = (await listSnapshots()).filter((x) => x.id !== id);
  await saveJSON(SNAP_KEY, next);
  return next;
}

const DAY = 20 * 3600 * 1000;
export const backupDue = (lastIso, now = Date.now()) => !lastIso || now - new Date(lastIso).getTime() > DAY;
export function fmtWhen(iso) {
  if (!iso) return 'لا توجد نسخة بعد';
  const d = new Date(iso);
  const p = (n) => String(n).padStart(2, '0');
  return `${d.getDate()}/${d.getMonth() + 1}/${d.getFullYear()} الساعة ${p(d.getHours())}:${p(d.getMinutes())}`;
}
