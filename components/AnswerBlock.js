// كتلة إجابة تُقرأ عند الضغط عليها: الإجابة ثم الشرح. قارئ الشاشة يقرأ الإجابة وحدها عند الوصول إليها، والشرح عند الضغط.
import React, { useEffect, useState } from 'react';
import { Pressable } from 'react-native';
import { useApp } from '../context/AppContext';
import { explain } from '../utils/explain';
import { answerSpeech } from '../utils/answerSpeech';
import { speakNow } from '../utils/speak';
import { DEFAULT_RATE, stopSpeaking } from '../utils/tts';
import { groupDigits } from '../utils/numfmt';
import { Txt } from './UI';

export default function AnswerBlock({ q, answer, title = 'الإجابة الصحيحة', text, color, withExplain = true, style }) {
  const { theme, gradeId, settings } = useApp();
  const [on, setOn] = useState(false);
  useEffect(() => () => stopSpeaking(), []);
  const press = async () => {
    if (on) { stopSpeaking(); setOn(false); return; }
    let e = null;
    if (withExplain && q) { try { e = explain(gradeId, q, answer); } catch (err) { e = null; } }
    const ok = await speakNow(answerSpeech(title, text, e), settings.voiceRate || DEFAULT_RATE, () => setOn(false));
    if (ok) setOn(true);
  };
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={`${title}: ${text}`}
      accessibilityHint={withExplain ? 'اضغط مرتين لسماع الإجابة ثم الشرح' : 'اضغط مرتين لسماع الإجابة'} onPress={press}
      style={[{ padding: 6, borderRadius: 10, borderWidth: 1, borderColor: on ? theme.accent : 'transparent', backgroundColor: on ? `${theme.accent}33` : 'transparent' }, style]}>
      <Txt weight="700" color={color || theme.primary}>{title}</Txt>
      <Txt>{groupDigits(text)}</Txt>
      <Txt size={12} color={theme.sub} style={{ marginTop: 2 }}>{on ? '🔊 اضغط لإيقاف القراءة' : '🔊 اضغط لسماع الإجابة والشرح'}</Txt>
    </Pressable>
  );
}
