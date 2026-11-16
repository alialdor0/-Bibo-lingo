// نص مقسّم إلى جمل، تُظلَّل منها الجملة التي تُقرأ الآن.
import React from 'react';
import { Text } from 'react-native';
import { useApp } from '../context/AppContext';

// parts: مصفوفة جمل. activeIndex: فهرس الجملة المقروءة داخل هذا المقطع أو -1. boldFirst: الجملة الأولى بخط ثقيل (للمصطلحات).
export default function ReadText({ parts, activeIndex = -1, boldFirst = false, size = 16, onLayout }) {
  const { theme, scale } = useApp();
  return (
    <Text onLayout={onLayout} accessibilityLanguage="ar" style={{ color: theme.text, fontSize: scale(size), textAlign: 'right', lineHeight: Math.round(scale(size) * 1.7), writingDirection: 'rtl' }}>
      {parts.map((p, i) => (
        <Text key={i} style={{ fontWeight: boldFirst && i === 0 ? '700' : '400', backgroundColor: i === activeIndex ? `${theme.accent}66` : 'transparent' }}>{p}{i < parts.length - 1 ? ' ' : ''}</Text>
      ))}
    </Text>
  );
}
