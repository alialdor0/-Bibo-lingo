import React from 'react';
import { View } from 'react-native';
import { useApp } from '../context/AppContext';
import { POLICY_SECTIONS, POLICY_UPDATED } from '../data/policyText';
import { Card, H, Txt } from './UI';

// سياسة الخصوصية وشروط الاستخدام: العناوين تُعلن لقارئ الشاشة كعناوين.
export default function PolicyText() {
  const { theme } = useApp();
  return (
    <View>
      <Txt size={14} color={theme.sub} style={{ marginBottom: 8 }}>{`آخر تحديث: ${POLICY_UPDATED}`}</Txt>
      {POLICY_SECTIONS.map((s) => (
        <Card key={s.h}>
          <H size={18} style={{ marginTop: 0 }}>{s.h}</H>
          {s.p.map((t, i) => <Txt key={i} style={{ marginBottom: 6 }}>{t}</Txt>)}
        </Card>
      ))}
    </View>
  );
}
