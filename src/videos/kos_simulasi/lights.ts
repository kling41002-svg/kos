export type LightingKey = 'morning' | 'day' | 'golden' | 'blueHour';

export interface LightPreset {
  sun: { position: [number, number, number]; color: string; intensity: number };
  hemi: { sky: string; ground: string; intensity: number };
  ambient: number;
  skyTop: string;
  horizon: string;
  fog: { color: string; near: number; far: number };
}

export const INK_COLOR = '#24162b';

export const LIGHTS: Record<LightingKey, LightPreset> = {
  morning: {
    sun: { position: [14, 18, 16], color: '#fff0d6', intensity: 2.0 },
    hemi: { sky: '#a8cbe8', ground: '#788078', intensity: 1.05 },
    ambient: 0.45,
    skyTop: '#3f84c7',
    horizon: '#d6e7f5',
    fog: { color: '#d6e7f5', near: 36, far: 150 },
  },
  day: {
    sun: { position: [12, 22, 16], color: '#fff7e8', intensity: 2.2 },
    hemi: { sky: '#9ec4eb', ground: '#7c8276', intensity: 1.1 },
    ambient: 0.48,
    skyTop: '#2d72bd',
    horizon: '#c8def2',
    fog: { color: '#c8def2', near: 36, far: 160 },
  },
  golden: {
    sun: { position: [-14, 12, 16], color: '#ffd1a1', intensity: 2.1 },
    hemi: { sky: '#b59dc7', ground: '#635c75', intensity: 1.0 },
    ambient: 0.5,
    skyTop: '#486099',
    horizon: '#f2ba96',
    fog: { color: '#f2ba96', near: 38, far: 160 },
  },
  blueHour: {
    sun: { position: [8, 14, 18], color: '#e8b496', intensity: 1.2 },
    hemi: { sky: '#6f87b8', ground: '#424c6b', intensity: 1.05 },
    ambient: 0.55,
    skyTop: '#1f3161',
    horizon: '#998291',
    fog: { color: '#998291', near: 34, far: 130 },
  },
};
