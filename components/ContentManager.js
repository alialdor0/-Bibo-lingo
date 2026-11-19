// إدارة المحتوى: ما هو مضمّن في التطبيق وجاهز دون اتصال، بإصداره وحجمه وحالته، مع تحقق من السلامة.
import React, { useMemo, useState } from 'react';
import { View } from 'react-native';
import { useApp } from '../context/AppContext';
import { CONTENT_VERSION, REMOTE_PACKS_URL, manifest, usability, verify } from '../utils/contentManifest';
import { Btn, Card, Collapsible, Txt } from './UI';

export default function ContentManager() {
  const { theme, gradeId, settings } = useApp();
  const packs = useMemo(() => manifest(), []);
  const [open, setOpen] = useState({}); const [checked, setChecked] = useState(null);
  const totalQ = packs.reduce((s, p) => s + p.questions, 0);
  const runCheck = () => setChecked(packs.map((p) => ({ id: p.gradeId, ...verify(p) })).every((x) => x.ok));
  return (
    <View>
      <Card>
        <Txt weight="800" size={18}>{`✓ المحتوى يعمل دون اتصال (الإصدار ${CONTENT_VERSION})`}</Txt>
        <Txt color={theme.sub}>{`${packs.length} صفاً، ${totalQ} سؤالاً، كلها مضمَّنة في التطبيق. ${settings.offline ? 'وضع عدم الاتصال مفعّل (يوقف التذكيرات فقط).' : ''}`}</Txt>
        <Btn title="تحقق من سلامة المحتوى" kind="outline" onPress={runCheck} />
        {checked !== null ? <Txt weight="700" color={checked ? theme.primary : theme.danger} accessibilityLiveRegion="polite">{checked ? '✓ المحتوى سليم ولم يتغير.' : '⚠ اكتُشف اختلاف في المحتوى. أعد تثبيت آخر تحديث.'}</Txt> : null}
      </Card>
      {REMOTE_PACKS_URL ? null : <Card><Txt size={13} color={theme.sub}>التنزيل من الإنترنت غير مفعّل حالياً. تُضاف الصفوف الجديدة مع تحديثات التطبيق نفسه.</Txt></Card>}
      {packs.map((p) => {
        const u = usability(p);
        return (
          <Collapsible key={p.gradeId} title={`${p.name}${p.gradeId === gradeId ? ' (صفك)' : ''}`} icon={p.status === 'verified' ? '✓' : '⚠'}
            sub={`${p.label}، ${p.questions} سؤالاً، حوالي ${p.sizeKB} كيلوبايت`} open={!!open[p.gradeId]} onToggle={() => setOpen({ ...open, [p.gradeId]: !open[p.gradeId] })}>
            <Card>
              <Txt weight="700" color={u.ok ? theme.primary : theme.danger}>{u.reason}</Txt>
              <Txt size={13} color={theme.sub}>{`البصمة ${p.checksum}`}</Txt>
              {p.books.map((b) => <Txt key={b.id} style={{ marginTop: 2 }}>{`• ${b.title}: ${b.chapters} أبواب، ${b.questions} سؤالاً`}</Txt>)}
            </Card>
          </Collapsible>
        );
      })}
    </View>
  );
}
