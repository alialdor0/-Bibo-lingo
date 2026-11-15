// شاشة ملخص الباب: تُستعمل من المكتبة ومن مركز الأخطاء والنتائج ومسار الإنقاذ وغيرها.
import React, { useEffect } from 'react';
import { Alert, ScrollView, View } from 'react-native';
import { useApp } from '../context/AppContext';
import { chapterExam } from '../data/books';
import { chapterKey, findChapter } from '../utils/qindex';
import { mergeNotes } from '../utils/notes';
import { pushRecent } from '../utils/recent';
import { useStudyTimer } from '../utils/study';
import { success } from '../utils/feedback';
import { Btn, Card, Chip, Row, Txt } from './UI';

export default function SummaryView({ bookId, chapterId, onBack, onStart, backLabel = 'رجوع' }) {
  const { theme, gradeId, progress, patchGrade, logActivity, updateProgress } = useApp();
  const hit = findChapter(gradeId, chapterKey(bookId, chapterId));
  const gp = progress[gradeId] || {};
  const key = chapterKey(bookId, chapterId);
  const done = !!(gp.doneChapters || {})[key];
  useStudyTimer(hit ? hit.subject : null);

  // عند الفتح: يُحسب كمرة قراءة، ويُحفظ في «آخر ما فتحته».
  useEffect(() => {
    if (!hit) return;
    patchGrade(gradeId, (g) => ({
      reads: { ...(g.reads || {}), [key]: ((g.reads || {})[key] || 0) + 1 },
      recent: pushRecent(g.recent, { key: `s:${key}`, kind: 'summary', bookId, chapterId, title: hit.ch.title, sub: hit.subject, done: !!(g.doneChapters || {})[key] }),
    }));
  }, [key]);

  if (!hit) return <ScrollView contentContainerStyle={{ padding: 20 }}><Card><Txt>تعذر العثور على هذا الباب.</Txt></Card><Btn title={backLabel} kind="outline" onPress={onBack} /></ScrollView>;
  const { book, ch } = hit; const s = ch.summary; const exam = chapterExam(gradeId, book, ch);

  const markDone = () => {
    if (done) return;
    patchGrade(gradeId, (g) => ({
      doneChapters: { ...(g.doneChapters || {}), [key]: new Date().toISOString() },
      recent: (g.recent || []).map((x) => (x.key === `s:${key}` ? { ...x, done: true } : x)),
    }));
    logActivity(gradeId, { lessons: 1 });
    success();
  };
  const addDef = (d) => {
    const old = gp.notes || []; const k = `def:${book.id}:${ch.id}:${d.term}`;
    if (old.some((n) => n.key === k)) return Alert.alert('مفكرتي', 'هذا التعريف موجود في مفكرتي.');
    updateProgress(gradeId, { notes: mergeNotes(old, [{ kind: 'definition', key: k, title: d.term, body: d.def, subject: book.title, link: { bookId: book.id, chapterId: ch.id, label: ch.title } }]) });
    Alert.alert('مفكرتي', 'أُضيف التعريف إلى مفكرتي.');
  };

  return (
    <ScrollView contentContainerStyle={{ padding: 20 }}>
      <Txt size={24} weight="800" accessibilityRole="header">{ch.title}</Txt>
      <Txt color={theme.sub} style={{ marginBottom: 12 }}>{`${book.title}، الصفحات ${ch.pages[0]} إلى ${ch.pages[1]}`}</Txt>
      <Card><Txt>{s.intro}</Txt></Card>
      {s.sections.map((x) => <Card key={x.h}><Txt weight="700" size={18}>{x.h}</Txt><Txt style={{ marginTop: 4 }}>{x.body}</Txt></Card>)}
      {s.definitions && s.definitions.length ? (
        <Card>
          <Txt weight="800" size={18} color={theme.primary} style={{ marginBottom: 6 }}>تعريفات مهمة</Txt>
          {s.definitions.map((d) => (
            <View key={d.term} style={{ marginBottom: 10 }}>
              <Txt><Txt weight="700">{`${d.term}: `}</Txt>{d.def}</Txt>
              <Row style={{ marginTop: 6 }}><Chip label="أضف إلى مفكرتي" onPress={() => addDef(d)} /></Row>
            </View>
          ))}
        </Card>
      ) : null}
      <Btn title={done ? '✓ أنهيت قراءة هذا الباب' : 'أنهيت قراءة هذا الباب'} kind={done ? 'outline' : 'primary'} disabled={done} onPress={markDone} />
      {exam.questions.length ? <Btn title={`اختبر نفسك (الصفحات ${ch.pages[0]} إلى ${ch.pages[1]})`} kind="outline" onPress={() => onStart(exam)} /> : null}
      <Btn title={backLabel} kind="outline" onPress={onBack} />
    </ScrollView>
  );
}
