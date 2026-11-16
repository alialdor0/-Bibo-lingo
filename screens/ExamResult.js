import React from 'react';
import { ScrollView, View } from 'react-native';
import { useApp } from '../context/AppContext';
import { answerText, chapterReport, correctText, fmtTime, PASS_MARK, qTitle, WEAK_BELOW } from '../utils/exam';
import { isLow } from '../utils/build';
import { lookupQ } from '../utils/qindex';
import Explain from '../components/Explain';
import Celebrate from '../components/Celebrate';
import { resultCheer } from '../utils/cheer';
import { Btn, Card, Row, Txt } from '../components/UI';

export default function ExamResult({ exam, result, answers, onRetry, onExit, onOpenChapter, onOpenRescue }) {
  const { theme, gradeId, patchGrade } = useApp();
  const pass = result.percent >= PASS_MARK;
  const wrong = result.details.filter((d) => d.fraction < 1);
  const full = result.details.length - wrong.length;
  const report = chapterReport(result.details);
  const weak = report.filter((c) => c.percent < WEAK_BELOW);
  const canRescue = isLow(result.percent) && exam && exam.kind !== 'rescue' && exam.kind !== 'oral' && !exam.rescueStep && wrong.length > 0;
  const rescueDone = exam && exam.rescueStep === 3;

  // يبني مسار إنقاذ الدرجة من الأبواب التي كثرت فيها الأخطاء.
  const startRescue = () => {
    const counts = {};
    wrong.forEach((d) => { const h = lookupQ(gradeId, d.q.id); if (h && h.ch) { const k = `${h.book.id}:${h.ch.id}`; counts[k] = (counts[k] || 0) + 1; } });
    const chapters = Object.keys(counts).sort((a, b) => counts[b] - counts[a]).slice(0, 3);
    patchGrade(gradeId, () => ({ rescue: { examId: exam.id, examTitle: exam.title, subject: exam.subject, startPercent: result.percent, chapters, wrongIds: wrong.map((d) => d.q.id), steps: [false, false, false], createdAt: new Date().toISOString() } }));
    if (onOpenRescue) onOpenRescue();
  };
  // رابط للباب الذي ينتمي إليه سؤال (في تقرير الأبواب نستعمل سؤالاً من الباب).
  const openOf = (qid) => { const h = lookupQ(gradeId, qid); if (h && h.ch && onOpenChapter) onOpenChapter(h.book.id, h.ch.id); };

  return (
    <ScrollView contentContainerStyle={{ padding: 20 }}>
      <Celebrate>
      <Card style={{ alignItems: 'center' }}>
        <Txt size={52} weight="800" color={pass ? theme.primary : theme.danger} style={{ textAlign: 'center' }}>{result.percent}</Txt>
        <Txt style={{ textAlign: 'center' }}>من 100</Txt>
        <Txt size={20} weight="700" color={pass ? theme.primary : theme.danger} style={{ textAlign: 'center', marginTop: 6 }}>{pass ? 'ناجح' : 'راسب'}</Txt>
        <Txt color={theme.sub} style={{ textAlign: 'center', marginTop: 6 }}>{`إجابات صحيحة كاملة: ${full} من ${result.details.length}`}</Txt>
        {result.seconds ? <Txt color={theme.sub} style={{ textAlign: 'center', marginTop: 4 }}>{`الزمن المستغرق: ${fmtTime(result.seconds)}`}</Txt> : null}
        {result.gems > 0 ? <Txt color={theme.primary} weight="700" style={{ textAlign: 'center', marginTop: 6 }}>{`كسبت ${result.gems} جواهر`}</Txt> : null}
        <Txt weight="700" style={{ textAlign: 'center', marginTop: 8 }}>{`🦉 ${resultCheer(result.percent)}`}</Txt>
      </Card>
      </Celebrate>
      {rescueDone ? <Card><Txt weight="700">انتهى الاختبار القصير. افتح «مسار تحسين الدرجة» لترى مقدار تحسنك.</Txt></Card> : null}
      {canRescue ? (
        <Card style={{ borderColor: theme.accent, borderWidth: 2 }}>
          <Txt size={18} weight="800">الدرجة ليست حكماً نهائياً</Txt>
          <Txt color={theme.sub} style={{ marginTop: 4 }}>ابدأ مساراً من ثلاث خطوات قصيرة: مراجعة نقاط ضعفك، ثم تدريب، ثم اختبار قصير لترى تحسنك.</Txt>
          <Btn title="ابدأ مسار تحسين الدرجة" onPress={startRescue} />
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
          <Txt color={theme.danger} style={{ marginTop: 6 }}>{`إجابتك: ${answerText(q, answers[q.id])}`}</Txt>
          <Txt color={theme.primary} style={{ marginTop: 4 }}>{`الإجابة الصحيحة: ${correctText(q)}`}</Txt>
          <Explain q={q} answer={answers[q.id]} onOpenChapter={onOpenChapter} />
        </Card>
      ))}
      {onRetry ? <Btn title={exam && exam.minutes ? 'إعادة الامتحان' : 'إعادة الاختبار'} onPress={onRetry} /> : null}
      <Btn title="العودة" kind="outline" onPress={onExit} />
    </ScrollView>
  );
}
