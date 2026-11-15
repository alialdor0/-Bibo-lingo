// الاختبار الشفهي: ولي الأمر أو المعلم يسأل ويرى الإجابة النموذجية، والطالب يجيب بصوته، ثم يقيّم ولي الأمر الإجابة.
// لا كتابة على الطالب. تُحفظ النتيجة في سجله كاختبار شفهي (لا يدخل المعدل الرسمي).
import React, { useRef, useState } from 'react';
import { ScrollView } from 'react-native';
import { useApp } from '../context/AppContext';
import { allQuestions } from '../utils/build';
import { qIndex } from '../utils/qindex';
import { correctText, qTitle } from '../utils/exam';
import { Back, Bar, Btn, Card, Chip, H, Row, Txt } from '../components/UI';
import ExamRun from './ExamRun';

const ORAL_TYPES = ['self', 'tfx'];
const COUNTS = [5, 8, 10];
const shuffle = (a) => { const x = [...a]; for (let i = x.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [x[i], x[j]] = [x[j], x[i]]; } return x; };

export default function Oral({ exam, onBack }) {
  const { theme, gradeId } = useApp();
  const idx = qIndex(gradeId);
  const [subject, setSubject] = useState(exam ? exam.subject : idx.subjects[0] || '');
  const [count, setCount] = useState(5);
  const [qs, setQs] = useState(exam ? exam.questions.filter((q) => ORAL_TYPES.includes(q.type)) : null);
  const [i, setI] = useState(0);
  const [reveal, setReveal] = useState(false);
  const [answers, setAnswers] = useState({});
  const [finished, setFinished] = useState(false);
  const t0 = useRef(Date.now());
  const pool = allQuestions(gradeId).filter((h) => h.subject === subject && ORAL_TYPES.includes(h.q.type));

  const begin = () => { setQs(shuffle(pool).slice(0, count).map((h) => h.q)); t0.current = Date.now(); };
  const rate = (q, r) => {
    // الأسئلة الكتابية: التقييم مباشر. صح وخطأ: «خاطئ» يعني حكماً خاطئاً على العبارة.
    const a = q.type === 'tfx' ? { oral: true, shown: true, v: r === 0 ? !q.answer : q.answer, rate: r } : { oral: true, shown: true, rate: r };
    setAnswers({ ...answers, [q.id]: a }); setReveal(false);
    if (i + 1 >= qs.length) setFinished(true); else setI(i + 1);
  };

  if (finished) {
    const oralExam = { id: `oral-${Date.now().toString(36)}`, title: `اختبار شفهي: ${subject}`, kind: 'oral', semester: 0, subject, questions: qs };
    return <ExamRun exam={oralExam} initialAnswers={answers} finishAtOnce elapsedSecs={Math.round((Date.now() - t0.current) / 1000)} onExit={onBack} onOpenChapter={() => {}} onOpenRescue={() => {}} />;
  }
  if (!qs) {
    return (
      <ScrollView contentContainerStyle={{ padding: 20 }}>
        <Back onPress={onBack} label="رجوع" />
        <Txt size={26} weight="800" accessibilityRole="header">اختبار شفهي</Txt>
        <Card><Txt color={theme.sub}>ولي الأمر أو المعلم يقرأ السؤال، والإجابة النموذجية أمامه، والطالب يجيب بصوته دون كتابة. بعد كل سؤال يقيّم ولي الأمر الإجابة.</Txt></Card>
        <H size={17}>المادة</H>
        <Row style={{ flexWrap: 'wrap' }}>{idx.subjects.map((s) => <Chip key={s} label={s} active={subject === s} onPress={() => setSubject(s)} />)}</Row>
        <H size={17}>عدد الأسئلة</H>
        <Row>{COUNTS.map((c) => <Chip key={c} label={String(c)} active={count === c} onPress={() => setCount(c)} />)}</Row>
        <Btn title="ابدأ الاختبار الشفهي" disabled={pool.length === 0} onPress={begin} />
        {pool.length === 0 ? <Txt color={theme.danger}>لا توجد أسئلة كتابية في هذه المادة.</Txt> : null}
      </ScrollView>
    );
  }
  if (qs.length === 0) {
    return <ScrollView contentContainerStyle={{ padding: 20 }}><Card><Txt>لا توجد أسئلة كتابية في هذا الاختبار.</Txt></Card><Btn title="رجوع" kind="outline" onPress={onBack} /></ScrollView>;
  }
  const q = qs[i]; const tfTrue = q.type === 'tfx' && q.answer === true;
  return (
    <ScrollView contentContainerStyle={{ padding: 20 }}>
      <Txt weight="700">{`سؤال ${i + 1} من ${qs.length}`}</Txt>
      <Bar percent={(i / qs.length) * 100} label="تقدم الاختبار" />
      <Card style={{ borderColor: theme.accent, borderWidth: 2 }}>
        <Txt weight="800">لولي الأمر أو المعلم</Txt>
        <Txt color={theme.sub}>اقرأ السؤال على الطالب، وأبعد الشاشة عن نظره قبل أن تكشف الإجابة النموذجية.</Txt>
      </Card>
      <Card>
        <Txt size={13} color={theme.sub}>{q.type === 'tfx' ? 'قل: صح أم خطأ؟ وإن كانت خطأ فما الصواب؟' : 'السؤال'}</Txt>
        <Txt size={21} weight="800" style={{ marginTop: 4 }}>{qTitle(q)}</Txt>
      </Card>
      {!reveal ? <Btn title="أظهر الإجابة النموذجية (لولي الأمر)" onPress={() => setReveal(true)} /> : (
        <>
          <Card><Txt weight="700" color={theme.primary}>الإجابة النموذجية</Txt><Txt>{correctText(q)}</Txt></Card>
          <Txt weight="700" style={{ marginVertical: 6 }}>كيف كانت إجابة الطالب؟</Txt>
          <Btn title={tfTrue ? 'أجاب صحيحاً' : 'صحيحة'} onPress={() => rate(q, 1)} />
          {tfTrue ? null : <Btn title="ناقصة" kind="outline" onPress={() => rate(q, 0.5)} />}
          <Btn title={tfTrue ? 'أجاب خطأ' : 'خاطئة'} kind="outline" onPress={() => rate(q, 0)} />
        </>
      )}
      <Btn title="إلغاء الاختبار" kind="outline" onPress={onBack} />
    </ScrollView>
  );
}
