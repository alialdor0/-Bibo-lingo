// صوت بيبو لكل حالة. أي فشل صامت لا يوقف التطبيق (نفس أسلوب feedback.js).
// على الآيفون لا يُسمع الصوت مع مفتاح الصامت إلا بالإعداد playsInSilentMode.
import { BIBO_SOUNDS } from '../data/biboAssets';

let active = null; let sub = null; let modeReady = false;

export function stopBiboSound() {
  try { if (sub) sub.remove(); } catch (e) {}
  try { if (active) active.remove(); } catch (e) {}
  active = null; sub = null;
}

export async function playBiboSound(state) {
  try {
    const file = BIBO_SOUNDS[state];
    if (!file) return false;
    const audio = require('expo-audio');
    if (!modeReady) { modeReady = true; try { await audio.setAudioModeAsync({ playsInSilentMode: true }); } catch (e) {} }
    stopBiboSound();
    const p = audio.createAudioPlayer(file);
    p.volume = 0.85;
    active = p;
    sub = p.addListener('playbackStatusUpdate', (st) => {
      if (st && st.didJustFinish) { try { if (sub) sub.remove(); p.remove(); } catch (e) {} if (active === p) { active = null; sub = null; } }
    });
    p.play();
    return true;
  } catch (e) { return false; }
}
