import React from 'react';
import BiboCharacter from './BiboCharacter';
import { Btn, Card, Chip, Row, Txt } from './UI';

// بطاقة «تعلّم خطوة بخطوة» في الرئيسية: اقتراح الدرس التالي واختصار إلى كل الدروس.
export default function LessonsPromo({ next, done, total, onOpen, onAll }) {
  return (
    <Card>
      <BiboCharacter state="idea" silent size={52} layout="row"
        message={next ? `هل تحب أن نتعلم «${next.title}» معاً؟ أشرحه لك خطوة بخطوة.` : 'أحسنت! تعلّمت كل الدروس المتاحة. يمكنك مراجعتها متى شئت.'} />
      <Txt size={13} style={{ marginTop: 6 }}>{`📚 تعلّمت ${done} من ${total} أبواب`}</Txt>
      {next ? <Btn title="تعلّم خطوة بخطوة" onPress={() => onOpen(next)} /> : null}
      <Row><Chip label="كل الدروس" onPress={onAll} /></Row>
    </Card>
  );
}
