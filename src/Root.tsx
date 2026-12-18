import React from 'react';
import { Composition } from 'remotion';
import { KosSimulasi } from './videos/kos_simulasi/KosSimulasi';
import { TOTAL_FRAMES, FPS } from './videos/kos_simulasi/story';

export const RemotionRoot: React.FC = () => {
  return (
    <Composition
      id="KosSimulasi"
      component={KosSimulasi}
      durationInFrames={TOTAL_FRAMES}
      fps={FPS}
      width={1080}
      height={1920}
    />
  );
};
