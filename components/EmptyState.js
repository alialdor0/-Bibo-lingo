// حالة فارغة ودودة: بيبو مع جملة، بدل بطاقة نص جافة. صامت (لا يقرأ بصوت) فالنص هو المقروء.
import React from 'react';
import { Card } from './UI';
import BiboCharacter from './BiboCharacter';

export default function EmptyState({ message, state = 'encourage' }) {
  return (
    <Card>
      <BiboCharacter state={state} silent size={56} layout="row" message={message} />
    </Card>
  );
}
