import React from 'react';
import { View } from 'react-native';
import { useApp } from '../context/AppContext';
import BiboIcon from './BiboIcon';
import { Txt } from './UI';

// رسالة قصيرة من بيبو بجانب أيقونته. تُقرأ كنص واحد: «بيبو: الرسالة».
export default function BiboMsg({ text, color }) {
  const { theme } = useApp();
  const c = color || theme.primary;
  return (
    <View accessible accessibilityLabel={`بيبو: ${text}`}
      style={{ flexDirection: 'row', borderWidth: 1, borderColor: `${c}44`, borderRadius: 12, padding: 12, marginTop: 12, gap: 10, backgroundColor: theme.card }}>
      <View accessibilityElementsHidden importantForAccessibility="no-hide-descendants"
        style={{ width: 40, height: 40, borderRadius: 20, borderWidth: 1, borderColor: `${c}66`, alignItems: 'center', justifyContent: 'center' }}>
        <BiboIcon size={30} />
      </View>
      <View style={{ flex: 1 }}>
        <Txt size={12} weight="700" color={c}>بيبو</Txt>
        <Txt size={14}>{text}</Txt>
      </View>
    </View>
  );
}
