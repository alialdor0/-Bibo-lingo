// الاختبار الجماعي المحلي: أكثر من طالب يتناوبون على الجهاز نفسه بالأسئلة نفسها، ولكل طالب نتيجة مستقلة، وإجابات السابق مخفية، ودون إنترنت.
import React, { useRef, useState } from 'react';
import { AccessibilityInfo, ScrollView } from 'react-native';
import { useApp } from '../context/AppContext';
import { allQuestions } from '../utils/build';
import { qIndex } from '../utils/qindex';
import { correctText, gradeQuestion, isAnswered, qTitle } from '../utils/exam';
import Question from '../components/Questions';
import { Back, Btn, Card, Chip, Field, H, Row, Txt } from '../components/UI';

const AUTO = ['mcq', 'def', 'tf', 'fill', 'order', 'match'];
const COUNTS = [5, 8, 10, 15, 20];
const shuffle = (a) => { const x = [...a]; for (let i = x.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [x[i], x[j]] = [x[j], x[i]]; } return x; };

export default function Party({ onBack }) {
  const { theme, gradeId, students } = useApp();
  const idx = qIndex(gradeId);
  const [names, setNames] = useState(['الطالب الأول', 'الطالب الثاني']);
  const [subject, setSubject] = useState(idx.subjects[0] || '');
  const [count, setCount] = useState(5);
  const [phase, setPhase] = useState('setup'); // setup | handoff | play | results
  const [qs, setQs] = useState([]);
  const [turn, setTurn] = useState(0);
  const [i, setI] = useState(0);
  const [ans, setAns] = useState({});
  const all = useRef([]); // إجابات كل طالب تُحفظ في الذاكرة فقط، ولا تُعرض حتى النهاية
  const setName = (k, v) => setNames(names.map((x, j) => (j === k ? v : x)));
  const pool = allQuestions(gradeId).filter((h) => h.subject === subject && AUTO.includes(h.q.type));

  const start = () => {
    const pick = shuffle(pool).slice(0, count).map((h) => h.q);
    setQs(pick); all.current = names.map(() => ({})); setTurn(0); setI(0); setAns({}); setPhase('handoff');
    try { AccessibilityInfo.announceForAccessibility(`دور ${names[0] || 'الطالب الأول'}`); } catch (e) {}
  };
  const nextOrEnd = () => {
    all.current[turn] = ans;
    if (turn + 1 < names.length) {
      setTurn(turn + 1); setI(0); setAns({}); setPhase('handoff');
      try { AccessibilityInfo.announceForAccessibility(`سلّم الجهاز إلى ${names[turn + 1]}`); } catch (e) {}
    } else setPhase('results');
  };
  const nm = (k) => names[k].trim() || `الطالب ${k + 1}`;

  if (phase === 'handoff') {
    return (
      <ScrollView contentContainerStyle={{ padding: 20 }}>
        <Card style={{ alignItems: 'center', paddingVertical: 30 }}>
          <Txt size={22} weight="800" style={{ textAlign: 'center' }} accessibilityRole="header">{`سلّم الجهاز إلى ${nm(turn)}`}</Txt>
          <Txt color={theme.sub} style={{ textAlign: 'center', marginTop: 8 }}>{`دورك يا ${nm(turn)}: ${qs.length} أسئلة. لن تظهر لك إجابات من سبقك، ولن ترى نتيجتك قبل نهاية الجولة.`}</Txt>
        </Card>
        <Btn title={`أنا ${nm(turn)}، ابدأ`} onPress={() => setPhase('play')} />
      </ScrollView>
    );
  }
  if (phase === 'play') {
    const q = qs[i]; const last = i === qs.length - 1;
    return (
      <ScrollView contentContainerStyle={{ padding: 20 }} keyboardShouldPersistTaps="handled">
        <Txt weight="700">{`${nm(turn)}: سؤال ${i + 1} من ${qs.length}`}</Txt>
        <Question key={`${turn}-${q.id}`} q={q} answer={ans[q.id]} onChange={(v) => setAns({ ...ans, [q.id]: v })} />
        <Btn title={last ? (turn + 1 < names.length ? 'أنهيت دوري' : 'إنهاء الجولة') : 'التالي'} disabled={!isAnswered(ans[q.id])} onPress={last ? nextOrEnd : () => setI(i + 1)} />
      </ScrollView>
    );
  }
  if (phase === 'results') {
    const rows = names.map((_, k) => { const a = all.current[k] || {}; const right = qs.filter((q) => gradeQuestion(q, a[q.id]) === 1).length; return { k, right, pct: Math.round((right / qs.length) * 100) }; });
    return (
      <ScrollView contentContainerStyle={{ padding: 20 }}>
        <Txt size={24} weight="800" accessibilityRole="header">نتائج الجولة</Txt>
        <Txt color={theme.sub} style={{ marginBottom: 8 }}>كل طالب أجاب بنفسه عن الأسئلة نفسها. هذه النتائج لا تُحفظ في سجل أحد.</Txt>
        {rows.map((r) => <Card key={r.k}><Txt weight="800" size={18}>{nm(r.k)}</Txt><Txt>{`${r.right} صحيحة من ${qs.length} (${r.pct}%)`}</Txt></Card>)}
        <H>الإجابات الصحيحة</H>
        {qs.map((q) => <Card key={q.id}><Txt weight="700">{qTitle(q)}</Txt><Txt color={theme.primary}>{correctText(q)}</Txt></Card>)}
        <Btn title="جولة جديدة" onPress={() => setPhase('setup')} />
        <Btn title="رجوع" kind="outline" onPress={onBack} />
      </ScrollView>
    );
  }
  const regs = students.map((s) => s.user.name).filter((n) => !names.includes(n));
  return (
    <ScrollView contentContainerStyle={{ padding: 20 }} keyboardShouldPersistTaps="handled">
      <Back onPress={onBack} label="رجوع إلى الرئيسية" />
      <Txt size={26} weight="800" accessibilityRole="header">الاختبار الجماعي</Txt>
      <Txt color={theme.sub} style={{ marginBottom: 8 }}>تناوبوا على الجهاز نفسه. لكل طالب دوره ونتيجته، دون إنترنت.</Txt>
      <H size={17}>الطلاب</H>
      {names.map((n, k) => <Field key={k} label={`اسم الطالب ${k + 1}`} value={n} onChangeText={(v) => setName(k, v)} />)}
      <Row style={{ flexWrap: 'wrap' }}>
        {names.length < 4 ? <Chip label="إضافة طالب" onPress={() => setNames([...names, `الطالب ${names.length + 1}`])} /> : null}
        {names.length > 2 ? <Chip label="حذف الأخير" onPress={() => setNames(names.slice(0, -1))} /> : null}
        {names.length < 4 ? regs.slice(0, 3).map((n) => <Chip key={n} label={`أضف ${n}`} onPress={() => setNames([...names, n])} />) : null}
      </Row>
      <H size={17}>المادة</H>
      <Row style={{ flexWrap: 'wrap' }}>{idx.subjects.map((s) => <Chip key={s} label={s} active={subject === s} onPress={() => setSubject(s)} />)}</Row>
      <H size={17}>عدد الأسئلة لكل طالب</H>
      <Row>{COUNTS.map((c) => <Chip key={c} label={String(c)} active={count === c} onPress={() => setCount(c)} />)}</Row>
      <Txt size={13} color={theme.sub}>تُستعمل الأسئلة التي يصححها التطبيق تلقائياً فقط.</Txt>
      <Btn title="ابدأ الجولة" disabled={pool.length < count} onPress={start} />
      {pool.length < count ? <Txt color={theme.danger}>لا تكفي الأسئلة في هذه المادة.</Txt> : null}
    </ScrollView>
  );
}
