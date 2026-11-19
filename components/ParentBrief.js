// ملخص ولي الأمر في أعلى المتابعة الأسرية: جمل قصيرة، ومشاركة نصاً أو PDF.
import React from 'react';
import { Alert, Share, View } from 'react-native';
import { useApp } from '../context/AppContext';
import { buildFamilyReport, reportHtml, reportText } from '../utils/familyReport';
import { Btn, Card, Row, Txt } from './UI';

export default function ParentBrief({ gradeId, gp, user }) {
  const { theme } = useApp();
  const r = buildFamilyReport(gradeId, gp);
  const share = async () => { try { await Share.share({ message: reportText(r, user.name), title: 'تقرير الأسبوع' }); } catch (e) { Alert.alert('تعذرت المشاركة', 'حاول مرة أخرى.'); } };
  const pdf = async () => {
    try {
      const Print = require('expo-print'); const Sharing = require('expo-sharing');
      const { uri } = await Print.printToFileAsync({ html: reportHtml(r, user.name, user.school) });
      if (await Sharing.isAvailableAsync()) await Sharing.shareAsync(uri, { mimeType: 'application/pdf', dialogTitle: 'تقرير الأسبوع' });
      else Alert.alert('تعذر المشاركة', 'المشاركة غير متاحة على هذا الجهاز.');
    } catch (e) { Alert.alert('تعذر إنشاء الملف', 'حاول مرة أخرى.'); }
  };
  return (
    <Card style={{ borderColor: theme.primary, borderWidth: 2 }}>
      <Txt size={19} weight="800" accessibilityRole="header">ملخص هذا الأسبوع</Txt>
      <View style={{ marginTop: 6 }}>{r.lines.map((l, i) => <Txt key={i} style={{ marginBottom: 4 }}>{`• ${l}`}</Txt>)}</View>
      {r.oral ? (
        <Card style={{ marginTop: 6 }}>
          <Txt weight="700">{`سؤال شفهي مقترح (${r.oral.subject})`}</Txt>
          <Txt style={{ marginTop: 2 }}>{r.oral.question}</Txt>
          <Txt color={theme.primary} style={{ marginTop: 4 }}>{`الجواب: ${r.oral.answer}`}</Txt>
        </Card>
      ) : null}
      <Row style={{ marginHorizontal: -4 }}>
        <View style={{ flex: 1, marginHorizontal: 4 }}><Btn title="مشاركة كنص" kind="outline" onPress={share} /></View>
        <View style={{ flex: 1, marginHorizontal: 4 }}><Btn title="تصدير PDF" kind="outline" onPress={pdf} /></View>
      </Row>
    </Card>
  );
}
