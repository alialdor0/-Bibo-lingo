import React from 'react';
import { Pressable, Share, Text, View } from 'react-native';
import appJson from '../app.json';
import { errorReport } from '../utils/crashGuard';

// شاشة الخطأ: ألوان ثابتة بلا سياق التطبيق لأنها قد تظهر قبل تحميله. تعرض سبب الخطأ ليشاركه الطالب مع المطوّر.
export default function CrashScreen({ info, onRetry }) {
  const version = (appJson && appJson.expo && appJson.expo.version) || '';
  const share = () => Share.share({ message: errorReport(info, version) }).catch(() => {});
  return (
    <View style={{ flex: 1, justifyContent: 'center', padding: 24, backgroundColor: '#F6F7F2' }}>
      <Text accessibilityRole="header" style={{ fontSize: 24, fontWeight: '800', textAlign: 'right', writingDirection: 'rtl', color: '#1B2A24' }}>حدث خطأ غير متوقع</Text>
      <Text style={{ fontSize: 16, textAlign: 'right', writingDirection: 'rtl', color: '#5B6B63', marginVertical: 12 }}>بياناتك محفوظة. اضغط إعادة المحاولة، وإن تكرر الخطأ فأرسل تفاصيله إلى المطوّر ليُصلحه.</Text>
      {info && info.message ? <Text selectable style={{ fontSize: 13, textAlign: 'left', writingDirection: 'ltr', color: '#8B0000', marginBottom: 14 }}>{info.message}</Text> : null}
      <Pressable accessibilityRole="button" accessibilityLabel="إعادة المحاولة" onPress={onRetry}
        style={{ backgroundColor: '#1F5C4A', borderRadius: 12, paddingVertical: 14, alignItems: 'center', minHeight: 48 }}>
        <Text style={{ color: '#FFFFFF', fontSize: 16, fontWeight: '700' }}>إعادة المحاولة</Text>
      </Pressable>
      <Pressable accessibilityRole="button" accessibilityLabel="مشاركة تفاصيل الخطأ" onPress={share}
        style={{ borderWidth: 1.5, borderColor: '#1F5C4A', borderRadius: 12, paddingVertical: 14, alignItems: 'center', marginTop: 10, minHeight: 48 }}>
        <Text style={{ color: '#1F5C4A', fontSize: 16, fontWeight: '700' }}>مشاركة تفاصيل الخطأ</Text>
      </Pressable>
    </View>
  );
}
