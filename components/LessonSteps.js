// دروس التمرين بالخطوات: مقدمة الباب مع بيبو، ثم لكل درس: الفكرة والأمثلة، ثم الشرح خطوة بخطوة،
// ثم تمرين غير محلول يحله الطالب خطوة بخطوة (لا ينتقل قبل أن يجيب كل خطوة صحيحة، وعند الخطأ يظهر التلميح).
// بيانات الباب: ch.lesson = { welcome, topics: [{ n, title, page, learn, idea, examples[], tip, steps[], guided, bibo }] }
import React, { useMemo, useState } from 'react';
import { ScrollView, View } from 'react-native';
import { useApp } from '../context/AppContext';
import { gradeQuestion, isAnswered } from '../utils/exam';
import { success, fail } from '../utils/feedback';
import Question from './Questions';
import BiboCharacter from './BiboCharacter';
import { Back, Btn, Card, Txt } from './UI';

// خطوة التمرين الموجّه تُعرض كسؤال اختيار عادي: الجواب الصحيح أول الخيارات والتطبيق يخلط ترتيبها.
const stepQuestion = (key, st) => ({ id: key, type: 'mcq', text: st.ask, options: st.options, answer: 0 });

export default function LessonSteps({ lesson, chapterTitle, onStartExam, onBack }) {
  const { theme, gradeId, logActivity } = useApp();
  const topics = lesson.topics || [];
  const [ti, setTi] = useState(-1);          // -1 = شاشة الترحيب
  const [phase, setPhase] = useState('intro'); // intro | steps | guided
  const [si, setSi] = useState(0);
  const [ans, setAns] = useState(undefined);
  const [res, setRes] = useState(null);       // null | 'ok' | 'bad'
  const [tries, setTries] = useState(0);
  const t = ti >= 0 ? topics[ti] : null;

  const nextTopic = () => { setPhase('intro'); setSi(0); setAns(undefined); setRes(null); setTries(0); setTi(ti + 1); };
  const gq = useMemo(() => (t && t.guided ? t.guided.steps.map((st, i) => stepQuestion(`g:${t.n}:${i}`, st)) : []), [ti]);

  if (ti === -1) {
    return (
      <ScrollView contentContainerStyle={{ padding: 20 }}>
        <Back onPress={onBack} label="رجوع إلى الملخص" />
        <Txt size={24} weight="800" accessibilityRole="header">{chapterTitle}</Txt>
        <Card>
          <BiboCharacter state="welcome" size={64} layout="row" message={lesson.welcome || 'مرحباً بك! سنتعلم هذا الباب خطوة خطوة.'} />
          <Txt weight="700" style={{ marginTop: 10 }}>{`دروس هذا الباب (${topics.length})`}</Txt>
          {topics.map((x) => <Txt key={x.n} color={theme.sub}>{`${x.n}. ${x.title}`}</Txt>)}
        </Card>
        <Btn title="ابدأ الدرس الأول" onPress={() => setTi(0)} />
        <Btn title="تخطَّ إلى الأسئلة" kind="outline" onPress={onStartExam} />
      </ScrollView>
    );
  }
  if (ti >= topics.length) {
    return (
      <ScrollView contentContainerStyle={{ padding: 20 }}>
        <Card>
          <BiboCharacter state="celebrate" size={64} layout="row" message="أحسنت! أنهيت كل الدروس. الآن حان وقت الأسئلة، وسأبقى بجانبك." />
        </Card>
        <Btn title="ابدأ الأسئلة" onPress={onStartExam} />
        <Btn title="رجوع إلى الملخص" kind="outline" onPress={onBack} />
      </ScrollView>
    );
  }

  const head = (
    <View>
      <Txt color={theme.sub} size={13}>{`الدرس ${ti + 1} من ${topics.length}${t.page ? `، صفحة ${t.page}` : ''}`}</Txt>
      <Txt size={22} weight="800" accessibilityRole="header" style={{ marginBottom: 8 }}>{t.title}</Txt>
    </View>
  );

  if (phase === 'intro') {
    return (
      <ScrollView contentContainerStyle={{ padding: 20 }}>
        {head}
        {t.bibo && t.bibo.say ? <Card><BiboCharacter state="idea" size={56} layout="row" message={t.bibo.say} /></Card> : null}
        <Card>
          <Txt weight="800" color={theme.primary}>ماذا سنتعلم؟</Txt><Txt>{t.learn}</Txt>
          <Txt weight="800" color={theme.primary} style={{ marginTop: 10 }}>الفكرة</Txt><Txt>{t.idea}</Txt>
          {(t.examples || []).length ? <Txt weight="800" color={theme.primary} style={{ marginTop: 10 }}>أمثلة</Txt> : null}
          {(t.examples || []).map((e, i) => <Txt key={i}>{`• ${e}`}</Txt>)}
          {t.tip ? <Txt weight="700" style={{ marginTop: 10 }}>{`💡 ${t.tip}`}</Txt> : null}
        </Card>
        <Btn title={(t.steps || []).length ? 'اشرح لي خطوة بخطوة' : 'ابدأ التمرين'} onPress={() => { setSi(0); setPhase((t.steps || []).length ? 'steps' : (t.guided ? 'guided' : 'intro')); if (!(t.steps || []).length && !t.guided) nextTopic(); }} />
      </ScrollView>
    );
  }

  if (phase === 'steps') {
    const st = t.steps[si]; const lastStep = si === t.steps.length - 1;
    return (
      <ScrollView contentContainerStyle={{ padding: 20 }}>
        {head}
        <Card style={{ borderColor: theme.accent, borderWidth: 2 }}>
          <Txt size={13} color={theme.sub}>{`الخطوة ${si + 1} من ${t.steps.length}`}</Txt>
          <Txt size={19} weight="800" style={{ marginVertical: 6 }}>{st.title}</Txt>
          <Txt>{st.body}</Txt>
          {st.eg ? <Txt weight="700" color={theme.primary} style={{ marginTop: 8 }}>{`مثال: ${st.eg}`}</Txt> : null}
        </Card>
        <Btn title={lastStep ? (t.guided ? 'الآن جرّب بنفسك' : 'الدرس التالي') : 'الخطوة التالية'}
          onPress={() => { if (!lastStep) setSi(si + 1); else if (t.guided) { setPhase('guided'); setSi(0); setAns(undefined); setRes(null); setTries(0); } else nextTopic(); }} />
        {si > 0 ? <Btn title="الخطوة السابقة" kind="outline" onPress={() => setSi(si - 1)} /> : null}
      </ScrollView>
    );
  }

  // guided: التمرين غير المحلول، خطوة بخطوة
  const steps = t.guided.steps; const g = gq[si]; const lastG = si === steps.length - 1;
  const check = () => {
    const ok = gradeQuestion(g, ans) === 1;
    setRes(ok ? 'ok' : 'bad');
    if (ok) { success(); logActivity(gradeId, { questions: 1, correct: tries === 0 ? 1 : 0 }); } else { fail(); setTries(tries + 1); }
  };
  return (
    <ScrollView contentContainerStyle={{ padding: 20 }}>
      {head}
      <Card style={{ borderColor: theme.primary, borderWidth: 2 }}>
        <Txt weight="800" color={theme.primary}>{t.bibo && t.bibo.tryIt ? t.bibo.tryIt : 'الآن دورك'}</Txt>
        <Txt size={19} weight="800" style={{ marginVertical: 6 }}>{t.guided.text}</Txt>
        <Txt size={13} color={theme.sub}>{`الخطوة ${si + 1} من ${steps.length}`}</Txt>
      </Card>
      <Question key={g.id + tries} q={g} answer={ans} onChange={(v) => { if (res !== 'ok') { setAns(v); setRes(null); } }} />
      {res === 'bad' ? (
        <Card style={{ borderColor: theme.danger, borderWidth: 2 }}>
          <BiboCharacter state="encourage" silent size={48} layout="row" message={`قريب! ${steps[si].hint || 'راجع خطوة الشرح وحاول ثانية.'}`} />
        </Card>
      ) : null}
      {res === 'ok' ? <Txt weight="800" color={theme.primary} accessibilityLiveRegion="polite" style={{ marginVertical: 8 }}>✓ أحسنت، خطوة صحيحة.</Txt> : null}
      {res !== 'ok'
        ? <Btn title="تحقق" disabled={!isAnswered(ans)} onPress={check} />
        : <Btn title={lastG ? (ti === topics.length - 1 ? 'أنهيت الدروس' : 'الدرس التالي') : 'الخطوة التالية'}
          onPress={() => { if (!lastG) { setSi(si + 1); setAns(undefined); setRes(null); setTries(0); } else nextTopic(); }} />}
    </ScrollView>
  );
}
