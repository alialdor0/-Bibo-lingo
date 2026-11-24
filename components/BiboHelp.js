import React from 'react';
import { View } from 'react-native';
import { useApp } from '../context/AppContext';
import { helpCostPct, helpIntro, helpPenaltyPct } from '../utils/biboHelp';
import BiboCharacter from './BiboCharacter';
import { Btn, Card, Txt } from './UI';

// لوحة مساعدة بيبو تحت السؤال في وضع التدريب: يطلب الطالب مساعدة فيظهر سطر جديد، وكل مساعدة تخصم 10٪.
// السطور السابقة تبقى ظاهرة، وتُعلَن الجديدة لقارئ الشاشة.
export default function BiboHelp({ steps, n, lines, onAsk }) {
  const { theme } = useApp();
  const left = steps.length - n;
  const last = lines[lines.length - 1];
  return (
    <Card style={{ marginTop: 12 }}>
      <BiboCharacter key={n} state={n ? 'idea' : 'thinking'} silent={!n} size={56} layout="row" message={last || helpIntro(steps)} />
      {lines.length > 1 ? lines.slice(0, -1).map((l, i) => <Txt key={i} size={14} color={theme.sub} style={{ marginTop: 6 }}>{`• ${l}`}</Txt>) : null}
      {n ? (
        <View accessible accessibilityLiveRegion="polite">
          <Txt size={13} weight="700" color={theme.danger} style={{ marginTop: 6 }}>{`خُصم حتى الآن ${helpPenaltyPct(n)}٪ من درجة هذا السؤال.`}</Txt>
        </View>
      ) : null}
      {left > 0
        ? <Btn title={`اسأل بيبو (خصم ${helpCostPct}٪)`} kind="outline" onPress={onAsk} />
        : <Txt size={13} color={theme.sub} style={{ marginTop: 6 }}>استعملت كل مساعدات بيبو لهذا السؤال.</Txt>}
    </Card>
  );
}
