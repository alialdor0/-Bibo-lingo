// صوت بيبو لكل حالة. أي فشل صامت لا يوقف التطبيق (نفس أسلوب feedback.js).
// نُنشئ مشغّلاً واحداً لكل صوت ونعيد استعماله، ولا نُتلفه أثناء التشغيل (إنشاء المشغّلات وإتلافها في كل مرة قد يوقف
// التطبيق على بعض أجهزة أندرويد). على الآيفون لا يُسمع الصوت مع مفتاح الصامت إلا بالإعداد playsInSilentMode.
import { BIBO_SOUNDS } from '../data/biboAssets';

const players = {};
let current = null; let modeReady = false;

export function stopBiboSound() {
  try { if (current) { current.pause(); current.seekTo(0); } } catch (e) {}
  current = null;
}

export async function playBiboSound(state) {
  try {
    const file = BIBO_SOUNDS[state];
    if (!file) return false;
    const audio = require('expo-audio');
    if (!modeReady) { modeReady = true; try { await audio.setAudioModeAsync({ playsInSilentMode: true }); } catch (e) {} }
    stopBiboSound();
    let p = players[state];
    if (!p) { p = audio.createAudioPlayer(file); p.volume = 0.85; players[state] = p; }
    current = p;
    try { p.seekTo(0); } catch (e) {}
    p.play();
    return true;
  } catch (e) { return false; }
}
