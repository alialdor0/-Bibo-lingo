import React from 'react';
import { ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useApp } from '../context/AppContext';
import { Back, H } from '../components/UI';
import PolicyText from '../components/PolicyText';

export default function Privacy({ onBack }) {
  const { theme } = useApp();
  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: theme.bg }}>
      <ScrollView contentContainerStyle={{ padding: 20, paddingBottom: 40 }}>
        <Back onPress={onBack} label="رجوع" />
        <H size={26}>سياسة الخصوصية وشروط الاستخدام</H>
        <PolicyText />
      </ScrollView>
    </SafeAreaView>
  );
}
