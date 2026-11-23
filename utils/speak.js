// قراءة نص عند الضغط. نستعمل قراءة التطبيق الصوتية (expo-speech) كما في قراءة السؤال، لأن إعلان قارئ الشاشة
// (announceForAccessibility) يُقاطَع غالباً بإعلان VoiceOver لعملية الضغط نفسها فلا يُسمع شيء.
// مع قارئ الشاشة ننتظر لحظة ليكمل كلامه عن الضغط، ثم نقرأ. وإن لم تتوفر القراءة الصوتية نرجع للإعلان.
import { AccessibilityInfo } from 'react-native';
import { speakOnce, ttsAvailable } from './tts';

let pending = 0;

export async function speakNow(text, rate, onDone) {
  if (!text) return false;
  const my = ++pending;
  let reader = false;
  try { reader = !!(await AccessibilityInfo.isScreenReaderEnabled()); } catch (e) {}
  if (ttsAvailable()) {
    if (reader) await new Promise((r) => setTimeout(r, 600));
    if (my !== pending) return false; // ضغطة أحدث حلّت محلها
    if (speakOnce(text, rate, onDone)) return true;
  }
  try { AccessibilityInfo.announceForAccessibility(text); } catch (e) { return false; }
  if (onDone) setTimeout(onDone, Math.min(20000, 1500 + text.length * 70));
  return true;
}
