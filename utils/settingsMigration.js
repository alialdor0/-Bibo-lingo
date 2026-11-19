// تحديد إعدادات الجهاز عند بدء التشغيل: المحفوظ حديثاً، وإلا المنقول من الحالة القديمة (v2 ثم v1)، وإلا الافتراضي.
import { DEFAULT_SETTINGS } from './profiles';

const obj = (x) => x && typeof x === 'object' && !Array.isArray(x);
export function resolveSettings({ saved, v2, v1 } = {}) {
  if (obj(saved)) return { ...DEFAULT_SETTINGS, ...saved };
  if (v2 && obj(v2.settings)) return { ...DEFAULT_SETTINGS, ...v2.settings };
  if (v1 && obj(v1.settings)) return { ...DEFAULT_SETTINGS, ...v1.settings };
  return { ...DEFAULT_SETTINGS };
}
