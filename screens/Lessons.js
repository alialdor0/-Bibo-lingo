import React from 'react';
import { Pressable, ScrollView, View } from 'react-native';
import { useApp } from '../context/AppContext';
import { lessonChapters, lessonDone, nextLesson } from '../utils/lessons';
import { callName, callTag } from '../utils/addressee';
import BiboCharacter from '../components/BiboCharacter';
import { Back, Btn, Card, Txt } from '../components/UI';

// قائمة الأبواب التي لها دروس «خطوة بخطوة»، مجمّعة بحسب المادة، مع ما تعلّمه الطالب وما بقي.
export default function Lessons({ onBack, onOpenLesson }) {
  const { theme, gradeId, progress, user, settings } = useApp();
  const tag = callTag(callName(user, settings));
  const gp = progress[gradeId] || {};
  const list = lessonChapters(gradeId);
  const done = list.filter((l) => lessonDone(gp, l.key)).length;
  const next = nextLesson(gradeId, gp);
  const subjects = [...new Set(list.map((l) => l.subject))];
  return (
    <ScrollView contentContainerStyle={{ padding: 20 }}>
      <Back onPress={onBack} label="رجوع" />
      <Txt size={26} weight="800" accessibilityRole="header">تعلّم خطوة بخطوة</Txt>
      <BiboCharacter state="idea" silent size={60} layout="row" style={{ marginVertical: 10 }}
        message={list.length ? `أهلاً${tag}! أشرح لك كل باب بخطوات صغيرة، ثم تتمرن معي خطوة خطوة. اختر باباً لنبدأ.` : 'لا توجد دروس بالخطوات لهذا الصف بعد. سنضيفها قريباً.'} />
      {list.length ? <Txt color={theme.sub} style={{ marginBottom: 8 }}>{`تعلّمت ${done} من ${list.length} أبواب`}</Txt> : null}
      {next ? <Btn title={`ابدأ: ${next.title}`} onPress={() => onOpenLesson(next)} /> : null}
      {subjects.map((s) => (
        <View key={s}>
          <Txt size={19} weight="800" accessibilityRole="header" style={{ marginTop: 14, marginBottom: 6 }}>{s}</Txt>
          {list.filter((l) => l.subject === s).map((l) => {
            const d = lessonDone(gp, l.key);
            return (
              <Pressable key={l.key} accessibilityRole="button" accessibilityLabel={`${l.title}، ${l.topics} دروس، ${d ? 'تعلمته' : 'لم تتعلمه بعد'}`} onPress={() => onOpenLesson(l)}>
                <Card style={{ borderColor: d ? theme.primary : theme.border, borderWidth: d ? 2 : 1 }}>
                  <Txt weight="700">{`${d ? '✓' : '○'} ${l.title}`}</Txt>
                  <Txt size={13} color={theme.sub}>{`${l.topics} دروس • ${d ? 'تعلمته، ويمكنك المراجعة' : 'لم تتعلمه بعد'}`}</Txt>
                </Card>
              </Pressable>
            );
          })}
        </View>
      ))}
    </ScrollView>
  );
}
