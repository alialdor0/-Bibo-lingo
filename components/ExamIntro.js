import React from 'react';
import { Pressable, ScrollView } from 'react-native';
import { useApp } from '../context/AppContext';
import { MODE_INFO, modeOf } from '../utils/examModes';
import { callName, callTag } from '../utils/addressee';
import BiboCharacter from './BiboCharacter';
import { Btn, Card, Txt } from './UI';

// شاشة تهيئة قبل أي اختبار: في الموقّت «هل أنت مستعد؟» مع القواعد، وفي التدريب تحدي الجولة ورقمك السابق ومستوى بيبو.
// لا يبدأ المؤقت ولا تُحتسب الدقائق قبل الضغط على «ابدأ».
export default function ExamIntro({ exam, quest, lastBest, level, lessonTarget, onOpenLesson, onStart, onExit }) {
  const { theme, user, settings } = useApp();
  const tag = callTag(callName(user, settings));
  const mode = modeOf(exam);
  const timed = mode === 'timed';
  const n = exam.questions.length;
  const rules = timed ? [...MODE_INFO.timed.points, 'يُسلَّم الاختبار تلقائياً عند انتهاء الوقت.'] : MODE_INFO.training.points;
  return (
    <ScrollView contentContainerStyle={{ padding: 20, paddingBottom: 40 }}>
      <Pressable accessibilityRole="button" accessibilityLabel="رجوع" onPress={onExit} style={{ minHeight: 44, justifyContent: 'center' }}><Txt color={theme.sub}>→ رجوع</Txt></Pressable>
      <BiboCharacter state={timed ? 'attention' : 'idea'} size={84} style={{ marginVertical: 8 }}
        message={timed ? 'خذ نفساً عميقاً. أنت مستعد، وسأصمت أراقبك بفخر.' : 'هيا نتدرب! اسألني متى احتجت، وأنا هنا.'} />
      <Txt size={26} weight="800" accessibilityRole="header">{timed ? `هل أنت مستعد${tag}؟` : `جاهز للتدريب${tag}؟`}</Txt>
      <Txt color={theme.sub} style={{ marginBottom: 10 }}>{exam.title}</Txt>
      <Card>
        <Txt size={18} weight="800">{`${n} سؤالاً${timed ? ` • ${exam.minutes} دقيقة` : ''}`}</Txt>
        <Txt style={{ marginTop: 4 }}>{lastBest !== null && lastBest !== undefined ? `رقمك السابق: ${lastBest}` : 'هذه أول محاولة لك.'}</Txt>
        {level ? <Txt color={theme.sub}>{`مستواك: ${level.title} • ${level.feathers} 🪶`}</Txt> : null}
      </Card>
      {quest ? (
        <Card style={{ borderColor: theme.accent, borderWidth: 2 }}>
          <Txt size={13} color={theme.sub}>تحدي الجولة</Txt>
          <Txt size={18} weight="800">{`🎯 ${quest.title}`}</Txt>
          <Txt color={theme.sub}>{`المكافأة: +${quest.bonus} 🪶`}</Txt>
        </Card>
      ) : null}
      <Card>
        <Txt weight="800" style={{ marginBottom: 4 }}>{`${MODE_INFO[mode].icon} ${MODE_INFO[mode].title}`}</Txt>
        {rules.map((t, i) => <Txt key={i} style={{ marginTop: 2 }}>{`• ${t}`}</Txt>)}
      </Card>
      {lessonTarget && onOpenLesson ? (
        <Card style={{ borderColor: theme.accent, borderWidth: 2 }}>
          <BiboCharacter state="idea" silent size={52} layout="row" message={`قبل أن نبدأ: هل تعلّمت «${lessonTarget.title}»؟ خذ الدرس أولاً وسيكون التمرين أسهل.`} />
          <Btn title="📚 تعلّم خطوة بخطوة أولاً" kind="outline" onPress={() => onOpenLesson(lessonTarget)} />
        </Card>
      ) : null}
      <Btn title={timed ? 'ابدأ الآن' : 'ابدأ التدريب'} onPress={onStart} />
      <Btn title="لاحقاً" kind="outline" onPress={onExit} />
    </ScrollView>
  );
}
