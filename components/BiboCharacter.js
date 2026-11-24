import React, { useEffect, useRef, useState } from 'react';
import { AccessibilityInfo, Animated, Image, Pressable, StyleSheet, View } from 'react-native';
import { useApp } from '../context/AppContext';
import { BIBO_IMAGES } from '../data/biboAssets';
import { autoPolicy, motionAllowed } from '../utils/biboPolicy';
import { biboLabel } from '../utils/biboState';
import { playBiboSound, stopBiboSound } from '../utils/biboSound';
import { Txt } from './UI';

// بيبو: شخصية متحركة بسبع حالات مع فقاعة كلام اختيارية.
// state: welcome | celebrate | attention | encourage | sleep | thinking | idea
// layout: 'column' (الفقاعة فوق) أو 'row' (الفقاعة بجانبه). intensity: شدة القفزة في الاحتفال.
// talking: يتحدث (ارتداد سريع متكرر) أثناء القراءة. silent: بلا صوت تلقائي.
// الحركة تتبع إعداد «حركة بيبو» (دائماً | بحسب الجهاز | متوقفة)، والصوت التلقائي يتبع سياسة biboPolicy.
export const STATE_META = {
  welcome: { color: '#2E8B57' }, celebrate: { color: '#FFB300' }, attention: { color: '#1B3A6B' }, encourage: { color: '#8B4513' },
  sleep: { color: null }, thinking: { color: '#8B0000' }, idea: { color: '#FFB300' },
};

const seq = (anim, steps, iterations) => {
  const s = Animated.sequence(steps.map(([toValue, duration]) => Animated.timing(anim, { toValue, duration, useNativeDriver: true })));
  return iterations ? Animated.loop(s, { iterations }) : Animated.loop(s);
};
const LOOPS = {
  celebrate: (a) => seq(a, [[1, 220], [0, 220]], 4),
  attention: (a) => seq(a, [[1, 480], [0, 480]]),
  encourage: (a) => seq(a, [[1, 320], [-1, 320], [0, 320]], 3),
  thinking: (a) => seq(a, [[1, 850], [-1, 850], [0, 850]]),
  idea: (a) => seq(a, [[1, 550], [0.4, 550]]),
  sleep: (a) => seq(a, [[1, 1400], [0, 1400]]),
  welcome: (a) => seq(a, [[1, 1200], [0, 1200]]),
  talking: (a) => seq(a, [[1, 170], [0, 170]]),
};
// نظرة جانبية هادئة كل بضع ثوانٍ، تعطي بيبو حياة وهو ساكن.
const LOOK_STATES = ['welcome', 'idea', 'attention'];

