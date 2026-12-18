export type LightingKey = 'morning' | 'day' | 'golden' | 'blueHour';

export interface LightPreset {
  sun: { position: [number, number, number]; color: string; intensity: number };
  hemi: { sky: string; ground: string; intensity: number };
  skyTop: string;
  horizon: string;
  fog: { color: string; near: number; far: number };
}

export const LOOK = {
  bloomThreshold: 1.0,
  faceBrightness: 0.93,
  cardEmissive: false,
  filmGrain: false,
} as const;

export const LIGHTS: Record<LightingKey, LightPreset> = {
  morning: {
    sun: { position: [14, 18, 12], color: '#fff0d6', intensity: 2.1 },
    hemi: { sky: '#a8cbe8', ground: '#6b7470', intensity: 0.9 },
    skyTop: '#3f84c7',
    horizon: '#d6e7f5',
    fog: { color: '#d6e7f5', near: 28, far: 140 },
  },
  day: {
    sun: { position: [12, 22, 10], color: '#fff7e8', intensity: 2.4 },
    hemi: { sky: '#9ec4eb', ground: '#6f7368', intensity: 0.95 },
    skyTop: '#2d72bd',
    horizon: '#c8def2',
    fog: { color: '#c8def2', near: 25, far: 160 },
  },
  golden: {
    sun: { position: [-16, 8, -10], color: '#ffc285', intensity: 2.3 },
    hemi: { sky: '#9d8cb8', ground: '#4a476e', intensity: 0.8 },
    skyTop: '#486099',
    horizon: '#f2ba96',
    fog: { color: '#f2ba96', near: 35, far: 160 },
  },
  blueHour: {
    sun: { position: [6, 10, 12], color: '#e8a27d', intensity: 0.8 },
    hemi: { sky: '#566fa3', ground: '#2f3854', intensity: 0.85 },
    skyTop: '#1b2b59',
    horizon: '#a38082',
    fog: { color: '#a38082', near: 22, far: 120 },
  },
};
