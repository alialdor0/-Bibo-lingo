// تجزئة الأرقام السرية (قفل خصوصية بسيط وليس تشفيراً).
import { sha256, toB64, utf8 } from './crypto';
export const pinHash = (scope, pin) => toB64(sha256(utf8(`e-school-${scope}:${pin}`)));
