// قراءة نص عند الضغط: بصوت قارئ الشاشة إن كان مفعلاً (فلا يتصادم صوتان)، وإلا بالقراءة الصوتية للتطبيق.
import { AccessibilityInfo } from 'react-native';
import { speakOnce } from './tts';

export async function speakNow(text, rate, onDone) {
  if (!text) return false;
  let reader = false;
  try { reader = !!(await AccessibilityInfo.isScreenReaderEnabled()); } catch (e) {}
  if (reader) {
    try { AccessibilityInfo.announceForAccessibility(text); } catch (e) { return false; }
    if (onDone) setTimeout(onDone, Math.min(20000, 1500 + text.length * 70));
    return true;
  }
  return speakOnce(text, rate, onDone);
}
