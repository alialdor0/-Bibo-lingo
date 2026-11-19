// بطاقة المدرب: مهمة رئيسية بسبب ووقت وأولوية (نصاً)، وزر «ليس الآن»، وبديلان.
import React from 'react';
import { useApp } from '../context/AppContext';
import { PRIORITY_LABEL } from '../utils/coach';
import { Btn, Card, Chip, Row, Txt } from './UI';

export default function CoachCard({ plan, onDo, onDismiss }) {
  const { theme } = useApp();
  const t = plan.primary;
  if (!t) return <Card><Txt weight="700">أنجزت كل ما كان مقترحاً اليوم. أحسنت، خذ استراحة.</Txt></Card>;
  return (
    <Card style={{ borderColor: theme.primary, borderWidth: 2 }}>
      <Txt size={13} color={theme.sub}>{`مهمتي الآن • ${PRIORITY_LABEL[t.priority]} • ⏱ ${t.minutes} دقائق تقريباً`}</Txt>
      <Txt size={20} weight="800" style={{ marginTop: 2 }}>{`${t.icon} ${t.title}`}</Txt>
      {t.body ? <Txt color={theme.sub} style={{ marginTop: 2 }}>{t.body}</Txt> : null}
      <Txt size={14} style={{ marginTop: 6 }}>{`لماذا الآن؟ ${t.why}`}</Txt>
      <Btn title={t.cta} onPress={() => onDo(t.action)} />
      <Btn title="ليس الآن" kind="outline" onPress={() => onDismiss(t.id)} />
      {plan.others.length ? (
        <Row style={{ flexWrap: 'wrap', marginTop: 4 }}>
          <Txt size={13} color={theme.sub} style={{ marginLeft: 8 }}>بدائل:</Txt>
          {plan.others.map((o) => <Chip key={o.id} label={`${o.icon} ${o.title}`} onPress={() => onDo(o.action)} />)}
        </Row>
      ) : null}
    </Card>
  );
}
