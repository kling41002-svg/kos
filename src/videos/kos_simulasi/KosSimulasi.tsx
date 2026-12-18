import React, { useMemo } from 'react';
import { ThreeCanvas } from '@remotion/three';
import { useCurrentFrame, useVideoConfig } from 'remotion';
import { LIGHTS } from './lights';
import { getShotAt, smootherstep, type ShotDef } from './story';
import { HudOverlay } from './HudOverlay';

const KosBuilding: React.FC<{ shot: ShotDef; localFrame: number }> = ({ shot, localFrame }) => {
  const roofLift = shot.cutaway ? Math.min(1, localFrame / 20) * 6 : 0;
  const f2Scale = shot.hasFloor2 ? Math.min(1, localFrame / 25) : 0;

  return (
    <group position={[0, 0, 0]}>
      {/* Tanah / gang */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]} receiveShadow>
        <planeGeometry args={[60, 60]} />
        <meshStandardMaterial color="#b9b2a3" />
      </mesh>

      {/* Lantai 1 Kos */}
      <mesh position={[0, 1.6, 0]} castShadow receiveShadow>
        <boxGeometry args={[8.4, 3.2, 5.2]} />
        <meshStandardMaterial color="#e8dec8" />
      </mesh>

      {/* Atap (terangkat saat mode cutaway) */}
      <mesh position={[0, 3.55 + roofLift, 0]} castShadow visible={!shot.cutaway || roofLift < 5.8}>
        <boxGeometry args={[9.0, 0.7, 5.8]} />
        <meshStandardMaterial color="#b85c4a" />
      </mesh>

      {/* Lantai 2 (pop-in saat Upgrade 2) */}
      {shot.hasFloor2 && (
        <group position={[0, 3.2, 0]} scale={[1, Math.max(0.01, smootherstep(f2Scale)), 1]}>
          <mesh position={[0, 1.6, 0]} castShadow receiveShadow>
            <boxGeometry args={[8.4, 3.2, 5.2]} />
            <meshStandardMaterial color="#dcd2bb" />
          </mesh>
          <mesh position={[0, 3.55, 0]} castShadow>
            <boxGeometry args={[9.0, 0.7, 5.8]} />
            <meshStandardMaterial color="#a44a3f" />
          </mesh>
        </group>
      )}

      {/* Parkiran Berkanopi */}
      {shot.hasParking && (
        <group position={[0, 0, 4.4]}>
          <mesh position={[0, 2.3, 0]} castShadow>
            <boxGeometry args={[8.2, 0.18, 3.2]} />
            <meshStandardMaterial color="#4a5d70" />
          </mesh>
          <mesh position={[-3.8, 1.15, 1.3]}>
            <boxGeometry args={[0.18, 2.3, 0.18]} />
            <meshStandardMaterial color="#2f3b47" />
          </mesh>
          <mesh position={[3.8, 1.15, 1.3]}>
            <boxGeometry args={[0.18, 2.3, 0.18]} />
            <meshStandardMaterial color="#2f3b47" />
          </mesh>
        </group>
      )}

      {/* Area Laundry & Frozen Food */}
      {shot.hasLaundry && (
        <group position={[5.1, 0, 1.2]}>
          <mesh position={[0, 1.1, 0]} castShadow>
            <boxGeometry args={[1.6, 2.2, 1.2]} />
            <meshStandardMaterial color="#7da2c4" />
          </mesh>
        </group>
      )}
    </group>
  );
};

