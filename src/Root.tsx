import React from 'react';
import { Composition } from 'remotion';
import { Battle } from './Battle';

export const RemotionRoot: React.FC = () => (
  <Composition id="Video3D" component={Battle} durationInFrames={7200} fps={60} width={1920} height={1080} />
);
