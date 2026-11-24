import React from 'react';
import { Image } from 'react-native';
import { BIBO_IMAGES } from '../data/biboAssets';

// أيقونة بيبو الرسمية للأماكن الصغيرة. زخرفية، فلا يقرؤها قارئ الشاشة.
export default function BiboIcon({ size = 20, style }) {
  return (
    <Image source={BIBO_IMAGES.welcome} style={[{ width: size, height: size, borderRadius: size / 2 }, style]}
      accessible={false} importantForAccessibility="no" />
  );
}
