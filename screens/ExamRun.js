import React, { useEffect, useRef, useState } from 'react';
import { AccessibilityInfo, Alert, BackHandler, Pressable, ScrollView, View } from 'react-native';
import { useApp } from '../context/AppContext';
import { GATED, PASS_MARK, correctText, fmtTime, gradeExam, gradeQuestion, isAnswered, isComplete, qTitle, answerText } from '../utils/exam';
import { mergeNotes } from '../utils/notes';
import { applyDetails } from '../utils/errors';
import { isOfficialKind } from '../utils/examPolicy';
import { appendEvents, makeEvent } from '../utils/learningEvents';
import { lookupQ } from '../utils/qindex';
import { addTo, todayKey } from '../utils/activity';
import { fail, success } from '../utils/feedback';
import Question from '../components/Questions';
import Explain from '../components/Explain';
import AnswerBlock from '../components/AnswerBlock';
import BiboCharacter from '../components/BiboCharacter';
import BiboHelp from '../components/BiboHelp';
import { eliminatedFor, helpLines, helpSteps } from '../utils/biboHelp';
import { feedbackLine } from '../utils/biboSays';
import { modeLine } from '../utils/examModes';
import { Btn, Card, Chip, Row, Txt } from '../components/UI';
import ExamResult from './ExamResult';

