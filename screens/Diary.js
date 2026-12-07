// يوميات التعلم: تدوينة قصيرة لكل يوم، تُحفظ في المفكرة.
import React, { useState } from 'react';
import EmptyState from '../components/EmptyState';
import { ScrollView } from 'react-native';
import { useApp } from '../context/AppContext';
import { ymd } from '../utils/dates';
import { mergeNotes } from '../utils/notes';
import { success } from '../utils/feedback';
import { Back, Btn, Card, Field, H, Txt } from '../components/UI';

const PROMPT = 'ما الذي تعلمته اليوم؟ وما الذي وجدته صعباً؟ وماذا ستفعل غداً؟';
export default function Diary({ onBack }) {
  const { theme, gradeId, progress, updateProgress } = useApp();
  const notes = (progress[gradeId] && progress[gradeId].notes) || [];
  const today = ymd(new Date()); const key = `diary:${today}`;
  const entries = notes.filter((n) => n.kind === 'diary').sort((a, b) => b.key.localeCompare(a.key));
  const cur = entries.find((n) => n.key === key);
  const [text, setText] = useState(cur ? cur.body : '');
  const [saved, setSaved] = useState(!!cur);
  const save = () => {
    const body = text.trim(); if (!body) return;
    if (cur) updateProgress(gradeId, { notes: notes.map((n) => (n.key === key ? { ...n, body } : n)) });
    else updateProgress(gradeId, { notes: mergeNotes(notes, [{ kind: 'diary', key, title: `يومياتي ${today}`, body }]) });
    setSaved(true); success();
  };
  return (
    <ScrollView contentContainerStyle={{ padding: 20 }} keyboardShouldPersistTaps="handled">
      <Back onPress={onBack} label="رجوع إلى مفكرتي" />
      <Txt size={26} weight="800" accessibilityRole="header">يوميات التعلم</Txt>
      <Txt color={theme.sub} style={{ marginBottom: 8 }}>{PROMPT}</Txt>
      <Field label={`يوميات اليوم ${today}`} value={text} onChangeText={(v) => { setText(v); setSaved(false); }} multiline />
      <Btn title={saved ? '✓ محفوظة' : 'احفظ يومياتي'} disabled={!text.trim() || saved} onPress={save} />
      {saved ? <Txt color={theme.primary} weight="700">أنت لا تحفظ فقط، بل تبني فهمك بنفسك.</Txt> : null}
      <H>أيام سابقة</H>
      {entries.filter((n) => n.key !== key).length === 0 ? <EmptyState state="idea" message="لا توجد يوميات سابقة. اكتب أول يومية لك اليوم!" /> : entries.filter((n) => n.key !== key).map((n) => (
        <Card key={n.id}><Txt weight="700">{n.key.replace('diary:', '')}</Txt><Txt style={{ marginTop: 4 }}>{n.body}</Txt></Card>
      ))}
    </ScrollView>
  );
}
