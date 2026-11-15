// خريطة المعرفة: ترى لكل باب ما يمهّد له وما يبنى عليه وما يرتبط به، مع حالتك في كل باب.
import React, { useMemo, useState } from 'react';
import { ScrollView, View } from 'react-native';
import { useApp } from '../context/AppContext';
import { CROSS } from '../data/knowledge';
import { chapterExam } from '../data/books';
import { qIndex } from '../utils/qindex';
import { chapterProgress } from '../utils/stats';
import { Back, Btn, Card, Chip, H, Row, Txt } from '../components/UI';

const stateOf = (p) => (p.mastered ? ['✓', 'متقن'] : p.best !== null && p.best < 60 ? ['⚠', 'يحتاج مراجعة'] : p.done ? ['◐', 'أنجزته'] : ['○', 'لم تبدأ']);

export default function Knowledge({ onBack, onOpenChapter, onStart }) {
  const { theme, gradeId, progress } = useApp();
  const idx = qIndex(gradeId); const cp = chapterProgress(gradeId, progress[gradeId] || {});
  const [subject, setSubject] = useState(idx.subjects[0] || '');
  const [sel, setSel] = useState(null);
  const byKey = useMemo(() => { const m = {}; idx.chapters.forEach((c) => { m[c.key] = c; }); return m; }, [gradeId]);

  // كل الروابط: تسلسل الأبواب داخل الكتاب + الروابط بين المواد.
  const edges = useMemo(() => {
    const out = [];
    const books = {}; idx.chapters.forEach((c) => { (books[c.book.id] = books[c.book.id] || []).push(c); });
    Object.keys(books).forEach((b) => { for (let i = 1; i < books[b].length; i++) out.push({ from: books[b][i - 1].key, to: books[b][i].key, t: 'pre', why: 'يتبعه مباشرة في الكتاب.' }); });
    CROSS.forEach((e) => { if (byKey[e.from] && byKey[e.to]) out.push(e); });
    return out;
  }, [gradeId]);

  const chapters = idx.chapters.filter((c) => c.subject === subject);
  const node = sel && byKey[sel];
  const before = node ? edges.filter((e) => e.to === sel && e.t === 'pre') : [];
  const after = node ? edges.filter((e) => e.from === sel && e.t === 'pre') : [];
  const related = node ? edges.filter((e) => e.t === 'rel' && (e.from === sel || e.to === sel)) : [];
  const weakBefore = before.filter((e) => { const p = cp[e.from]; return p && p.best !== null && p.best < 60; });

  const Link = ({ k, why }) => {
    const c = byKey[k]; const [mark, st] = stateOf(cp[k]);
    return (
      <Card style={{ marginTop: 6 }}>
        <Txt weight="700">{`${mark} ${c.ch.title}`}</Txt>
        <Txt color={theme.sub}>{`${c.subject}، ${st}`}</Txt>
        {why ? <Txt color={theme.sub} size={14}>{why}</Txt> : null}
        <Row><Chip label="اعرض في الخريطة" onPress={() => { setSubject(c.subject); setSel(k); }} /></Row>
      </Card>
    );
  };

  return (
    <ScrollView contentContainerStyle={{ padding: 20 }}>
      <Back onPress={sel ? () => setSel(null) : onBack} label={sel ? 'رجوع إلى الأبواب' : 'رجوع إلى الرئيسية'} />
      <Txt size={26} weight="800" accessibilityRole="header">خريطة المعرفة</Txt>
      {!node ? (
        <View>
          <Txt color={theme.sub} style={{ marginBottom: 8 }}>اختر مادة، ثم باباً لترى ما يمهّد له وما يبنى عليه وما يرتبط به في مواد أخرى. الرموز: ✓ متقن، ◐ أنجزته، ⚠ يحتاج مراجعة، ○ لم تبدأ.</Txt>
          <Row style={{ flexWrap: 'wrap' }}>{idx.subjects.map((s) => <Chip key={s} label={s} active={subject === s} onPress={() => setSubject(s)} />)}</Row>
          <H>{`أبواب ${subject}`}</H>
          {chapters.map((c) => {
            const [mark, st] = stateOf(cp[c.key]);
            const n = edges.filter((e) => e.from === c.key || e.to === c.key).length;
            return <Card key={c.key}><Txt weight="700" size={17}>{`${mark} ${c.ch.title}`}</Txt><Txt color={theme.sub}>{`${st}، ${n} روابط`}</Txt><Row><Chip label="افتح في الخريطة" onPress={() => setSel(c.key)} /></Row></Card>;
          })}
        </View>
      ) : (
        <View>
          <Card style={{ borderColor: theme.primary, borderWidth: 2 }}>
            <Txt size={20} weight="800">{`${stateOf(cp[sel])[0]} ${node.ch.title}`}</Txt>
            <Txt color={theme.sub}>{`${node.subject}، ${stateOf(cp[sel])[1]}`}</Txt>
            <Btn title="افتح الملخص" onPress={() => onOpenChapter(node.book.id, node.ch.id)} />
            {chapterExam(gradeId, node.book, node.ch).questions.length ? <Btn title="اختبر نفسك في هذا الباب" kind="outline" onPress={() => onStart(chapterExam(gradeId, node.book, node.ch))} /> : null}
          </Card>
          {weakBefore.length ? <Card style={{ borderColor: theme.accent }}><Txt weight="700">نصيحة: قبل هذا الباب راجع {weakBefore.map((e) => byKey[e.from].ch.title).join('، ')}، فنتيجتك فيه تحتاج إلى تقوية.</Txt></Card> : null}
          <H>قبله (يمهّد له)</H>
          {before.length ? before.map((e) => <Link key={e.from} k={e.from} why={e.why} />) : <Card><Txt color={theme.sub}>لا يسبقه باب محدد.</Txt></Card>}
          <H>بعده (يبنى عليه)</H>
          {after.length ? after.map((e) => <Link key={e.to} k={e.to} why={e.why} />) : <Card><Txt color={theme.sub}>لا يليه باب محدد.</Txt></Card>}
          {related.length ? <View><H>مرتبط به</H>{related.map((e) => <Link key={e.from === sel ? e.to : e.from} k={e.from === sel ? e.to : e.from} why={e.why} />)}</View> : null}
        </View>
      )}
    </ScrollView>
  );
}
