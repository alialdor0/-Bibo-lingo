import React, { useEffect, useState } from 'react';
import { Modal, Pressable, ScrollView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useApp } from '../context/AppContext';
import { BIBO_HELP, helpSpeech } from '../utils/biboSays';
import { speakNow } from '../utils/speak';
import { DEFAULT_RATE, stopSpeaking } from '../utils/tts';
import BiboCharacter from './BiboCharacter';
import BiboIcon from './BiboIcon';
import { Btn, Chip, H, Row, Txt } from './UI';

// بيبو المعلم في كل شاشة: زر عائم صغير يفتح لوحة تشرح الشاشة الحالية وتعطي نصائح واختصارات.
// عند أول فتح للرئيسية يعرّف بيبو بنفسه مرة واحدة. يُخفى في أثناء الاختبار (له مساعدته الخاصة)،
// ويمكن إيقافه من الإعدادات.
export default function BiboHelper({ ctx, hidden, onAction }) {
  const { theme, settings, updateSettings } = useApp();
  const insets = useSafeAreaInsets();
  const [open, setOpen] = useState(null); // null | 'intro' | 'ctx'
  const enabled = settings.biboHelper !== false;

  useEffect(() => { if (enabled && !settings.biboIntroSeen && !hidden) setOpen('intro'); }, []);
  const help = open === 'intro' ? BIBO_HELP.intro : (BIBO_HELP[ctx] || BIBO_HELP.home);
  const close = () => { stopSpeaking(); if (open === 'intro') updateSettings({ biboIntroSeen: true }); setOpen(null); };
  const act = (key) => { close(); if (onAction) onAction(key); };

  if (!enabled && open !== 'intro') return null;
  return (
    <View pointerEvents="box-none" style={{ position: 'absolute', left: 0, right: 0, top: 0, bottom: 0 }}>
      {!hidden && enabled ? (
        <Pressable accessibilityRole="button" accessibilityLabel="اسأل بيبو. مساعدة هذه الشاشة" accessibilityHint="يفتح نصائح بيبو لهذه الصفحة"
          onPress={() => setOpen('ctx')}
          style={{ position: 'absolute', bottom: 14, end: 14, width: 56, height: 56, borderRadius: 28, backgroundColor: theme.card, borderWidth: 2, borderColor: theme.accent,
            alignItems: 'center', justifyContent: 'center', elevation: 6, shadowColor: '#000', shadowOpacity: 0.25, shadowRadius: 4, shadowOffset: { width: 0, height: 2 } }}>
          <BiboIcon size={42} />
        </Pressable>
      ) : null}
      <Modal visible={!!open} transparent animationType="slide" onRequestClose={close}>
        <View style={{ flex: 1, justifyContent: 'flex-end' }}>
          {/* الخلفية المعتمة منفصلة عن اللوحة (ليست أباً لها)، حتى لا يجمع قارئ الشاشة اللوحة كلها في عنصر واحد ولا تبتلع النقرات */}
          <Pressable accessible={false} importantForAccessibility="no" onPress={close}
            style={{ position: 'absolute', left: 0, right: 0, top: 0, bottom: 0, backgroundColor: 'rgba(0,0,0,0.45)' }} />
          <View accessibilityViewIsModal onAccessibilityEscape={close}
            style={{ backgroundColor: theme.bg, borderTopLeftRadius: 20, borderTopRightRadius: 20, maxHeight: '82%', paddingHorizontal: 18, paddingTop: 12, paddingBottom: insets.bottom + 18 }}>
            <Row style={{ justifyContent: 'flex-end' }}><Chip label="✕ إغلاق" a11yLabel="إغلاق لوحة بيبو" onPress={close} /></Row>
            <ScrollView keyboardShouldPersistTaps="handled">
              <BiboCharacter state={help.state} size={84} message={help.intro} style={{ marginBottom: 10 }} />
              <H size={20} style={{ marginTop: 4 }}>{help.title}</H>
              {help.tips.map((t, i) => <Txt key={i} style={{ marginBottom: 6 }}>{`• ${t}`}</Txt>)}
              {help.actions.length ? <Row style={{ flexWrap: 'wrap', marginTop: 6 }}>{help.actions.map((a) => <Chip key={a.key} label={a.label} onPress={() => act(a.key)} />)}</Row> : null}
              <Btn title="🔊 اسمع بيبو" kind="outline" onPress={() => speakNow(helpSpeech(help), settings.voiceRate || DEFAULT_RATE)} />
              <Btn title="إغلاق" onPress={close} />
            </ScrollView>
          </View>
        </View>
      </Modal>
    </View>
  );
}
