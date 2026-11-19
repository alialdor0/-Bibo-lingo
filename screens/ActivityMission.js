// مختبر البيت: أنشطة عملية قصيرة بأدوات منزلية، بخطوات وملاحظات وتقييم ذاتي، وتُحفظ في المفكرة.
import React, { useState } from 'react';
import { ScrollView, View } from 'react-native';
import { useApp } from '../context/AppContext';
import { MISSIONS } from '../data/fieldActivities';
import { styleOf } from '../data/subjectStyle';
import { missionNoteBody, missionProblems, missionsFor, RATING, scoreRubric } from '../utils/missions';
import { mergeNotes } from '../utils/notes';
import { success } from '../utils/feedback';
import Draw from './Draw';
import { Back, Btn, Card, Chip, Empty, Field, Row, Section, Txt } from '../components/UI';

export default function ActivityMission({ onBack }) {
  const { theme, gradeId, progress, patchGrade, logActivity, recordEvents } = useApp();
  const gp = progress[gradeId] || {}; const done = gp.missions || {};
  const [subject, setSubject] = useState(null);
  const [sel, setSel] = useState(null);
  const [state, setState] = useState({ steps: [], obs: {}, rubric: {} });
  const [drawing, setDrawing] = useState(false);
  const [saved, setSaved] = useState(false);
  const subjects = [...new Set(MISSIONS.map((m) => m.subject))];
  const list = missionsFor(subject);
  const m = sel ? MISSIONS.find((x) => x.id === sel) : null;

  if (drawing) return <Draw onBack={() => setDrawing(false)} />;

  if (!m) {
    return (
      <ScrollView contentContainerStyle={{ padding: 20 }}>
        <Back onPress={onBack} label="رجوع إلى الرئيسية" />
        <Txt size={26} weight="800" accessibilityRole="header">مختبر البيت</Txt>
        <Txt color={theme.sub} style={{ marginBottom: 8 }}>أنشطة عملية قصيرة بأدوات بسيطة من بيتك. لا نار ولا مواد كيميائية، ولا تصوير أشخاص ولا مشاركة مواقع. أنجزت {Object.keys(done).length} من {MISSIONS.length}.</Txt>
        <Row style={{ flexWrap: 'wrap' }}>
          <Chip label="كل المواد" active={!subject} onPress={() => setSubject(null)} />
          {subjects.map((s) => <Chip key={s} label={s} active={subject === s} onPress={() => setSubject(s)} />)}
        </Row>
        {list.length === 0 ? <Empty icon="🔬" text="لا أنشطة لهذه المادة بعد" /> : list.map((x) => (
          <Card key={x.id} style={{ borderColor: styleOf(x.subject).color, borderWidth: 2 }}>
            <Txt size={13} color={theme.sub}>{`${styleOf(x.subject).icon} ${x.subject}`}</Txt>
            <Txt size={18} weight="800">{`${x.icon} ${x.title}`}</Txt>
            <Txt color={theme.sub}>{`⏱ حوالي ${x.minutes} دقيقة${done[x.id] ? `، أنجزته (${done[x.id].percent}٪)` : ''}`}</Txt>
            <Btn title={done[x.id] ? 'افتح النشاط مرة أخرى' : 'ابدأ النشاط'} kind={done[x.id] ? 'outline' : 'primary'} onPress={() => { setSel(x.id); setState({ steps: [], obs: {}, rubric: {} }); setSaved(false); }} />
          </Card>
        ))}
      </ScrollView>
    );
  }

  const problems = missionProblems(m, state);
  const sc = scoreRubric(m, state.rubric);
  const save = () => {
    patchGrade(gradeId, (g) => ({
      missions: { ...(g.missions || {}), [m.id]: { at: new Date().toISOString(), percent: sc.percent } },
      notes: mergeNotes((g.notes || []).filter((n) => n.key !== `mission:${m.id}`), [{ kind: 'note', key: `mission:${m.id}`, title: `نشاط: ${m.title}`, body: missionNoteBody(m, state), subject: m.subject, link: (() => { const [b, c] = m.chapterKey.split(':'); return { bookId: b, chapterId: c, label: m.title }; })() }]),
    }));
    logActivity(gradeId, { secs: m.minutes * 60 }, m.subject);
    recordEvents(gradeId, [{ type: 'mission_completed', s: m.subject, c: m.chapterKey, n: sc.percent }]);
    setSaved(true); success();
  };

  return (
    <ScrollView contentContainerStyle={{ padding: 20 }} keyboardShouldPersistTaps="handled">
      <Back onPress={() => setSel(null)} label="رجوع إلى الأنشطة" />
      <Txt size={24} weight="800" accessibilityRole="header">{`${m.icon} ${m.title}`}</Txt>
      <Txt color={theme.sub}>{`${m.subject} • ⏱ حوالي ${m.minutes} دقيقة`}</Txt>
      <Card style={{ borderColor: theme.danger, borderWidth: 2 }}><Txt weight="800" color={theme.danger}>تنبيه السلامة</Txt><Txt>{m.safety}</Txt></Card>
      <Card><Txt weight="700">الهدف</Txt><Txt>{m.goal}</Txt></Card>
      <Section icon="🧰" title="ما تحتاجه">{m.materials.map((x, i) => <Txt key={i}>{`• ${x}`}</Txt>)}</Section>
      <Section icon="🪜" title={`الخطوات (${state.steps.filter(Boolean).length} من ${m.steps.length})`}>
        {m.steps.map((s, i) => (
          <Chip key={i} label={`${state.steps[i] ? '✓' : '○'} ${i + 1}. ${s}`} active={!!state.steps[i]} onPress={() => { const n = [...state.steps]; n[i] = !n[i]; setState({ ...state, steps: n }); }} />
        ))}
      </Section>
      <Section icon="📝" title="ملاحظاتي">
        {m.observe.map((o) => <Field key={o.id} label={o.prompt} value={state.obs[o.id] || ''} multiline onChangeText={(v) => setState({ ...state, obs: { ...state.obs, [o.id]: v } })} />)}
        <Btn title="ارسم ما لاحظته (يُحفظ في مفكرتي)" kind="outline" onPress={() => setDrawing(true)} />
      </Section>
      <Section icon="✅" title="قيّم نفسك بصدق">
        {m.rubric.map((r) => (
          <View key={r.id}>
            <Txt weight="700">{r.label}</Txt>
            <Row style={{ flexWrap: 'wrap' }}>{RATING.map(([v, l]) => <Chip key={v} label={l} active={state.rubric[r.id] === v} onPress={() => setState({ ...state, rubric: { ...state.rubric, [r.id]: v } })} />)}</Row>
          </View>
        ))}
      </Section>
      {problems.length ? <Card><Txt weight="700">لإنهاء النشاط:</Txt>{problems.slice(0, 4).map((p, i) => <Txt key={i} size={14} color={theme.sub}>{`• ${p}`}</Txt>)}</Card> : <Card><Txt weight="700" color={theme.primary}>{`تقييمك ${sc.percent}٪. ${sc.feedback}`}</Txt></Card>}
      <Btn title={saved ? '✓ حُفظ النشاط في مفكرتي' : 'احفظ النشاط'} disabled={problems.length > 0 || saved} onPress={save} />
    </ScrollView>
  );
}
