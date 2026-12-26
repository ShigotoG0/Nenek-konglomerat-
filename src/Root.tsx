import React from 'react';
import { Composition } from 'remotion';
import { BattleScene3D } from './Scene3D';

export const RemotionRoot: React.FC = () => {
  return (
    <Composition
      id="Video3D"
      component={BattleScene3D}
      // 2700 frame = 1 menit 30 detik (90 detik) pada 30 FPS
      // Ganti menjadi 39 jika menginginkan durasi 1,30 detik
      durationInFrames={2700}
      fps={30}
      width={1920}
      height={1080}
    />
  );
};
