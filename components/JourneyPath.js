// طريق الإنجاز: محطات تمثل الأبواب، تضيء المكتملة منها، ويظهر ما تبقى للوصول إلى المحطة التالية. نصوصه كاملة لقارئ الشاشة.
import React from 'react';
import { Pressable, View } from 'react-native';
import { useApp } from '../context/AppContext';
import { Row, Txt } from './UI';

export default function JourneyPath({ stations, onPress }) {
  const { theme } = useApp();
  const total = stations.length; const doneN = stations.filter((s) => s.done).length;
  const cur = stations.find((s) => !s.done);
  return (
    <View>
      <Txt weight="700" style={{ marginBottom: 6 }}>{doneN === total && total ? 'وصلت إلى آخر محطة. أحسنت.' : `أضأت ${doneN} من ${total} محطات${cur ? `، والمحطة التالية: ${cur.title}` : ''}`}</Txt>
      {stations.map((s, i) => {
        const state = s.done ? 'مكتملة' : s === cur ? 'الحالية' : 'قادمة';
        const lit = s.done; const isCur = s === cur;
        return (
          <Pressable key={s.key} accessibilityRole="button" accessibilityLabel={`المحطة ${i + 1} من ${total}: ${s.title}، ${state}`} onPress={() => onPress(s)} style={{ minHeight: 56 }}>
            <Row>
              <View style={{ alignItems: 'center', width: 44, marginLeft: 10 }}>
                <View style={{ width: 36, height: 36, borderRadius: 18, alignItems: 'center', justifyContent: 'center', backgroundColor: lit ? theme.primary : theme.card, borderWidth: isCur ? 4 : 2, borderColor: isCur ? theme.accent : lit ? theme.primary : theme.border }}>
                  <Txt weight="800" size={14} color={lit ? theme.onPrimary : theme.text} style={{ textAlign: 'center' }}>{lit ? '✓' : String(i + 1)}</Txt>
                </View>
                {i < total - 1 ? <View style={{ width: 3, flex: 1, minHeight: 20, backgroundColor: lit ? theme.primary : theme.border }} /> : null}
              </View>
              <View style={{ flex: 1, paddingBottom: 12 }}>
                <Txt weight={isCur ? '800' : '600'} size={16}>{s.title}</Txt>
                <Txt size={13} color={theme.sub}>{state}{s.best !== null && s.best !== undefined ? `، أفضل نتيجة ${s.best}` : ''}</Txt>
              </View>
            </Row>
          </Pressable>
        );
      })}
    </View>
  );
}
