// لوحة التقدم التفصيلية في ملفي: مستوى كل مادة، الدروس، المراجعات، التحسن، والوقت الإجمالي.
import React from 'react';
import { View } from 'react-native';
import { useApp } from '../context/AppContext';
import { fmtDuration } from '../utils/activity';
import { Bar, Card, H, Row, Txt } from './UI';

export default function ProgressDashboard({ o }) {
  const { theme } = useApp();
  const withAvg = o.subs.filter((s) => s.avg !== null);
  const best = [...withAvg].sort((a, b) => b.avg - a.avg).slice(0, 2).filter((s) => s.avg >= 60);
  const need = o.subs.filter((s) => (s.avg !== null && s.avg < 60) || s.openErrors >= 3).sort((a, b) => (a.avg === null ? 100 : a.avg) - (b.avg === null ? 100 : b.avg)).slice(0, 3);
  const totalLessons = o.subs.reduce((s, x) => s + x.doneChapters, 0); const totalChapters = o.subs.reduce((s, x) => s + x.chapters, 0);
  const gains = o.subs.map((s) => s.improvement).filter((x) => x !== null);
  const gain = gains.length ? Math.round(gains.reduce((a, b) => a + b, 0) / gains.length) : null;
  return (
    <View>
      <H>لوحة تقدمي</H>
      <Card>
        <Row style={{ justifyContent: 'space-around' }}>
          {[[fmtDuration(o.secs), 'الوقت الإجمالي'], [`${totalLessons}/${totalChapters}`, 'الدروس المنجزة'], [String(o.reviews), 'مرات المراجعة'], [gain === null ? '—' : `${gain > 0 ? '+' : ''}${gain}`, 'معدل التحسن']].map(([v, l]) => (
            <Txt key={l} style={{ textAlign: 'center' }} weight="700" size={14}>{`${v}\n${l}`}</Txt>
          ))}
        </Row>
      </Card>
      {best.length ? <Card><Txt weight="800" color={theme.primary}>أفضل موادك</Txt><Txt>{best.map((s) => `${s.name} (${s.avg})`).join('، ')}</Txt></Card> : null}
      {need.length ? <Card><Txt weight="800" color={theme.danger}>مواد تحتاج إلى اهتمام</Txt><Txt>{need.map((s) => `${s.name}${s.avg !== null ? ` (${s.avg})` : ''}${s.openErrors ? `، ${s.openErrors} أخطاء مفتوحة` : ''}`).join('\n')}</Txt></Card> : null}
      {o.subs.map((s) => (
        <Card key={s.name}>
          <Txt weight="800" size={17}>{s.name}</Txt>
          <Txt color={theme.sub}>{`التقدم: ${s.doneChapters} من ${s.chapters} أبواب`}</Txt>
          <Bar percent={s.coverage} label={`مستوى التقدم في ${s.name}`} />
          <Txt color={theme.sub}>{`المعدل: ${s.avg === null ? 'لا اختبارات بعد' : `${s.avg} من 100`}، المراجعات: ${s.reviews}، التحسن: ${s.improvement === null ? '—' : `${s.improvement > 0 ? '+' : ''}${s.improvement}`}، الوقت: ${fmtDuration(s.secs)}`}</Txt>
        </Card>
      ))}
    </View>
  );
}
