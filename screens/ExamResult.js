import React, { useState } from 'react';
import { ScrollView, View } from 'react-native';
import { useApp } from '../context/AppContext';
import { answerText, chapterReport, correctText, fmtTime, PASS_MARK, qTitle, WEAK_BELOW } from '../utils/exam';
import { isLow } from '../utils/build';
import { addDays, ymd } from '../utils/dates';
import { lookupQ } from '../utils/qindex';
import Explain from '../components/Explain';
import AnswerBlock from '../components/AnswerBlock';
import { assistSummary } from '../utils/hints';
import Celebrate from '../components/Celebrate';
import { resultCheer } from '../utils/cheer';
import { biboStateForPercent } from '../utils/biboState';
import BiboCharacter from '../components/BiboCharacter';
import BiboMsg from '../components/BiboMsg';
import { Btn, Card, Row, Txt } from '../components/UI';

const tomorrowKey = () => ymd(addDays(new Date(), 1));

export default function ExamResult({ exam, result, answers, onRetry, onExit, onOpenChapter, onOpenPage, onOpenRescue }) {
  const { theme, gradeId, patchGrade } = useApp();
  const [laterDone, setLaterDone] = useState(false);
  const pass = result.percent >= PASS_MARK;
  const wrong = result.details.filter((d) => d.fraction < 1);
  const full = result.details.length - wrong.length;
  const report = chapterReport(result.details);
  const assist = assistSummary(result.details, answers);
  const weak = report.filter((c) => c.percent < WEAK_BELOW);
  const canRescue = isLow(result.percent) && exam && exam.kind !== 'rescue' && exam.kind !== 'oral' && !exam.rescueStep && wrong.length > 0;
  const rescueDone = exam && exam.rescueStep === 3;

  // يبني مسار إنقاذ الدرجة من الأبواب التي كثرت فيها الأخطاء.
  const startRescue = (later = false) => {
    const counts = {};
    wrong.forEach((d) => { const h = lookupQ(gradeId, d.q.id); if (h && h.ch) { const k = `${h.book.id}:${h.ch.id}`; counts[k] = (counts[k] || 0) + 1; } });
    const chapters = Object.keys(counts).sort((a, b) => counts[b] - counts[a]).slice(0, 3);
    patchGrade(gradeId, () => ({ rescue: { examId: exam.id, examTitle: exam.title, subject: exam.subject, startPercent: result.percent, chapters, wrongIds: wrong.map((d) => d.q.id), steps: [false, false, false], createdAt: new Date().toISOString(), ...(later ? { postponedUntil: tomorrowKey() } : {}) } }));
    if (!later && onOpenRescue) onOpenRescue();
    if (later) setLaterDone(true);
  };
  // رابط للباب الذي ينتمي إليه سؤال (في تقرير الأبواب نستعمل سؤالاً من الباب).
  const openOf = (qid) => { const h = lookupQ(gradeId, qid); if (h && h.ch && onOpenChapter) onOpenChapter(h.book.id, h.ch.id); };

  return (
    <ScrollView contentContainerStyle={{ padding: 20 }}>
      <Celebrate>
      <Card style={{ alignItems: 'center' }}>
        <Txt size={52} weight="800" color={pass ? theme.primary : theme.danger} style={{ textAlign: 'center' }}>{result.percent}</Txt>
        <Txt style={{ textAlign: 'center' }}>من 100</Txt>
        <Txt size={20} weight="700" color={pass ? theme.primary : theme.danger} style={{ textAlign: 'center', marginTop: 6 }}>{pass ? 'ناجح' : 'لم تبلغ حد النجاح بعد'}</Txt>
        <Txt color={theme.sub} style={{ textAlign: 'center', marginTop: 6 }}>{`إجابات صحيحة كاملة: ${full} من ${result.details.length}`}</Txt>
        {result.seconds ? <Txt color={theme.sub} style={{ textAlign: 'center', marginTop: 4 }}>{`الزمن المستغرق: ${fmtTime(result.seconds)}`}</Txt> : null}
        {result.gems > 0 ? <Txt color={theme.primary} weight="700" style={{ textAlign: 'center', marginTop: 6 }}>{`كسبت ${result.gems} جواهر`}</Txt> : null}
        <BiboCharacter state={biboStateForPercent(result.percent)} message={resultCheer(result.percent)} size={72} layout="row" style={{ marginTop: 10 }} />
      </Card>
      </Celebrate>
      {(exam && exam.kind === 'oral') || result.details.some((d) => d.q && d.q.type === 'self') ? (
        <Card><Txt color={theme.sub} size={14}>هذه النتيجة للتدريب فقط وليست درجة مدرسية رسمية، لأن بعض الأسئلة قيّمتها بنفسك أو قيّمها ولي أمرك.</Txt></Card>
      ) : null}
      {assist.questions ? (
        <BiboMsg color={theme.danger} text={`ساعدتك في ${assist.questions} من الأسئلة${assist.hints ? ` (مساعدات: ${assist.hints})` : ''}${assist.filled ? ` (كتابة كاملة: ${assist.filled})` : ''}، وخُصم ذلك من درجتك. لا بأس، المهم أن تتعلم من الإجابة.`} />
      ) : null}
      {rescueDone ? <Card><Txt weight="700">انتهى الاختبار القصير. افتح «مسار تحسين الدرجة» لترى مقدار تحسنك.</Txt></Card> : null}
      {canRescue ? (
        <Card style={{ borderColor: theme.accent, borderWidth: 2 }}>
          <Txt size={18} weight="800">لنثبت هذا الباب معاً</Txt>
          <Txt color={theme.sub} style={{ marginTop: 4 }}>ثلاث خطوات قصيرة تكفي: نراجع، ثم نتدرب، ثم نقيس تحسنك. تستطيع التوقف متى شئت.</Txt>
          {laterDone ? <Txt weight="700" color={theme.primary} style={{ marginTop: 6 }}>حفظنا المسار لتبدأه غداً.</Txt> : (
            <View>
              <Btn title="أبدأ الآن" onPress={() => startRescue(false)} />
              <Btn title="لاحقاً" kind="outline" onPress={() => startRescue(true)} />
            </View>
          )}
        </Card>
      ) : null}
      {report.length ? (
        <View>
          <Txt size={20} weight="800" accessibilityRole="header" style={{ marginVertical: 10 }}>تقرير الأبواب</Txt>
          {report.map((c) => (
            <Card key={c.title}>
              <Row style={{ justifyContent: 'space-between' }}>
                <Txt weight="700" style={{ flex: 1 }}>{c.title}</Txt>
                <Txt weight="800" color={c.percent < WEAK_BELOW ? theme.danger : theme.primary}>{`${c.percent}%`}</Txt>
              </Row>
              {c.percent < WEAK_BELOW ? <Txt color={theme.danger} style={{ marginTop: 4 }}>راجع هذا الباب</Txt> : null}
              {c.percent < WEAK_BELOW && c.qid && onOpenChapter ? <Btn title="افتح ملخص الباب" kind="outline" onPress={() => openOf(c.qid)} /> : null}
            </Card>
          ))}
          <Txt color={theme.sub}>{weak.length ? `ابدأ مراجعتك بهذه الأبواب: ${weak.map((c) => c.title).join('، ')}.` : 'مستواك جيد في كل الأبواب.'}</Txt>
        </View>
      ) : null}
      <Txt size={20} weight="800" accessibilityRole="header" style={{ marginVertical: 10 }}>مراجعة الأخطاء</Txt>
      {wrong.length ? <Txt color={theme.sub} style={{ marginBottom: 8 }}>أُضيفت الأسئلة التي أخطأت فيها إلى مفكرتي وإلى مركز مراجعة الأخطاء.</Txt> : null}
      {wrong.length === 0 ? <Card><Txt>لا توجد أخطاء. أحسنت.</Txt></Card> : wrong.map(({ q }) => (
        <Card key={q.id}>
          <Txt weight="700">{qTitle(q)}</Txt>
          <Txt color={theme.danger} style={{ marginTop: 6 }}>{`${q.type === 'self' || q.type === 'tfx' ? 'مراجعة إجابتك' : 'إجابتك'}: ${answerText(q, answers[q.id])}`}</Txt>
          <AnswerBlock q={q} answer={answers[q.id]} text={correctText(q)} style={{ marginTop: 4 }} />
          <Explain q={q} answer={answers[q.id]} onOpenChapter={onOpenChapter} />
          {exam && exam.pageOf && exam.pageOf[q.id] && onOpenPage ? <Btn title="افتح صفحة الكتاب لهذا السؤال" kind="outline" onPress={() => onOpenPage(exam.source.pdfBookId, exam.pageOf[q.id])} /> : null}
        </Card>
      ))}
      {onRetry ? <Btn title={exam && exam.minutes ? 'إعادة الامتحان' : 'إعادة الاختبار'} onPress={onRetry} /> : null}
      <Btn title="العودة" kind="outline" onPress={onExit} />
    </ScrollView>
  );
}
