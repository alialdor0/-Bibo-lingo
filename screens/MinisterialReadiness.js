// خريطة الجاهزية: مؤشر متابعة لكل مادة وباب، وأضعف ثلاثة أبواب مع زر مباشر لمراجعتها.
import React, { useMemo, useState } from 'react';
import { ScrollView } from 'react-native';
import { useApp } from '../context/AppContext';
import { readinessOverview } from '../utils/readiness';
import { styleOf } from '../data/subjectStyle';
import ReadinessMatrix from '../components/ReadinessMatrix';
import { Back, Bar, Btn, Card, Collapsible, Section, Txt } from '../components/UI';

export default function MinisterialReadiness({ onBack, onOpenChapter }) {
  const { theme, gradeId, progress } = useApp();
  const gp = progress[gradeId] || {};
  const o = useMemo(() => readinessOverview(gradeId, gp), [gradeId, gp.results, gp.errors, gp.doneChapters, gp.events, gp.activity, gp.seen]);
  const [open, setOpen] = useState({});
  return (
    <ScrollView contentContainerStyle={{ padding: 20 }}>
      <Back onPress={onBack} label="رجوع" />
      <Txt size={26} weight="800" accessibilityRole="header">خريطة الجاهزية</Txt>
      <Card>
        <Txt weight="700">{`المؤشر العام: ${o.overall} من 100 (${o.level})`}</Txt>
        <Bar percent={o.overall} label="المؤشر العام" />
        <Txt size={13} color={theme.sub}>هذا مؤشر لمتابعتك، وليس توقعاً لنتيجتك في الامتحان. يجمع: القراءة 25٪، نتيجة الاختبار 25٪، إتقان الأخطاء 25٪، حداثة المراجعة 15٪، انتظامك في آخر أسبوعين 10٪.</Txt>
      </Card>
      {o.weakest.length ? (
        <Section icon="🎯" title="ابدأ بهذه الأبواب" hint="أقل ثلاثة أبواب مؤشراً الآن.">
          {o.weakest.map((c) => (
            <Card key={c.key}>
              <Txt weight="700">{c.title}</Txt>
              <Txt size={13} color={theme.sub}>{`${c.subject}، ${c.level} (${c.score})`}</Txt>
              <Btn title="افتح الملخص" kind="outline" onPress={() => onOpenChapter(c.bookId, c.chapterId)} />
            </Card>
          ))}
        </Section>
      ) : null}
      <Section icon="📚" title="المواد">
        {o.subjects.map((s) => {
          const st = styleOf(s.name);
          return (
            <Collapsible key={s.name} title={s.name} icon={st.icon} sub={`${s.level}، ${s.score} من 100${s.ministerial !== null ? `، وزاري ${s.ministerial}` : ''}`} open={!!open[s.name]} onToggle={() => setOpen({ ...open, [s.name]: !open[s.name] })}>
              <ReadinessMatrix chapters={s.chapters} onPress={(c) => onOpenChapter(c.bookId, c.chapterId)} />
            </Collapsible>
          );
        })}
      </Section>
    </ScrollView>
  );
}
