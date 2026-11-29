// اهتزاز وأصوات قصيرة. تتبع إعدادي «الاهتزاز» و«المؤثرات الصوتية»، وأي فشل صامت لا يوقف التطبيق.
let cfg = { sfx: true, haptics: true };
export const setFeedbackSettings = (s) => { cfg = { sfx: !!s.sfx, haptics: !!s.haptics }; };

const SOUNDS = { ok: () => require('../assets/sfx/success.wav'), bad: () => require('../assets/sfx/fail.wav') };
const players = {};
let modeReady = false;

function buzz(kind) {
  if (!cfg.haptics) return;
  try {
    const H = require('expo-haptics');
    if (kind === 'light') H.impactAsync(H.ImpactFeedbackStyle.Light);
    else H.notificationAsync(kind === 'ok' ? H.NotificationFeedbackType.Success : H.NotificationFeedbackType.Error);
  } catch (e) {}
}

// على الآيفون لا يُسمع الصوت إن كان مفتاح الصامت مفعّلاً، إلا بهذا الإعداد.
async function ensureMode(audio) {
  if (modeReady) return;
  modeReady = true;
  try { await audio.setAudioModeAsync({ playsInSilentMode: true }); } catch (e) {}
}

async function playOrThrow(name, rate = 1) {
  const audio = require('expo-audio');
  await ensureMode(audio);
  if (!players[name]) players[name] = audio.createAudioPlayer(SOUNDS[name]());
  const p = players[name];
  p.seekTo(0);
  try { p.setPlaybackRate(rate); } catch (e) {}
  p.play();
}
function play(name, rate = 1) {
  if (!cfg.sfx) return;
  playOrThrow(name, rate).catch(() => {});
}

export const tap = () => buzz('light');
export const success = () => { buzz('ok'); play('ok'); };
export const fail = () => { buzz('bad'); play('bad'); };
// إجابة صحيحة ضمن سلسلة: الصوت نفسه يتسارع قليلاً مع كل إجابة متتالية، فيشعر الطالب بالحماس يتصاعد.
export const comboRate = (streak) => Math.min(1.35, 1 + 0.06 * Math.max(0, (streak || 1) - 1));
export const successCombo = (streak) => { buzz('ok'); play('ok', comboRate(streak)); };

// لزر «جرّب الصوت» في الإعدادات: يرجع نص الخطأ إن فشل، أو null عند النجاح.
export async function testSound() {
  if (!cfg.sfx) return 'المؤثرات الصوتية مغلقة. فعّلها أولاً.';
  try { await playOrThrow('ok'); return null; } catch (e) { return String((e && e.message) || e); }
}
