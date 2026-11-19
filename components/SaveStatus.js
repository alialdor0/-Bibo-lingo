// حالة الحفظ: نص ورمز (لا اللون وحده). عند الفشل يظهر زر لإعادة المحاولة.
import React, { useEffect, useState } from 'react';
import { useApp } from '../context/AppContext';
import { Btn, Card, Txt } from './UI';

export const ago = (ms, now = Date.now()) => {
  if (!ms) return 'لم يُحفظ بعد في هذه الجلسة';
  const s = Math.max(0, Math.round((now - ms) / 1000));
  if (s < 10) return 'الآن';
  if (s < 60) return 'منذ لحظات';
  const m = Math.round(s / 60);
  if (m < 60) return m === 1 ? 'منذ دقيقة' : m === 2 ? 'منذ دقيقتين' : `منذ ${m} دقائق`;
  const h = Math.round(m / 60);
  return h === 1 ? 'منذ ساعة' : h === 2 ? 'منذ ساعتين' : `منذ ${h} ساعات`;
};

export default function SaveStatus({ onlyError = false }) {
  const { theme, storageStatus, retrySave } = useApp();
  const [, tick] = useState(0);
  useEffect(() => { const iv = setInterval(() => tick((x) => x + 1), 30000); return () => clearInterval(iv); }, []);
  const s = storageStatus || { state: 'idle' };
  if (onlyError && s.state !== 'error') return null;
  if (s.state === 'error') {
    return (
      <Card style={{ borderColor: theme.danger, borderWidth: 2 }}>
        <Txt weight="800" color={theme.danger} accessibilityLiveRegion="polite">⚠ تعذّر حفظ تقدمك على الجهاز</Txt>
        <Txt color={theme.sub} size={13}>تأكد من وجود مساحة فارغة في الجهاز، ثم أعد المحاولة. لا تغلق التطبيق قبل نجاح الحفظ إن أمكن.</Txt>
        <Btn title="إعادة محاولة الحفظ" onPress={retrySave} />
      </Card>
    );
  }
  const text = s.state === 'saving' ? '⏳ جارٍ الحفظ...' : s.lastSavedAt ? `✓ آخر حفظ: ${ago(s.lastSavedAt)}` : '✓ تقدمك محفوظ تلقائياً على هذا الجهاز';
  return <Txt size={13} color={theme.sub} accessibilityLabel={`حالة الحفظ. ${text}`}>{text}</Txt>;
}
