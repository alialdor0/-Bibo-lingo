// قواعد نموذج الدخول (منطق صرف يُختبر خارج الواجهة).
export const missingFields = ({ name, school, section }) => [
  !String(name || '').trim() && 'الاسم', !String(school || '').trim() && 'المدرسة', !section && 'الشعبة',
].filter(Boolean);

// الرقم السري للملف اختياري: فارغ أو أربعة أرقام بالضبط.
export const newPinProblem = (pin) => (!pin || /^\d{4}$/.test(pin) ? '' : 'الرقم السري يجب أن يكون 4 أرقام، أو اتركه فارغاً.');