export default function ExamRun({ exam, onExit, onOpenChapter, onOpenPage, onOpenRescue, onOpenErrors, initialAnswers, finishAtOnce, elapsedSecs }) {
  const { theme, gradeId, progress, patchGrade, settings, updateSettings } = useApp();
  const [flags, setFlags] = useState({});
  const [navOpen, setNavOpen] = useState(false);
  const [idx, setIdx] = useState(0);
  const [answers, setAnswers] = useState(initialAnswers || {});
  const [result, setResult] = useState(null);
  const [checked, setChecked] = useState({});
  const saved = useRef(false);
  const timed = !!exam.minutes;
  const endAt = useRef(Date.now() + (exam.minutes || 0) * 60000);
  const startedAt = useRef(Date.now() - (elapsedSecs || 0) * 1000);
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
    const nQ = qs.length;
    const rawSecs = Math.round((Date.now() - startedAt.current) / 1000);
    // لا نحسب وقتاً أطول من المعقول إن ترك الطالب الاختبار مفتوحاً.
    const seconds = Math.min(rawSecs, timed ? exam.minutes * 60 : Infinity);
    const credited = Math.min(seconds, nQ * 150);
    const r = gradeExam(exam, answers);
    if (r.percent >= PASS_MARK) success(); else fail();
    const nowIso = new Date().toISOString();
    const official = isOfficialKind(exam.kind);
    const old = (progress[gradeId] && progress[gradeId].results) || [];
    // الجواهر لاختبارات المنهج فقط: أول محاولة 2 + درجتك÷10، وفي الإعادة تُكسب فقط عند تحسّن الدرجة.
    const prev = old.filter((x) => x.examId === exam.id).map((x) => x.percent);
    const gems = !official ? 0 : prev.length ? Math.max(0, Math.floor((r.percent - Math.max(...prev)) / 10)) : 2 + Math.floor(r.percent / 10);
    const wrongList = r.details.filter((d) => d.fraction < 1);
    const wrongNotes = wrongList.map((d) => ({ kind: 'wrong', key: `wrong:${d.q.id}`, title: qTitle(d.q), body: correctText(d.q), subject: exam.subject }));
    const correct = r.details.filter((d) => d.fraction >= 1).length;
    // جواهر إتقان الأخطاء تُعرض في النتيجة من لقطة التقدم الحالية، وتُحتسب فعلياً داخل التحديث الآمن.
    const masteredGems = applyDetails((progress[gradeId] || {}).errors, r.details, nowIso).gems;
    patchGrade(gradeId, (gp) => {
      const er = applyDetails(gp.errors, r.details, nowIso);
      const seen = { ...(gp.seen || {}) }; qs.forEach((x) => { seen[x.id] = 1; });
      const out = {
        notes: mergeNotes(gp.notes || [], wrongNotes), errors: er.errors, seen,
        events: appendEvents(gp.events, [
          ...r.details.map((d) => { const h = lookupQ(gradeId, d.q.id); return makeEvent('question_answered', { s: exam.subject, c: h && h.ch ? `${h.book.id}:${h.ch.id}` : undefined, q: d.q.id, f: d.fraction }); }),
          makeEvent('exam_finished', { s: exam.subject, n: r.percent }),
        ]),
        activity: addTo(gp.activity, todayKey(), { secs: credited, questions: nQ, correct }),
        subjTime: { ...(gp.subjTime || {}), [exam.subject]: ((gp.subjTime || {})[exam.subject] || 0) + credited },
        results: [...(gp.results || []), {
          examId: exam.id, subject: exam.subject, gems, seconds, title: exam.title, kind: exam.kind, semester: exam.semester, date: nowIso,
          score: Math.round(r.score * 10) / 10, total: r.total, percent: r.percent, wrong: wrongList.map((d) => d.q.id),
        }],
        $gems: gems + er.gems,
      };
      // خطوات مسار إنقاذ الدرجة: التدريب والاختبار القصير.
      if (exam.rescueStep && gp.rescue) {
        const steps = [...(gp.rescue.steps || [false, false, false])]; steps[exam.rescueStep - 1] = true;
        out.rescue = { ...gp.rescue, steps, ...(exam.rescueStep === 3 ? { retestPercent: r.percent } : {}) };
      }
      return out;
    });
    setResult({ ...r, gems: gems + masteredGems, seconds });
    try { AccessibilityInfo.announceForAccessibility(`انتهى الاختبار. نتيجتك ${r.percent} من 100`); } catch (e) {}
  };
  latest.current = { finish, result };
  // الاختبار الشفهي: الإجابات جاهزة، فتُحسب النتيجة فور الفتح.
  useEffect(() => { if (finishAtOnce) finish(); }, []);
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
    const n = qs.filter((x) => !(GATED.includes(x.type) ? isComplete(x, answers[x.id]) : isAnswered(answers[x.id]))).length;
    const fl = Object.keys(flags).filter((k) => flags[k]).length;
    if (!n && !fl) return finish();
    Alert.alert('إنهاء الاختبار', `${n ? `لم تجب عن ${n} من الأسئلة. ` : ''}${fl ? `لديك ${fl} أسئلة معلّمة للمراجعة. ` : ''}هل تريد الإنهاء؟`, [
      { text: 'متابعة', style: 'cancel' }, { text: 'إنهاء', onPress: finish },
    ]);
  };

  if (result) {
    return <ExamResult exam={exam} result={result} answers={answers} onExit={onExit} onOpenChapter={onOpenChapter} onOpenPage={onOpenPage} onOpenRescue={onOpenRescue} onOpenErrors={onOpenErrors}
      onRetry={exam.kind === 'oral' ? null : () => { saved.current = false; endAt.current = Date.now() + (exam.minutes || 0) * 60000; startedAt.current = Date.now(); setLeft(timed ? exam.minutes * 60 : null); setAnswers({}); setChecked({}); setIdx(0); setResult(null); }} />;
  }
  const last = idx === qs.length - 1;
  const answeredN = qs.filter((x) => (GATED.includes(x.type) ? isComplete(x, answers[x.id]) : isAnswered(answers[x.id]))).length;
  // الأسئلة الكتابية: لا ينتقل الطالب قبل أن يكتب إجابته ويكملها.
  const blocked = GATED.includes(q.type) && !isComplete(q, answers[q.id]);
  // بيبو المعلم: يساعد في التدريب فقط. مساعدات كل سؤال تُخزَّن في answers.__helps ويُخصم منها عند التصحيح.
  const helpN = (answers.__helps && answers.__helps[q.id]) || 0;
  const bSteps = timed || mark ? [] : helpSteps(q);
  const hit = lookupQ(gradeId, q.id);
  const bLines = helpLines(q, helpN, { chapter: hit && hit.ch ? hit.ch.title : '' });
  const askBibo = () => {
    const nn = helpN + 1;
    const elim = eliminatedFor(q, nn);
    setAnswers((a) => { const next = { ...a, __helps: { ...(a.__helps || {}), [q.id]: nn } }; if (elim.includes(a[q.id])) delete next[q.id]; return next; });
    const lines = helpLines(q, nn, { chapter: hit && hit.ch ? hit.ch.title : '' });
    try { AccessibilityInfo.announceForAccessibility(`بيبو: ${lines[lines.length - 1]}`); } catch (e) {}
  };
  return (
    <View style={{ flex: 1 }}>
      <View style={{ padding: 20, paddingBottom: 8 }}>
        <Row style={{ justifyContent: 'space-between' }}>
          <Txt weight="700">{`سؤال ${idx + 1} من ${qs.length}`}</Txt>
          {timed ? (settings.hideTimer ? <Txt color={theme.sub}>المؤقت مخفي</Txt> : <Txt weight="800" color={left <= 60 ? theme.danger : theme.primary}>{`الوقت: ${fmtTime(left)}`}</Txt>) : null}
          <Pressable accessibilityRole="button" accessibilityLabel="خروج من الاختبار" onPress={confirmExit} style={{ minHeight: 44, justifyContent: 'center' }}><Txt color={theme.danger} weight="700">خروج</Txt></Pressable>
        </Row>
        <Txt size={13} color={theme.sub} style={{ marginTop: 4 }}>{timed ? 'وضع الاختبار: النتيجة بعد النهاية' : 'وضع التدريب: تحقق وشرح بعد كل سؤال'}</Txt>
        <View style={{ height: 6, backgroundColor: theme.border, borderRadius: 3, marginTop: 6 }}>
          <View style={{ height: 6, width: `${((idx + 1) / qs.length) * 100}%`, backgroundColor: timed ? theme.accent : theme.primary, borderRadius: 3 }} />
        </View>
        <Row style={{ flexWrap: 'wrap', marginTop: 6 }}>
          <Chip label={navOpen ? 'إخفاء قائمة الأسئلة' : `قائمة الأسئلة (${answeredN} من ${qs.length} مجابة)`} onPress={() => setNavOpen(!navOpen)} />
          {timed ? <Chip label={settings.hideTimer ? 'أظهر المؤقت' : 'أخفِ المؤقت'} onPress={() => updateSettings({ hideTimer: !settings.hideTimer })} /> : null}
        </Row>
        {navOpen ? (
          <Row style={{ flexWrap: 'wrap', marginTop: 4 }}>
            {qs.map((x, k) => {
              const a = GATED.includes(x.type) ? isComplete(x, answers[x.id]) : isAnswered(answers[x.id]);
              return (
                <Pressable key={x.id} accessibilityRole="button" accessibilityState={{ selected: k === idx }} accessibilityLabel={`سؤال ${k + 1}: ${a ? 'مجاب' : 'غير مجاب'}${flags[x.id] ? '، معلّم للمراجعة' : ''}`} onPress={() => { setIdx(k); setNavOpen(false); }}
                  style={{ minWidth: 48, minHeight: 48, margin: 3, borderRadius: 10, borderWidth: k === idx ? 3 : 1, borderColor: k === idx ? theme.accent : theme.border, backgroundColor: a ? theme.primary : theme.card, alignItems: 'center', justifyContent: 'center' }}>
                  <Txt size={15} weight="800" color={a ? theme.onPrimary : theme.text} style={{ textAlign: 'center' }}>{`${k + 1}${flags[x.id] ? '⚑' : ''}`}</Txt>
                </Pressable>
              );
            })}
          </Row>
        ) : null}
        {navOpen ? <Txt size={13} color={theme.sub}>ممتلئ: مجاب. ⚑: معلّم للمراجعة.</Txt> : null}
      </View>
      <ScrollView contentContainerStyle={{ padding: 20, paddingTop: 12 }} keyboardShouldPersistTaps="handled">
        <Txt size={13} color={theme.sub} style={{ marginBottom: 6 }}>{modeLine(exam)}</Txt>
        <Question key={q.id} q={q} answer={answers[q.id]} eliminated={eliminatedFor(q, helpN)} onChange={(v) => { if (!mark) setAnswers((a) => ({ ...a, [q.id]: v })); }} />
        {bSteps.length ? <BiboHelp steps={bSteps} n={helpN} lines={bLines} onAsk={askBibo} /> : null}
        <Row style={{ marginTop: 8 }}><Chip label={flags[q.id] ? '⚑ معلّم للمراجعة (اضغط لإلغاء التعليم)' : 'علّم للمراجعة'} active={!!flags[q.id]} onPress={() => setFlags({ ...flags, [q.id]: !flags[q.id] })} /></Row>
        {canCheck && !mark ? <Btn title="تحقق من إجابتي" disabled={!isAnswered(answers[q.id])} onPress={check} /> : null}
        {canCheck && mark ? (
          <View style={{ marginTop: 12 }}>
            <View accessible accessibilityLiveRegion="polite">
              <Card style={{ borderColor: mark === 'ok' ? theme.primary : theme.danger, borderWidth: 2 }}>
                <Txt size={20} weight="800" color={mark === 'ok' ? theme.primary : theme.danger}>{mark === 'ok' ? '✓ إجابة صحيحة' : '✗ إجابة خاطئة'}</Txt>
                <BiboCharacter state={mark === 'ok' ? 'celebrate' : 'encourage'} silent size={48} layout="row" message={feedbackLine({ ok: mark === 'ok', seed: q.id, chosen: answerText(q, answers[q.id]), correct: correctText(q), why: q.why, pageRef: q.pageRef, chapter: hit && hit.ch ? hit.ch.title : '', helps: helpN, answered: answers[q.id] !== undefined })} style={{ marginTop: 6 }} />
                {mark === 'bad' ? <AnswerBlock q={q} answer={answers[q.id]} text={correctText(q)} style={{ marginTop: 6 }} /> : null}
              </Card>
            </View>
            <Explain q={q} answer={answers[q.id]} onOpenChapter={null} />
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
