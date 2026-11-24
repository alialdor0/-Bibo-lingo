// اختيار طريقة الاختبار عند وجود أسئلة كتابية: كل الأسئلة، أو بلا كتابة (اختيارات). الاختبار الشفهي في المتابعة الأسرية فقط.
import React, { useState } from 'react';
import { ScrollView } from 'react-native';
import { useApp } from '../context/AppContext';
import { GATED } from '../utils/exam';
import { isOfficialKind } from '../utils/examPolicy';
import { modeLine } from '../utils/examModes';
import { Back, Btn, Card, Chip, Row, Txt } from '../components/UI';

export default function ModePick({ exam, onChoose, onBack }) {
  const { theme, updateSettings } = useApp();
  const [remember, setRemember] = useState(false);
  const total = exam.questions.length;
  const written = exam.questions.filter((q) => GATED.includes(q.type)).length;
  const choose = (mode) => { if (remember) updateSettings({ modePref: mode }); onChoose(mode); };
  return (
    <ScrollView contentContainerStyle={{ padding: 20 }}>
      <Back onPress={onBack} label="رجوع" />
      <Txt size={24} weight="800" accessibilityRole="header">كيف تريد أن تختبر؟</Txt>
      <Txt color={theme.sub}>{exam.title}</Txt>
      <Txt size={13} color={theme.sub} style={{ marginBottom: 8 }}>{modeLine(exam)}</Txt>
      <Card>
        <Txt size={18} weight="800">كل الأسئلة</Txt>
        <Txt color={theme.sub}>{`${total} سؤالاً، منها ${written} أسئلة كتابية. النتيجة تُحتسب كما هي.`}</Txt>
        <Btn title="ابدأ بكل الأسئلة" onPress={() => choose('all')} />
      </Card>
      <Card>
        <Txt size={18} weight="800">بدون كتابة</Txt>
        <Txt color={theme.sub}>{`${total - written} سؤالاً: اختيار من متعدد، صح وخطأ، ترتيب، وصل، وإكمال كلمة.${isOfficialKind(exam.kind) ? ' لا تدخل نتيجته في معدلك الرسمي.' : ''}`}</Txt>
        <Btn title="ابدأ بلا كتابة" kind="outline" disabled={total - written === 0} onPress={() => choose('nowrite')} />
      </Card>
      <Row><Chip label={remember ? '✓ تذكّر اختياري ولا تسألني مرة أخرى' : 'تذكّر اختياري ولا تسألني مرة أخرى'} active={remember} onPress={() => setRemember(!remember)} /></Row>
      <Txt size={13} color={theme.sub}>يمكنك تغيير هذا لاحقاً من الإعدادات.</Txt>
    </ScrollView>
  );
}
