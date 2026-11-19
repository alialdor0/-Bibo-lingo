// مشاركة تقدمي: يختار الطالب ما يُشارَك، وكلمة مرور، فتُنشأ حزمة مشفرة للقراءة فقط.
import React, { useState } from 'react';
import { Alert, ScrollView, Share } from 'react-native';
import { useApp } from '../context/AppContext';
import { qIndex } from '../utils/qindex';
import { SCOPES, SECURITY_NOTE, MIN_PASSWORD, buildPackage, encryptPackage } from '../utils/sharePackage';
import { countsInAverage } from '../utils/examPolicy';
import { Back, Btn, Card, Chip, Field, Row, Section, Txt } from '../components/UI';

export default function ShareProgress({ onBack }) {
  const { theme, user, gradeId, progress } = useApp();
  const gp = progress[gradeId] || {};
  const subjects = qIndex(gradeId).subjects;
  const exams = [...(gp.results || [])].filter(countsInAverage).reverse().filter((r, i, a) => a.findIndex((x) => x.examId === r.examId) === i).slice(0, 8);
  const [scope, setScope] = useState('week'); const [subject, setSubject] = useState(subjects[0] || ''); const [examId, setExamId] = useState(exams[0] ? exams[0].examId : null);
  const [pw, setPw] = useState(''); const [pw2, setPw2] = useState(''); const [busy, setBusy] = useState(false);
  let pkg = null; let err = null;
  try { pkg = buildPackage({ scope, gradeId, gp, user, subject, examId }); } catch (e) { err = e.message; }
  const ok = pkg && pw.length >= MIN_PASSWORD && pw === pw2;

  const send = () => {
    setBusy(true);
    setTimeout(async () => {
      try { await Share.share({ message: encryptPackage(pkg, pw), title: 'حزمة تقدم' }); } catch (e) { Alert.alert('تعذرت المشاركة', 'حاول مرة أخرى.'); }
      setBusy(false);
    }, 60);
  };
  return (
    <ScrollView contentContainerStyle={{ padding: 20 }} keyboardShouldPersistTaps="handled">
      <Back onPress={onBack} label="رجوع" />
      <Txt size={26} weight="800" accessibilityRole="header">مشاركة تقدمي</Txt>
      <Card style={{ borderColor: theme.danger }}><Txt size={13} color={theme.danger}>{SECURITY_NOTE}</Txt></Card>
      <Section icon="📦" title="ماذا تشارك؟">
        <Row style={{ flexWrap: 'wrap' }}>{SCOPES.map(([k, l]) => <Chip key={k} label={l} active={scope === k} onPress={() => setScope(k)} />)}</Row>
        {scope === 'subject' ? <Row style={{ flexWrap: 'wrap' }}>{subjects.map((s) => <Chip key={s} label={s} active={subject === s} onPress={() => setSubject(s)} />)}</Row> : null}
        {scope === 'exam' ? (exams.length ? <Row style={{ flexWrap: 'wrap' }}>{exams.map((r) => <Chip key={r.examId} label={`${r.title} (${r.percent})`} active={examId === r.examId} onPress={() => setExamId(r.examId)} />)}</Row> : <Txt color={theme.sub}>لا نتائج رسمية بعد.</Txt>) : null}
      </Section>
      <Section icon="👁️" title="ما سيراه المستلم (قراءة فقط)">
        {err ? <Card><Txt color={theme.danger}>{err}</Txt></Card> : pkg ? (
          <Card><Txt weight="700">{pkg.title}</Txt>{pkg.lines.slice(0, 8).map((l, i) => <Txt key={i} size={14} color={theme.sub}>{`• ${l}`}</Txt>)}<Txt size={13} color={theme.sub} style={{ marginTop: 6 }}>لا تتضمن الحزمة أسئلة ولا إجابات ولا ملاحظاتك.</Txt></Card>
        ) : null}
      </Section>
      <Section icon="🔑" title="كلمة المرور">
        <Field label={`كلمة المرور (${MIN_PASSWORD} أحرف فأكثر)`} value={pw} onChangeText={setPw} secureTextEntry />
        <Field label="أعد كتابتها" value={pw2} onChangeText={setPw2} secureTextEntry />
        {pw2 && pw !== pw2 ? <Txt color={theme.danger}>الكلمتان غير متطابقتين.</Txt> : null}
        <Txt size={13} color={theme.sub}>أخبر المستلم بكلمة المرور بطريقة منفصلة. لا يمكن استعادتها إن نُسيت.</Txt>
      </Section>
      <Btn title={busy ? 'جارٍ التشفير...' : 'تشفير ومشاركة'} disabled={!ok || busy} onPress={send} />
    </ScrollView>
  );
}
