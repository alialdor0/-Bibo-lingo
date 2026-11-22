// الشرح بعد الإجابة: سبب الصحة، والفكرة المرتبطة، وسبب الخطأ، ورابط لمراجعة الباب.
import React, { useState } from 'react';
import { View } from 'react-native';
import { useApp } from '../context/AppContext';
import { explain } from '../utils/explain';
import { explainSpeech } from '../utils/answerSpeech';
import { speakNow } from '../utils/speak';
import { DEFAULT_RATE } from '../utils/tts';
import { Btn, Card, Chip, Row, Txt } from './UI';
import MicroLesson from './MicroLesson';

export default function Explain({ q, answer, onOpenChapter, startOpen = false }) {
  const { theme, gradeId, settings } = useApp();
  const [open, setOpen] = useState(startOpen);
  const [micro, setMicro] = useState(false);
  if (!open) return <Row style={{ marginTop: 6 }}><Chip label="اشرح لي" onPress={() => setOpen(true)} /></Row>;
  const e = explain(gradeId, q, answer);
  return (
    <Card style={{ marginTop: 8, borderColor: theme.primary }}>
      <Txt weight="800" color={theme.primary} accessibilityRole="header" style={{ marginBottom: 6 }}>الشرح</Txt>
      {e.right ? <View style={{ marginBottom: 6 }}><Txt weight="700">لماذا هذه الإجابة؟</Txt><Txt>{e.right}</Txt></View> : null}
      {e.idea ? <View style={{ marginBottom: 6 }}><Txt weight="700">الفكرة المرتبطة: {e.idea.title}</Txt><Txt color={theme.sub}>{e.idea.text}</Txt></View> : null}
      {e.ok ? <View style={{ marginBottom: 6 }}><Txt weight="700" color={theme.primary}>{e.ok}</Txt></View> : null}
      {e.wrong ? <View style={{ marginBottom: 6 }}><Txt weight="700" color={theme.danger}>{e.fraction > 0 ? 'ما نقص في إجابتك' : 'سبب الخطأ'}</Txt><Txt>{e.wrong}</Txt></View> : null}
      {e.chapter && onOpenChapter ? <Btn title={`راجع: ${e.chapter.title}`} kind="outline" onPress={() => onOpenChapter(e.chapter.bookId, e.chapter.chapterId)} /> : null}
      <Row style={{ flexWrap: 'wrap' }}>
        <Chip label="🔊 استمع للشرح" onPress={() => speakNow(explainSpeech(e, { skipRight: false }), settings.voiceRate || DEFAULT_RATE)} />
        <Chip label={micro ? 'إخفاء الدرس المصغر' : 'درس مصغر'} active={micro} onPress={() => setMicro(!micro)} />
        <Chip label="إخفاء الشرح" onPress={() => setOpen(false)} />
      </Row>
      {micro ? <MicroLesson q={q} answer={answer} onOpenChapter={onOpenChapter} /> : null}
    </Card>
  );
}
