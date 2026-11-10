import React, { useEffect, useRef, useState } from 'react';
import { AccessibilityInfo, Alert, BackHandler, Pressable, ScrollView, View } from 'react-native';
import { useApp } from '../context/AppContext';
import { GATED, PASS_MARK, correctText, fmtTime, gradeExam, gradeQuestion, isAnswered, isComplete, qTitle } from '../utils/exam';
import { mergeNotes } from '../utils/notes';
import { fail, success } from '../utils/feedback';
import Question from '../components/Questions';
import { Btn, Card, Row, Txt } from '../components/UI';
import ExamResult from './ExamResult';

export default function ExamRun({ exam, onExit }) {
  const { theme, gradeId, progress, updateProgress, addGems } = useApp();
  const [idx, setIdx] = useState(0);
  const [answers, setAnswers] = useState({});
  const [result, setResult] = useState(null);
  const [checked, setChecked] = useState({});
  const saved = useRef(false);
  const timed = !!exam.minutes;
  const endAt = useRef(Date.now() + (exam.minutes || 0) * 60000);
  const startedAt = useRef(Date.now());
  const [left, setLeft] = useState(timed ? exam.minutes * 60 : null);
  const latest = useRef({});
  const qs = exam.questions;
  const q = qs[idx];
  // في اختبارات التدريب (غير الموقوتة): زر «تحقق» يعطي إشارة الصواب أو الخطأ فوراً للأسئلة التي يصححها التطبيق.
  const canCheck = !timed && ['mcq', 'def', 'tf', 'fill', 'order', 'match'].includes(q.type);
  const mark = checked[q.id];
  const check = () => {
    const ok = gradeQuestion(q, answers[q.id]) === 1;
    setChecked((c) => ({ ...c, [q.id]: ok ? 'ok' : 'bad' }));
    if (ok) success(); else fail();
    try { AccessibilityInfo.announceForAccessibility(ok ? 'إجابة صحيحة' : `إجابة خاطئة. الإجابة الصحيحة: ${correctText(q)}`); } catch (e) {}
  };

  const confirmExit = () => Alert.alert('الخروج من الاختبار', 'ستفقد إجاباتك إن خرجت الآن.', [
    { text: 'البقاء', style: 'cancel' }, { text: 'خروج', style: 'destructive', onPress: onExit },
  ]);

  useEffect(() => {
    const sub = BackHandler.addEventListener('hardwareBackPress', () => { if (result) onExit(); else confirmExit(); return true; });
    return () => sub.remove();
  }, [result]);

  const finish = () => {
    if (saved.current) return;
    saved.current = true;
    const seconds = Math.min(Math.round((Date.now() - startedAt.current) / 1000), timed ? exam.minutes * 60 : Infinity);
    const r = gradeExam(exam, answers);
    if (r.percent >= PASS_MARK) success(); else fail();
    const old = (progress[gradeId] && progress[gradeId].results) || [];
    // الجواهر: أول محاولة 2 + درجتك÷10، وفي الإعادة تُكسب فقط عند تحسّن الدرجة.
    const prev = old.filter((x) => x.examId === exam.id).map((x) => x.percent);
    const gems = prev.length ? Math.max(0, Math.floor((r.percent - Math.max(...prev)) / 10)) : 2 + Math.floor(r.percent / 10);
    if (gems) addGems(gems);
    // الأسئلة الخاطئة تُضاف تلقائياً إلى مفكرتي.
    const oldNotes = (progress[gradeId] && progress[gradeId].notes) || [];
    const wrongNotes = r.details.filter((d) => d.fraction < 1).map((d) => ({ kind: 'wrong', key: `wrong:${d.q.id}`, title: qTitle(d.q), body: correctText(d.q), subject: exam.subject }));
    updateProgress(gradeId, { notes: mergeNotes(oldNotes, wrongNotes), results: [...old, {
      examId: exam.id, subject: exam.subject, gems, seconds, title: exam.title, kind: exam.kind, semester: exam.semester, date: new Date().toISOString(),
      score: Math.round(r.score * 10) / 10, total: r.total, percent: r.percent,
      wrong: r.details.filter((d) => d.fraction < 1).map((d) => d.q.id),
    }] });
    setResult({ ...r, gems, seconds });
  };
  latest.current = { finish, result };
  // المؤقت: يعتمد على الساعة فلا يتوقف عند إخفاء التطبيق، ويسلّم الإجابات تلقائياً عند انتهاء الوقت.
  useEffect(() => {
    if (!timed || result) return undefined;
    const id = setInterval(() => {
      const l = Math.max(0, Math.ceil((endAt.current - Date.now()) / 1000));
      setLeft(l);
      if (l === 0) {
        clearInterval(id);
        if (!latest.current.result) { Alert.alert('انتهى الوقت', 'سُلّمت إجاباتك تلقائياً.'); latest.current.finish(); }
      }
    }, 1000);
    return () => clearInterval(id);
  }, [result]);

  const askFinish = () => {
    const left = qs.filter((x) => !(GATED.includes(x.type) ? isComplete(x, answers[x.id]) : isAnswered(answers[x.id]))).length;
    if (!left) return finish();
    Alert.alert('إنهاء الاختبار', `لم تجب عن ${left} من الأسئلة. هل تريد الإنهاء؟`, [
      { text: 'متابعة', style: 'cancel' }, { text: 'إنهاء', onPress: finish },
    ]);
  };

  if (result) {
    return <ExamResult exam={exam} result={result} answers={answers} onExit={onExit}
      onRetry={() => { saved.current = false; endAt.current = Date.now() + (exam.minutes || 0) * 60000; startedAt.current = Date.now(); setLeft(timed ? exam.minutes * 60 : null); setAnswers({}); setChecked({}); setIdx(0); setResult(null); }} />;
  }
  const last = idx === qs.length - 1;
  // الأسئلة الكتابية: لا ينتقل الطالب قبل أن يكتب إجابته ويكملها.
  const blocked = GATED.includes(q.type) && !isComplete(q, answers[q.id]);
  return (
    <View style={{ flex: 1 }}>
      <View style={{ padding: 20, paddingBottom: 8 }}>
        <Row style={{ justifyContent: 'space-between' }}>
          <Txt weight="700">{`سؤال ${idx + 1} من ${qs.length}`}</Txt>
          {timed ? <Txt weight="800" color={left <= 60 ? theme.danger : theme.primary}>{`الوقت: ${fmtTime(left)}`}</Txt> : null}
          <Pressable accessibilityRole="button" accessibilityLabel="خروج من الاختبار" onPress={confirmExit}><Txt color={theme.danger} weight="700">خروج</Txt></Pressable>
        </Row>
        <View style={{ height: 6, backgroundColor: theme.border, borderRadius: 3, marginTop: 10 }}>
          <View style={{ height: 6, width: `${((idx + 1) / qs.length) * 100}%`, backgroundColor: theme.accent, borderRadius: 3 }} />
        </View>
      </View>
      <ScrollView contentContainerStyle={{ padding: 20, paddingTop: 12 }} keyboardShouldPersistTaps="handled">
        <Question key={q.id} q={q} answer={answers[q.id]} onChange={(v) => { if (!mark) setAnswers((a) => ({ ...a, [q.id]: v })); }} />
        {canCheck && !mark ? <Btn title="تحقق من إجابتي" disabled={!isAnswered(answers[q.id])} onPress={check} /> : null}
        {canCheck && mark ? (
          <View accessible accessibilityLiveRegion="polite" style={{ marginTop: 12 }}>
            <Card style={{ borderColor: mark === 'ok' ? theme.primary : theme.danger, borderWidth: 2 }}>
              <Txt size={20} weight="800" color={mark === 'ok' ? theme.primary : theme.danger}>{mark === 'ok' ? '✓ إجابة صحيحة' : '✗ إجابة خاطئة'}</Txt>
              {mark === 'bad' ? <Txt style={{ marginTop: 6 }}>{`الإجابة الصحيحة: ${correctText(q)}`}</Txt> : null}
            </Card>
          </View>
        ) : null}
      </ScrollView>
      {blocked ? <Txt size={14} color={theme.sub} style={{ paddingHorizontal: 20 }}>أكمل إجابة هذا السؤال لتنتقل إلى السؤال التالي.</Txt> : null}
      <Row style={{ padding: 16 }}>
        <View style={{ flex: 1, marginHorizontal: 4 }}><Btn title={last ? 'إنهاء الاختبار' : 'التالي'} disabled={blocked} onPress={last ? askFinish : () => setIdx(idx + 1)} /></View>
        <View style={{ flex: 1, marginHorizontal: 4 }}><Btn title="السابق" kind="outline" disabled={idx === 0} onPress={() => setIdx(idx - 1)} /></View>
      </Row>
    </View>
  );
}
