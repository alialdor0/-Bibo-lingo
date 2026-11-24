// أي حالة يظهر بها بيبو بحسب نتيجة الطالب. منطق صرف يُختبر خارج الواجهة.
export const BIBO_LABELS_AR = {
  welcome: 'ترحيب', celebrate: 'احتفال', attention: 'انتباه', encourage: 'تشجيع', sleep: 'نوم', thinking: 'تفكير', idea: 'فكرة',
};

// بعد اختبار: احتفال للنتيجة الممتازة، فكرة للمتوسطة (راجع أخطاءك)، تشجيع لما دون النجاح.
export const biboStateForPercent = (percent) => {
  const p = Number(percent) || 0;
  if (p >= 75) return 'celebrate';
  if (p >= 50) return 'idea';
  return 'encourage';
};

// في الرئيسية: نوم في الليل المتأخر (من العاشرة مساءً إلى الخامسة فجراً)، واحتفال عند إنجاز هدف اليوم، وإلا ترحيب هادئ.
export const isLate = (hour) => Number.isInteger(hour) && (hour >= 22 || hour < 5);
export const biboStateForHome = ({ pct, hour } = {}) => {
  if (isLate(hour)) return 'sleep';
  return (Number(pct) || 0) >= 100 ? 'celebrate' : 'welcome';
};

export const biboLabel = (state) => `بيبو، ${BIBO_LABELS_AR[state] || BIBO_LABELS_AR.welcome}`;
