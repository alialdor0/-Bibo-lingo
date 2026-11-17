// مركز مراجعة الأخطاء: كل سؤال أخطأ فيه الطالب، بتصفية حسب المادة والباب والتاريخ، وإعادة المحاولة وتحديد الإتقان.
import React, { useMemo, useState } from 'react';
import { ScrollView, View } from 'react-native';
import { useApp } from '../context/AppContext';
import { qIndex } from '../utils/qindex';
import { correctText, qTitle } from '../utils/exam';
import { errorStats, setMastered } from '../utils/errors';
import { examFromIds, similarIds } from '../utils/build';
import { addDays } from '../utils/dates';
import { ActionGrid, Back, Bar, Btn, Card, Chip, Collapsible, Empty, H, Row, Txt } from '../components/UI';

const RANGES = [['all', 'كل الأوقات'], ['today', 'اليوم'], ['week', 'آخر 7 أيام'], ['month', 'آخر 30 يوماً']];
const STATUS = [['open', 'لم أتقنها'], ['done', 'أتقنتها'], ['all', 'الكل']];
const dmy = (iso) => { const d = new Date(iso); return `${d.getDate()}/${d.getMonth() + 1}`; };

export default function Errors({ onBack, onStart, onOpenChapter }) {
  const { theme, gradeId, progress, patchGrade } = useApp();
  const errors = (progress[gradeId] && progress[gradeId].errors) || {};
  const [subject, setSubject] = useState('all');
  const [chapter, setChapter] = useState('all');
  const [range, setRange] = useState('all');
  const [status, setStatus] = useState('open');
  const [shown, setShown] = useState({});
  const [openF, setOpenF] = useState(false);
  const idx = qIndex(gradeId);
  const stats = errorStats(errors);

  const all = useMemo(() => Object.keys(errors).map((id) => ({ id, e: errors[id], h: idx.byId[id] })).filter((r) => r.h), [errors, gradeId]);
  const subjects = [...new Set(all.map((r) => r.h.subject))];
  const chapters = all.filter((r) => subject === 'all' || r.h.subject === subject).reduce((m, r) => {
    if (r.h.ch) m[`${r.h.book.id}:${r.h.ch.id}`] = r.h.ch.title; return m;
  }, {});
  const since = range === 'today' ? addDays(new Date(), 0) : range === 'week' ? addDays(new Date(), -7) : range === 'month' ? addDays(new Date(), -30) : null;
  if (since) since.setHours(0, 0, 0, 0);
  const rows = all.filter((r) => (subject === 'all' || r.h.subject === subject)
    && (chapter === 'all' || (r.h.ch && `${r.h.book.id}:${r.h.ch.id}` === chapter))
    && (!since || new Date(r.e.last) >= since)
    && (status === 'all' || (status === 'open' ? !r.e.m : r.e.m)))
    .sort((a, b) => String(b.e.last).localeCompare(String(a.e.last)));
  const openRows = rows.filter((r) => !r.e.m);

  const toggle = (id, value) => patchGrade(gradeId, (gp) => { const r = setMastered(gp.errors, id, value); return { errors: r.errors, $gems: r.gems }; });
  const retry = () => onStart(examFromIds(gradeId, openRows.slice(0, 15).map((r) => r.id), 'إعادة حل أخطائي'));
  const similar = () => {
    const ids = similarIds(gradeId, openRows.map((r) => r.id), 8);
    if (ids.length) onStart(examFromIds(gradeId, ids, 'أسئلة مشابهة لأخطائي'));
  };
  const similarCount = openRows.length ? similarIds(gradeId, openRows.map((r) => r.id), 8).length : 0;

  return (
    <ScrollView contentContainerStyle={{ padding: 20 }}>
      <Back onPress={onBack} label="رجوع إلى الرئيسية" />
      <Txt size={26} weight="800" accessibilityRole="header" style={{ marginBottom: 8 }}>مركز مراجعة الأخطاء</Txt>
      <Card>
        <Txt weight="700">{`أتقنت ${stats.mastered} من ${stats.total} أخطاء`}</Txt>
        <Bar percent={stats.percent} label="نسبة التحسن" />
        <Txt color={theme.sub}>{stats.total ? `نسبة التحسن ${stats.percent}٪. يُعدّ السؤال متقناً بعد أن تجيب عنه صحيحاً مرتين متتاليتين، أو حين تحدده بنفسك.` : 'لا توجد أخطاء بعد. الأسئلة التي تخطئ فيها في أي اختبار تظهر هنا تلقائياً.'}</Txt>
      </Card>

      {all.length ? (
        <View>
          <ActionGrid items={[
            { icon: '🔁', label: 'أعد حل أخطائي', hint: `${Math.min(15, openRows.length)} سؤالاً`, primary: true, disabled: !openRows.length, onPress: retry },
            { icon: '🧩', label: 'أسئلة مشابهة', hint: `${similarCount} سؤالاً من الأبواب نفسها`, disabled: !similarCount, onPress: similar },
          ]} />
          <Collapsible title="التصفية" icon="🔎" sub={`${subject === 'all' ? 'كل المواد' : subject}، ${(STATUS.find((s) => s[0] === status) || [0, ''])[1]}، ${(RANGES.find((r) => r[0] === range) || [0, ''])[1]}`} open={openF} onToggle={() => setOpenF(!openF)}>
          <H size={17}>المادة</H>
          <Row style={{ flexWrap: 'wrap' }}>
            <Chip label="كل المواد" active={subject === 'all'} onPress={() => { setSubject('all'); setChapter('all'); }} />
            {subjects.map((s) => <Chip key={s} label={s} active={subject === s} onPress={() => { setSubject(s); setChapter('all'); }} />)}
          </Row>
          <H size={17}>الدرس أو الباب</H>
          <Row style={{ flexWrap: 'wrap' }}>
            <Chip label="كل الأبواب" active={chapter === 'all'} onPress={() => setChapter('all')} />
            {Object.keys(chapters).map((k) => <Chip key={k} label={chapters[k]} active={chapter === k} onPress={() => setChapter(k)} />)}
          </Row>
          <H size={17}>التاريخ</H>
          <Row style={{ flexWrap: 'wrap' }}>{RANGES.map(([k, l]) => <Chip key={k} label={l} active={range === k} onPress={() => setRange(k)} />)}</Row>
          <H size={17}>الحالة</H>
          <Row style={{ flexWrap: 'wrap' }}>{STATUS.map(([k, l]) => <Chip key={k} label={l} active={status === k} onPress={() => setStatus(k)} />)}</Row>
          </Collapsible>
        </View>
      ) : null}

      <H>{`${rows.length} سؤالاً`}</H>
      {all.length && !rows.length ? <Empty icon="🔍" text="لا توجد أسئلة بهذه التصفية" /> : null}
      {!all.length ? <Empty icon="🎉" text="لا أخطاء لتراجعها" sub="الأسئلة التي تخطئ فيها في أي اختبار تظهر هنا لتتقنها." /> : null}
      {rows.map(({ id, e, h }) => (
        <Card key={id} style={e.m ? { borderColor: theme.primary } : null}>
          <Txt color={theme.sub} size={13}>{`${h.subject}${h.ch ? `، ${h.ch.title}` : ''}`}</Txt>
          <Txt weight="700" size={18} style={{ marginTop: 2 }}>{qTitle(h.q)}</Txt>
          <Txt color={theme.sub} style={{ marginTop: 4 }}>{`أخطأت ${e.w} ${e.w === 1 ? 'مرة' : e.w === 2 ? 'مرتين' : 'مرات'}، آخر مرة ${dmy(e.last)}${e.m ? '، متقن' : e.r ? `، أجبت صحيحاً ${e.r} من 2` : ''}`}</Txt>
          {shown[id] ? <Card style={{ marginTop: 8 }}><Txt weight="700" color={theme.primary}>الإجابة الصحيحة</Txt><Txt>{correctText(h.q)}</Txt></Card> : null}
          <Row style={{ flexWrap: 'wrap', marginTop: 6 }}>
            <Chip label={shown[id] ? 'إخفاء الإجابة' : 'أظهر الإجابة'} onPress={() => setShown({ ...shown, [id]: !shown[id] })} />
            <Chip label={e.m ? 'أعد فتحه' : 'تم إتقانه'} active={!e.m} onPress={() => toggle(id, !e.m)} />
            {h.ch ? <Chip label="افتح الباب" onPress={() => onOpenChapter(h.book.id, h.ch.id)} /> : null}
          </Row>
        </Card>
      ))}
      <Btn title="رجوع" kind="outline" onPress={onBack} />
    </ScrollView>
  );
}
