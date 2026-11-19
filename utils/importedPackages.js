// الحزم المستوردة تُحفظ منفصلة عن تقدم الطالب تماماً، للاطلاع فقط.
import { loadJSON, saveJSON } from './storage';
const KEY = 'school:imports:v1';
export const MAX_IMPORTS = 20;
export const listImports = () => loadJSON(KEY, []);
export async function addImport(pkg) {
  const list = await listImports();
  const entry = { id: Date.now().toString(36), receivedAt: new Date().toISOString(), pkg };
  const next = [entry, ...list].slice(0, MAX_IMPORTS);
  await saveJSON(KEY, next); return next;
}
export async function removeImport(id) { const next = (await listImports()).filter((x) => x.id !== id); await saveJSON(KEY, next); return next; }
