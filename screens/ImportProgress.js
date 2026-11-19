// استيراد حزمة تقدم: يعرض ما فيها للاطلاع فقط، ولا يغيّر درجات أحد ولا يدمج شيئاً في تقدمك.
import React, { useEffect, useState } from 'react';
import { Alert, ScrollView } from 'react-native';
import { useApp } from '../context/AppContext';
import { parsePackage } from '../utils/sharePackage';
import { addImport, listImports, removeImport } from '../utils/importedPackages';
import { Back, Btn, Card, Chip, Field, Row, Section, Txt } from '../components/UI';

export default function ImportProgress({ onBack }) {
  const { theme } = useApp();
  const [text, setText] = useState(''); const [pw, setPw] = useState(''); const [needPw, setNeedPw] = useState(false);
  const [preview, setPreview] = useState(null); const [list, setList] = useState([]); const [busy, setBusy] = useState(false); const [view, setView] = useState(null);
  useEffect(() => { listImports().then(setList); }, []);
  const read = () => {
    setBusy(true);
    setTimeout(() => {
      const r = parsePackage(text, pw); setBusy(false);
      if (r.status === 'password') { setNeedPw(true); return Alert.alert('حزمة محمية', 'اكتب كلمة المرور ثم اضغط قراءة.'); }
      if (r.status === 'wrong') return Alert.alert('كلمة المرور خاطئة', 'تأكد منها مع المرسل.');
      if (r.status === 'toolarge') return Alert.alert('حجم كبير', 'النص أكبر من حجم الحزمة المسموح.');
      if (r.status === 'invalid') return Alert.alert('حزمة غير صالحة', 'الحزم غير المشفرة وغير المطابقة لا تُقبل.');
      setPreview(r.pkg);
    }, 60);
  };
  const save = async () => { setList(await addImport(preview)); setPreview(null); setText(''); setPw(''); setNeedPw(false); };
  const Pkg = ({ p }) => <Card><Txt weight="800">{p.title}</Txt><Txt size={13} color={theme.sub}>{`الطالب: ${p.student.name} • ${String(p.created).slice(0, 10)}`}</Txt>{p.lines.map((l, i) => <Txt key={i} size={14} style={{ marginTop: 2 }}>{`• ${l}`}</Txt>)}</Card>;
  return (
    <ScrollView contentContainerStyle={{ padding: 20 }} keyboardShouldPersistTaps="handled">
      <Back onPress={onBack} label="رجوع" />
      <Txt size={26} weight="800" accessibilityRole="header">استيراد حزمة تقدم</Txt>
      <Card><Txt size={13} color={theme.sub}>الحزمة المستوردة للاطلاع فقط. لا تُدمج في تقدمك ولا تغيّر درجات أحد.</Txt></Card>
      <Field label="الصق الحزمة هنا" value={text} onChangeText={(v) => { setText(v); setNeedPw(false); setPreview(null); }} multiline />
      {needPw ? <Field label="كلمة المرور" value={pw} onChangeText={setPw} secureTextEntry /> : null}
      <Btn title={busy ? 'جارٍ القراءة...' : 'قراءة الحزمة'} disabled={!text.trim() || busy} onPress={read} />
      {preview ? <Section icon="👁️" title="معاينة"><Pkg p={preview} /><Btn title="احفظ للاطلاع لاحقاً" onPress={save} /></Section> : null}
      <Section icon="🗂️" title={`حزم محفوظة (${list.length})`}>
        {list.length === 0 ? <Card><Txt color={theme.sub}>لا حزم محفوظة.</Txt></Card> : list.map((x) => (
          <Card key={x.id}>
            <Txt weight="700">{x.pkg.title}</Txt><Txt size={13} color={theme.sub}>{`${x.pkg.student.name} • وصلت ${String(x.receivedAt).slice(0, 10)}`}</Txt>
            <Row style={{ flexWrap: 'wrap' }}>
              <Chip label={view === x.id ? 'إخفاء' : 'اعرض'} onPress={() => setView(view === x.id ? null : x.id)} />
              <Chip label="حذف" onPress={async () => setList(await removeImport(x.id))} />
            </Row>
            {view === x.id ? <Pkg p={x.pkg} /> : null}
          </Card>
        ))}
      </Section>
    </ScrollView>
  );
}