const DiagramStage: React.FC<{ shot: ShotDef; localFrame: number }> = ({ shot, localFrame }) => {
  const t = Math.min(1, localFrame / 90);

  if (shot.mode === 'diagram_slice') {
    const netHeight = 4.8 - 2.4 * smootherstep(t);
    return (
      <group position={[0, 0, 0]}>
        <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
          <planeGeometry args={[40, 40]} />
          <meshStandardMaterial color="#ecebe4" />
        </mesh>
        {/* Balok Omzet Bersih */}
        <mesh position={[-1.2, netHeight / 2, 0]} castShadow>
          <boxGeometry args={[2.2, Math.max(0.2, netHeight), 2.2]} />
          <meshStandardMaterial color="#2b8a3e" />
        </mesh>
        {/* Balok Biaya Terpotong */}
        <mesh position={[1.8, (2.4 * smootherstep(t)) / 2, 0]} castShadow>
          <boxGeometry args={[2.2, Math.max(0.1, 2.4 * smootherstep(t)), 2.2]} />
          <meshStandardMaterial color="#c94a38" />
        </mesh>
      </group>
    );
  }

  if (shot.mode === 'diagram_bep') {
    const stackHeight = 5 * smootherstep(t);
    return (
      <group>
        <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
          <planeGeometry args={[40, 40]} />
          <meshStandardMaterial color="#ecebe4" />
        </mesh>
        {/* Balok Modal Rp1,5 M */}
        <mesh position={[-1.8, 2.5, 0]} castShadow>
          <boxGeometry args={[2.2, 5.0, 2.2]} />
          <meshStandardMaterial color="#3b5b7a" />
        </mesh>
        {/* Balok Akumulasi Tahun 1-5 */}
        <mesh position={[1.8, stackHeight / 2, 0]} castShadow>
          <boxGeometry args={[2.2, Math.max(0.1, stackHeight), 2.2]} />
          <meshStandardMaterial color="#e6a23c" />
        </mesh>
      </group>
    );
  }

  // diagram_scale — Timbangan 3D seimbang (Biaya 24 vs Laundry + Jajan 24)
  const tilt = (1 - smootherstep(t)) * 0.22;
  return (
    <group>
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[40, 40]} />
        <meshStandardMaterial color="#f0ece1" />
      </mesh>
      <mesh position={[0, 1.5, 0]}>
        <cylinderGeometry args={[0.35, 0.5, 3, 16]} />
        <meshStandardMaterial color="#3d405b" />
      </mesh>
      <group position={[0, 3, 0]} rotation={[0, 0, tilt]}>
        <mesh>
          <boxGeometry args={[7.4, 0.3, 0.5]} />
          <meshStandardMaterial color="#3d405b" />
        </mesh>
        <mesh position={[-3.2, 0.85, 0]}>
          <boxGeometry args={[1.6, 1.4, 1.6]} />
          <meshStandardMaterial color="#c94a38" />
        </mesh>
        <mesh position={[3.2, 0.85, 0]}>
          <boxGeometry args={[1.6, 1.4, 1.6]} />
          <meshStandardMaterial color="#2b8a3e" />
        </mesh>
      </group>
    </group>
  );
};

export const KosSimulasi: React.FC = () => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();
  const shot = getShotAt(frame);
  const preset = LIGHTS[shot.lighting];
  const localFrame = frame - shot.start;

  // Creeping push-in (mencegah static hold >= 4 frame)
  const creep = 1 - Math.min(0.18, localFrame * 0.0012);
  const camPos = useMemo<[number, number, number]>(() => {
    if (shot.cutaway) return [0, 14 * creep, 9 * creep];
    if (shot.mode !== 'kos') return [2.2 * creep, 5.5, 13.5 * creep];
    return [9.5 * creep, 6.2, 13.5 * creep];
  }, [shot.cutaway, shot.mode, creep]);

  return (
    <div style={{ position: 'relative', width, height, backgroundColor: preset.horizon }}>
      <ThreeCanvas
        width={width}
        height={height}
        shadows
        camera={{ fov: 40, position: camPos, near: 0.1, far: 300 }}
      >
        <color attach="background" args={[preset.horizon]} />
        <fog attach="fog" args={[preset.fog.color, preset.fog.near, preset.fog.far]} />
        <hemisphereLight args={[preset.hemi.sky, preset.hemi.ground, preset.hemi.intensity]} />
        <directionalLight
          position={preset.sun.position}
          intensity={preset.sun.intensity}
          color={preset.sun.color}
          castShadow
        />
        {shot.mode === 'kos' ? (
          <KosBuilding shot={shot} localFrame={localFrame} />
        ) : (
          <DiagramStage shot={shot} localFrame={localFrame} />
        )}
      </ThreeCanvas>

      {/* UI / HUD Overlay di luar WebGL ThreeCanvas agar tajam */}
      <HudOverlay shot={shot} />
    </div>
  );
};
