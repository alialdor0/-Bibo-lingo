// الاختبار الجماعي المحلي: أكثر من طالب يتناوبون على الجهاز نفسه بالأسئلة نفسها، ولكل طالب نتيجة مستقلة، وإجابات السابق مخفية، ودون إنترنت.
import React, { useRef, useState } from 'react';
import { AccessibilityInfo, ScrollView, View } from 'react-native';
import { useApp } from '../context/AppContext';
import { allQuestions } from '../utils/build';
import { qIndex } from '../utils/qindex';
import { correctText, gradeQuestion, isAnswered, qTitle } from '../utils/exam';
import Question from '../components/Questions';
import { Back, Btn, Card, Chip, Field, H, Row, Txt } from '../components/UI';

const AUTO = ['mcq', 'def', 'tf', 'fill', 'order', 'match', 'assemble'];
const COUNTS = [5, 8, 10, 15, 20, 0]; // 0 = كل المتاح
const shuffle = (a) => { const x = [...a]; for (let i = x.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [x[i], x[j]] = [x[j], x[i]]; } return x; };

export default function Party({ onBack }) {
  const { theme, gradeId, students } = useApp();
  const idx = qIndex(gradeId);
  const [names, setNames] = useState(['الطالب الأول', 'الطالب الثاني']);
  const [subject, setSubject] = useState(idx.subjects[0] || '');
  const [sem, setSem] = useState(0); // 0 = كل الفصول
  const [keys, setKeys] = useState([]); // الوحدات المختارة، فارغة = كل الوحدات
  const [count, setCount] = useState(10);
  const [mix, setMix] = useState(true); // ترتيب مختلف لكل طالب
  const [phase, setPhase] = useState('setup'); // setup | handoff | play | results
  const [qs, setQs] = useState([]);
  const [orders, setOrders] = useState([]);
  const [turn, setTurn] = useState(0);
  const [i, setI] = useState(0);
  const [ans, setAns] = useState({});
  const [round, setRound] = useState(1);
  const all = useRef([]); // إجابات كل طالب تُحفظ في الذاكرة فقط، ولا تُعرض حتى النهاية
  const setName = (k, v) => setNames(names.map((x, j) => (j === k ? v : x)));
  const nm = (k) => (names[k] || '').trim() || `الطالب ${k + 1}`;

  const chapters = idx.chapters.filter((c) => c.subject === subject && (!sem || c.ch.semester === sem));
  const pool = allQuestions(gradeId).filter((h) => h.subject === subject && AUTO.includes(h.q.type)
    && (!sem || (h.ch && h.ch.semester === sem))
    && (!keys.length || (h.ch && keys.includes(`${h.book.id}:${h.ch.id}`))));
  const n = count === 0 ? pool.length : Math.min(count, pool.length);
  const toggleKey = (k) => setKeys(keys.includes(k) ? keys.filter((x) => x !== k) : [...keys, k]);

  const begin = (list) => {
    setQs(list); all.current = names.map(() => ({}));
    setOrders(names.map(() => (mix ? shuffle(list) : list)));
    setTurn(0); setI(0); setAns({}); setPhase('handoff');
    try { AccessibilityInfo.announceForAccessibility(`دور ${nm(0)}`); } catch (e) {}
  };
  const nextOrEnd = () => {
    all.current[turn] = ans;
    if (turn + 1 < names.length) {
      setTurn(turn + 1); setI(0); setAns({}); setPhase('handoff');
      try { AccessibilityInfo.announceForAccessibility(`سلّم الجهاز إلى ${nm(turn + 1)}`); } catch (e) {}
    } else setPhase('results');
  };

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
    const list = orders[turn] || qs; const q = list[i]; const last = i === list.length - 1;
    return (
      <ScrollView contentContainerStyle={{ padding: 20 }} keyboardShouldPersistTaps="handled">
        <Txt weight="700">{`${nm(turn)}: سؤال ${i + 1} من ${list.length}`}</Txt>
        <Question key={`${turn}-${q.id}`} q={q} answer={ans[q.id]} onChange={(v) => setAns({ ...ans, [q.id]: v })} />
        <Btn title={last ? (turn + 1 < names.length ? 'أنهيت دوري' : 'إنهاء الجولة') : 'التالي'} disabled={!isAnswered(ans[q.id])} onPress={last ? nextOrEnd : () => setI(i + 1)} />
      </ScrollView>
    );
  }
  if (phase === 'results') {
    const ok = (k, q) => gradeQuestion(q, (all.current[k] || {})[q.id]) === 1;
    const rows = names.map((_, k) => { const right = qs.filter((q) => ok(k, q)).length; return { k, right, pct: Math.round((right / qs.length) * 100) }; });
    const missed = qs.filter((q) => names.some((_, k) => !ok(k, q)));
    return (
      <ScrollView contentContainerStyle={{ padding: 20 }}>
        <Txt size={24} weight="800" accessibilityRole="header">{`نتائج الجولة${round > 1 ? ` ${round}` : ''}`}</Txt>
        <Txt color={theme.sub} style={{ marginBottom: 8 }}>كل طالب أجاب بنفسه عن الأسئلة نفسها. هذه النتائج لا تُحفظ في سجل أحد.</Txt>
        {rows.map((r) => <Card key={r.k}><Txt weight="800" size={18}>{nm(r.k)}</Txt><Txt>{`${r.right} صحيحة من ${qs.length} (${r.pct}%)`}</Txt></Card>)}
        <H>كل سؤال وكل طالب</H>
        {qs.map((q, qi) => (
          <Card key={q.id}>
            <Txt weight="700">{`${qi + 1}) ${qTitle(q)}`}</Txt>
            <Txt color={theme.primary} style={{ marginTop: 2 }}>{`الإجابة الصحيحة: ${correctText(q)}`}</Txt>
            <Txt color={theme.sub} style={{ marginTop: 4 }}>{names.map((_, k) => `${nm(k)}: ${ok(k, q) ? '✓ صح' : '✗ خطأ'}`).join('   ')}</Txt>
          </Card>
        ))}
        {missed.length ? <Btn title={`جولة جديدة بالأسئلة التي أخطأ فيها أحدهم (${missed.length})`} onPress={() => { setRound(round + 1); begin(shuffle(missed)); }} /> : <Card><Txt weight="700">أجاب الجميع عن كل الأسئلة بصورة صحيحة. أحسنتم.</Txt></Card>}
        <Btn title="جولة جديدة بأسئلة مختلفة" kind="outline" onPress={() => { setRound(1); setPhase('setup'); }} />
        <Btn title="رجوع" kind="outline" onPress={onBack} />
      </ScrollView>
    );
  }
  const regs = students.map((s) => s.user.name).filter((x) => !names.includes(x));
  return (
    <ScrollView contentContainerStyle={{ padding: 20 }} keyboardShouldPersistTaps="handled">
      <Back onPress={onBack} label="رجوع إلى الرئيسية" />
      <Txt size={26} weight="800" accessibilityRole="header">الاختبار الجماعي</Txt>
      <Txt color={theme.sub} style={{ marginBottom: 8 }}>تناوبوا على الجهاز نفسه. لكل طالب دوره ونتيجته، دون إنترنت.</Txt>
      <H size={17}>الطلاب</H>
      {names.map((x, k) => <Field key={k} label={`اسم الطالب ${k + 1}`} value={x} onChangeText={(v) => setName(k, v)} />)}
      <Row style={{ flexWrap: 'wrap' }}>
        {names.length < 4 ? <Chip label="إضافة طالب" onPress={() => setNames([...names, `الطالب ${names.length + 1}`])} /> : null}
        {names.length > 2 ? <Chip label="حذف الأخير" onPress={() => setNames(names.slice(0, -1))} /> : null}
        {names.length < 4 ? regs.slice(0, 3).map((x) => <Chip key={x} label={`أضف ${x}`} onPress={() => setNames([...names, x])} />) : null}
      </Row>
      <H size={17}>المادة</H>
      <Row style={{ flexWrap: 'wrap' }}>{idx.subjects.map((s) => <Chip key={s} label={s} active={subject === s} onPress={() => { setSubject(s); setKeys([]); }} />)}</Row>
      <H size={17}>الفصل</H>
      <Row style={{ flexWrap: 'wrap' }}>
        {[[0, 'كل الفصول'], [1, 'الفصل الأول'], [2, 'الفصل الثاني']].map(([k, l]) => <Chip key={k} label={l} active={sem === k} onPress={() => { setSem(k); setKeys([]); }} />)}
      </Row>
      <H size={17}>الوحدة</H>
      <Row style={{ flexWrap: 'wrap' }}>
        <Chip label="كل الوحدات" active={keys.length === 0} onPress={() => setKeys([])} />
        {chapters.map((c) => <Chip key={c.key} label={c.ch.title} active={keys.includes(c.key)} onPress={() => toggleKey(c.key)} />)}
      </Row>
      <Txt size={13} color={theme.sub}>اختر وحدة أو أكثر. الاختيار الفارغ يعني كل الوحدات.</Txt>
      <H size={17}>عدد الأسئلة لكل طالب</H>
      <Row style={{ flexWrap: 'wrap' }}>{COUNTS.map((c) => <Chip key={c} label={c === 0 ? 'كل المتاح' : String(c)} active={count === c} onPress={() => setCount(c)} />)}</Row>
      <H size={17}>ترتيب الأسئلة</H>
      <Row style={{ flexWrap: 'wrap' }}>
        <Chip label="ترتيب مختلف لكل طالب" active={mix} onPress={() => setMix(true)} />
        <Chip label="الترتيب نفسه للجميع" active={!mix} onPress={() => setMix(false)} />
      </Row>
      <Txt size={13} color={theme.sub}>الترتيب المختلف يمنع الطالب من تذكر أجوبة من سبقه بالترتيب. تُستعمل الأسئلة التي يصححها التطبيق تلقائياً فقط.</Txt>
      <Card style={{ marginTop: 8 }}><Txt weight="700">{pool.length ? `المتاح ${pool.length} سؤالاً. سيحصل كل طالب على ${n} سؤالاً.` : 'لا توجد أسئلة بهذه الاختيارات.'}</Txt></Card>
      <Btn title="ابدأ الجولة" disabled={!pool.length} onPress={() => { setRound(1); begin(shuffle(pool).slice(0, n).map((h) => h.q)); }} />
    </ScrollView>
  );
}
