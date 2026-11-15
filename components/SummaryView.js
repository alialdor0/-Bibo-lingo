// شاشة ملخص الباب: تُستعمل من المكتبة ومن مركز الأخطاء والنتائج ومسار الإنقاذ وغيرها.
import React, { useEffect, useState } from 'react';
import { Alert, ScrollView, View } from 'react-native';
import { useApp } from '../context/AppContext';
import { chapterExam } from '../data/books';
import { chapterKey, findChapter } from '../utils/qindex';
import { mergeNotes } from '../utils/notes';
import { pushRecent } from '../utils/recent';
import { useStudyTimer } from '../utils/study';
import { success } from '../utils/feedback';
import { Btn, Card, Chip, Field, Row, Txt } from './UI';
import Question from './Questions';
import { allQuestions } from '../utils/build';
import { gradeQuestion, isAnswered, correctText } from '../utils/exam';

export default function SummaryView({ bookId, chapterId, onBack, onStart, backLabel = 'رجوع' }) {
  const { theme, gradeId, progress, patchGrade, logActivity, updateProgress } = useApp();
  const hit = findChapter(gradeId, chapterKey(bookId, chapterId));
  const gp = progress[gradeId] || {};
  const key = chapterKey(bookId, chapterId);
  const done = !!(gp.doneChapters || {})[key];
  useStudyTimer(hit ? hit.subject : null);
  const noteKey = `learned:${chapterKey(bookId, chapterId)}`;
  const prior = (gp.notes || []).find((n) => n.key === noteKey);
  const [learn, setLearn] = useState(prior ? prior.body : '');
  const [savedLearn, setSavedLearn] = useState(!!prior);
  // قارئ الفهم: سؤال سريع واحد من الباب نفسه (صح وخطأ أو اختيار)، دون تحويل القراءة إلى اختبار طويل.
  const [cq] = useState(() => {
    const pool = allQuestions(gradeId).filter((h) => h.book.id === bookId && h.ch && h.ch.id === chapterId && ['tf', 'mcq', 'def'].includes(h.q.type));
    return pool.length ? pool[Math.floor(Math.random() * pool.length)].q : null;
  });
  const [cAns, setCAns] = useState(undefined);
  const [cRes, setCRes] = useState(null);
  // اقتراح استراحة بعد 15 دقيقة من القراءة المتواصلة في هذه الشاشة.
  useEffect(() => {
    const t = setTimeout(() => Alert.alert('وقت استراحة', 'قرأت 15 دقيقة. خذ استراحة قصيرة، اشرب ماءً وتحرك قليلاً، ثم عد.'), 15 * 60 * 1000);
    return () => clearTimeout(t);
  }, []);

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
  const saveLearn = () => {
    const old = gp.notes || []; const body = learn.trim(); if (!body) return;
    if (prior) updateProgress(gradeId, { notes: old.map((n) => (n.key === noteKey ? { ...n, body } : n)) });
    else updateProgress(gradeId, { notes: mergeNotes(old, [{ kind: 'note', key: noteKey, title: `ماذا تعلمت: ${ch.title}`, body, subject: hit.subject, link: { bookId: book.id, chapterId: ch.id, label: ch.title } }]) });
    setSavedLearn(true); success();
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
      {cq ? (
        <Card>
          <Txt weight="800" size={17} accessibilityRole="header">سؤال فهم سريع</Txt>
          <Question key={cq.id} q={cq} answer={cAns} onChange={(v) => { if (!cRes) setCAns(v); }} />
          {!cRes ? <Btn title="تحقق" kind="outline" disabled={!isAnswered(cAns)} onPress={() => { const ok = gradeQuestion(cq, cAns) === 1; setCRes(ok ? 'ok' : 'bad'); logActivity(gradeId, { questions: 1, correct: ok ? 1 : 0 }); }} />
            : <Txt weight="700" color={cRes === 'ok' ? theme.primary : theme.danger} accessibilityLiveRegion="polite">{cRes === 'ok' ? '✓ فهمت. أحسنت.' : `✗ راجع الفقرة المناسبة. الإجابة الصحيحة: ${correctText(cq)}`}</Txt>}
        </Card>
      ) : null}
      <Btn title={done ? '✓ أنهيت قراءة هذا الباب' : 'أنهيت قراءة هذا الباب'} kind={done ? 'outline' : 'primary'} disabled={done} onPress={markDone} />
      {done ? (
        <Card>
          <Txt weight="800" size={17} accessibilityRole="header">ماذا تعلمت؟</Txt>
          <Txt color={theme.sub} style={{ marginBottom: 6 }}>اكتب بكلماتك أهم ما فهمته، وأكثر فكرة أعجبتك. تُحفظ في مفكرتي. أنت لا تحفظ فقط، بل تبني فهمك بنفسك.</Txt>
          <Field label="ما تعلمته" value={learn} onChangeText={(v) => { setLearn(v); setSavedLearn(false); }} multiline />
          <Btn title={savedLearn ? '✓ محفوظة في مفكرتي' : 'احفظ في مفكرتي'} disabled={!learn.trim() || savedLearn} onPress={saveLearn} />
        </Card>
      ) : null}
      {exam.questions.length ? <Btn title={`اختبر نفسك (الصفحات ${ch.pages[0]} إلى ${ch.pages[1]})`} kind="outline" onPress={() => onStart(exam)} /> : null}
      <Btn title={backLabel} kind="outline" onPress={onBack} />
    </ScrollView>
  );
}