export default function BiboCharacter({ state = 'welcome', message, size = 64, layout = 'column', style, onPress, pressLabel, hintBadge = false, silent = false, intensity = 1, talking = false }) {
  const { theme, settings } = useApp();
  const anim = useRef(new Animated.Value(0)).current;
  const look = useRef(new Animated.Value(0)).current;
  const bubble = useRef(new Animated.Value(message ? 1 : 0)).current;
  const pulse = useRef(new Animated.Value(0)).current;
  const [deviceReduce, setDeviceReduce] = useState(false);
  const known = STATE_META[state] ? state : 'welcome';
  const color = STATE_META[known].color || theme.sub;
  const moving = motionAllowed(settings && settings.biboMotion, deviceReduce);
  const sfx = !settings || settings.sfx !== false;

  useEffect(() => {
    let on = true;
    AccessibilityInfo.isReduceMotionEnabled().then((v) => { if (on) setDeviceReduce(!!v); }).catch(() => {});
    const sub = AccessibilityInfo.addEventListener('reduceMotionChanged', (v) => setDeviceReduce(!!v));
    return () => { on = false; try { sub.remove(); } catch (e) {} };
  }, []);

  useEffect(() => {
    if (silent || !sfx) return undefined;
    let cancelled = false;
    AccessibilityInfo.isScreenReaderEnabled().then((reader) => {
      const p = autoPolicy({ level: settings && settings.biboLevel, reader: !!reader, withReader: !!(settings && settings.biboSoundWithReader), kind: 'moment' });
      if (!cancelled && p.sound) playBiboSound(known);
    }).catch(() => {});
    return () => { cancelled = true; };
  }, [known, silent, sfx]);
  useEffect(() => () => stopBiboSound(), []);

  const loopKey = talking ? 'talking' : known;
  useEffect(() => {
    anim.setValue(0);
    if (!moving) return undefined;
    const loop = (LOOPS[loopKey] || LOOPS.welcome)(anim);
    loop.start();
    return () => loop.stop();
  }, [loopKey, moving]);

  useEffect(() => {
    look.setValue(0);
    if (!moving || talking || !LOOK_STATES.includes(known)) return undefined;
    const loop = Animated.loop(Animated.sequence([
      Animated.delay(4200),
      Animated.timing(look, { toValue: 1, duration: 380, useNativeDriver: true }),
      Animated.timing(look, { toValue: -1, duration: 560, useNativeDriver: true }),
      Animated.timing(look, { toValue: 0, duration: 380, useNativeDriver: true }),
    ]));
    loop.start();
    return () => loop.stop();
  }, [known, moving, talking]);

  useEffect(() => {
    if (!hintBadge || !moving) return undefined;
    const loop = Animated.loop(Animated.sequence([
      Animated.timing(pulse, { toValue: 1, duration: 550, useNativeDriver: true }),
      Animated.timing(pulse, { toValue: 0, duration: 550, useNativeDriver: true }),
    ]));
    loop.start();
    return () => loop.stop();
  }, [hintBadge, moving]);

  useEffect(() => {
    if (!moving) { bubble.setValue(message ? 1 : 0); return; }
    bubble.setValue(0);
    Animated.timing(bubble, { toValue: message ? 1 : 0, duration: 220, useNativeDriver: true }).start();
  }, [message, moving]);

  const k = Math.max(1, Math.min(intensity || 1, 2.2));
  const interp = (inRange, outRange) => anim.interpolate({ inputRange: inRange, outputRange: outRange });
  let transform = [{ translateY: interp([0, 1], [0, -8]) }];
  let opacity = 1;
  if (talking) transform = [{ scale: interp([0, 1], [1, 1.08]) }, { translateY: interp([0, 1], [0, -3]) }];
  else if (known === 'celebrate') transform = [{ translateY: interp([0, 1], [0, -12 * k]) }];
  else if (known === 'attention') transform = [{ scale: interp([0, 1], [1, 1.08]) }];
  else if (known === 'encourage') transform = [{ rotate: interp([-1, 1], ['-8deg', '8deg']) }];
  else if (known === 'thinking') transform = [{ rotate: interp([-1, 1], ['-10deg', '10deg']) }];
  else if (known === 'idea') transform = [{ scale: interp([0, 1], [1, 1.12]) }];
  else if (known === 'sleep') { opacity = interp([0, 1], [0.55, 0.85]); transform = [{ scale: interp([0, 1], [0.97, 1.02]) }]; }
  if (moving && !talking && LOOK_STATES.includes(known)) transform = [...transform, { rotate: look.interpolate({ inputRange: [-1, 1], outputRange: ['-7deg', '7deg'] }) }];

  const label = `${biboLabel(known)}${onPress ? (pressLabel || (hintBadge ? ' - تلميح متاح، اضغط للمساعدة' : ' - اضغط للمساعدة')) : ''}`;

  const inner = (
    <View style={{ width: size, height: size, alignItems: 'center', justifyContent: 'center' }}>
      {hintBadge ? (
        <Animated.View pointerEvents="none" style={[styles.glow, { width: size * 1.7, height: size * 1.7, borderRadius: size * 0.85, backgroundColor: color,
          opacity: pulse.interpolate({ inputRange: [0, 1], outputRange: [0.12, 0.3] }), transform: [{ scale: pulse.interpolate({ inputRange: [0, 1], outputRange: [0.9, 1.08] }) }] }]} />
      ) : null}
      <Animated.View style={[styles.circle, { width: size, height: size, borderRadius: size / 2, borderColor: `${color}99`, backgroundColor: theme.card, opacity, transform }]}>
        <Image source={BIBO_IMAGES[known]} style={{ width: size * 0.78, height: size * 0.78 }} resizeMode="contain" accessible={false} />
        {known === 'sleep' ? <Txt style={styles.zzz} accessibilityElementsHidden importantForAccessibility="no">💤</Txt> : null}
        {hintBadge ? <View style={styles.hintBadge}><Txt size={13}>💡</Txt></View> : null}
      </Animated.View>
    </View>
  );

  const circle = onPress ? (
    <Pressable onPress={onPress} accessibilityRole="button" accessibilityLabel={label} style={{ minWidth: 48, minHeight: 48, alignItems: 'center', justifyContent: 'center' }}>{inner}</Pressable>
  ) : (
    <View accessible accessibilityRole="image" accessibilityLabel={label}>{inner}</View>
  );

  const bubbleEl = message ? (
    <Animated.View style={[styles.bubble, layout === 'row' ? { flex: 1 } : { marginBottom: 8 }, { opacity: bubble, borderColor: `${color}66`, backgroundColor: theme.card }]}>
      <Txt size={14}>{message}</Txt>
    </Animated.View>
  ) : null;

  return layout === 'row'
    ? <View style={[styles.rowWrap, style]}>{circle}{bubbleEl}</View>
    : <View style={[styles.colWrap, style]}>{bubbleEl}{circle}</View>;
}

const styles = StyleSheet.create({
  colWrap: { alignItems: 'center' },
  rowWrap: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  circle: { borderWidth: 2, alignItems: 'center', justifyContent: 'center' },
  glow: { position: 'absolute' },
  zzz: { position: 'absolute', top: -8, right: -6, fontSize: 14 },
  hintBadge: { position: 'absolute', top: -6, right: -6, width: 24, height: 24, borderRadius: 12, backgroundColor: '#FFB300', alignItems: 'center', justifyContent: 'center' },
  bubble: { maxWidth: 260, borderWidth: 1, borderRadius: 12, paddingHorizontal: 12, paddingVertical: 8 },
});
