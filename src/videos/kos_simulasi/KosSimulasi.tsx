import React, { useMemo } from 'react';
import { ThreeCanvas } from '@remotion/three';
import { useThree } from '@react-three/fiber';
import { useCurrentFrame, useVideoConfig } from 'remotion';
import * as THREE from 'three';
import { INK_COLOR, LIGHTS } from './lights';
import { clamp01, easeOutBack, getShotAt, smootherstep, type ShotDef } from './story';
import { HudOverlay } from './HudOverlay';

// ── CameraRig aktif setiap frame (memperbaiki bug kamera diam di @remotion/three) ──
const CameraRig: React.FC<{ pos: [number, number, number]; target: [number, number, number] }> = ({
  pos,
  target,
}) => {
  const { camera } = useThree();
  camera.position.set(pos[0], pos[1], pos[2]);
  camera.lookAt(target[0], target[1], target[2]);
  return null;
};

// ── Label 3D Diegetik menggunakan CanvasTexture Sprite ──
const DiegeticLabel: React.FC<{
  text: string;
  position: [number, number, number];
  bg?: string;
  color?: string;
  scale?: [number, number, number];
}> = ({ text, position, bg = '#ffffff', color = '#24162b', scale = [2.4, 0.72, 1] }) => {
  const texture = useMemo(() => {
    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 160;
    const ctx = canvas.getContext('2d')!;
    ctx.fillStyle = bg;
    ctx.strokeStyle = INK_COLOR;
    ctx.lineWidth = 10;
    const r = 28;
    ctx.beginPath();
    ctx.roundRect(12, 12, 488, 136, r);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = color;
    ctx.font = 'bold 54px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(text, 256, 84);
    const tex = new THREE.CanvasTexture(canvas);
    tex.needsUpdate = true;
    return tex;
  }, [text, bg, color]);

  return (
    <sprite position={position} scale={scale}>
      <spriteMaterial map={texture} transparent depthTest={false} />
    </sprite>
  );
};

// ── Karakter 2D Bean-Head dengan Outline Tinta Plum Gelap (#24162b) ──
const BeanHeadChar: React.FC<{
  position: [number, number, number];
  shirtColor: string;
  icon?: 'sweat' | 'question' | 'angry' | 'laundry' | 'bag';
  hardhat?: boolean;
  frame: number;
  phase?: number;
}> = ({ position, shirtColor, icon, hardhat, frame, phase = 0 }) => {
  const texture = useMemo(() => {
    const canvas = document.createElement('canvas');
    canvas.width = 256;
    canvas.height = 384;
    const ctx = canvas.getContext('2d')!;
    ctx.clearRect(0, 0, 256, 384);

    // Legs (stick)
    ctx.strokeStyle = INK_COLOR;
    ctx.lineWidth = 14;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(106, 250);
    ctx.lineTo(100, 355);
    ctx.moveTo(150, 250);
    ctx.lineTo(156, 355);
    ctx.stroke();

    // Body (painted tunic)
    ctx.fillStyle = shirtColor;
    ctx.strokeStyle = INK_COLOR;
    ctx.lineWidth = 10;
    ctx.beginPath();
    ctx.roundRect(78, 152, 100, 118, 30);
    ctx.fill();
    ctx.stroke();

    // Bean Head
    ctx.fillStyle = '#f6e1c8';
    ctx.beginPath();
    ctx.ellipse(128, 104, 54, 48, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Hardhat (tukang)
    if (hardhat) {
      ctx.fillStyle = '#f4b41a';
      ctx.beginPath();
      ctx.arc(128, 86, 56, Math.PI, 0);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }

    // Simple dots eyes
    ctx.fillStyle = INK_COLOR;
    ctx.beginPath();
    ctx.arc(110, 104, 6, 0, Math.PI * 2);
    ctx.arc(146, 104, 6, 0, Math.PI * 2);
    ctx.fill();

    // Expression / Prop icon
    if (icon === 'sweat') {
      ctx.fillStyle = '#4dabf7';
      ctx.beginPath();
      ctx.arc(185, 72, 12, 0, Math.PI * 2);
      ctx.fill();
    } else if (icon === 'angry') {
      ctx.fillStyle = '#e03131';
      ctx.font = 'bold 58px sans-serif';
      ctx.fillText('!', 172, 68);
    } else if (icon === 'question') {
      ctx.fillStyle = '#f08c00';
      ctx.font = 'bold 56px sans-serif';
      ctx.fillText('?', 168, 66);
    } else if (icon === 'laundry') {
      ctx.fillStyle = '#74c0fc';
      ctx.strokeStyle = INK_COLOR;
      ctx.lineWidth = 7;
      ctx.beginPath();
      ctx.roundRect(156, 185, 58, 46, 10);
      ctx.fill();
      ctx.stroke();
    } else if (icon === 'bag') {
      ctx.fillStyle = '#ff922b';
      ctx.strokeStyle = INK_COLOR;
      ctx.lineWidth = 7;
      ctx.beginPath();
      ctx.roundRect(156, 190, 50, 56, 8);
      ctx.fill();
      ctx.stroke();
    }

    const tex = new THREE.CanvasTexture(canvas);
    tex.needsUpdate = true;
    return tex;
  }, [shirtColor, icon, hardhat]);

  const bob = Math.abs(Math.sin(frame * 0.16 + phase)) * 0.08;

  return (
    <sprite position={[position[0], position[1] + 1.05 + bob, position[2]]} scale={[1.55, 2.25, 1]}>
      <spriteMaterial map={texture} transparent />
    </sprite>
  );
};

// ── Dust Particle Puff sederhana untuk momen konstruksi ──
const DustPuff: React.FC<{ pos: [number, number, number]; progress: number }> = ({ pos, progress }) => {
  if (progress <= 0 || progress >= 1) return null;
  const s = Math.sin(progress * Math.PI) * 1.1;
  return (
    <mesh position={[pos[0], pos[1] + progress * 0.8, pos[2]]} scale={[s, s * 0.8, s]}>
      <sphereGeometry args={[0.45, 10, 8]} />
      <meshStandardMaterial color="#f5f3ed" transparent opacity={(1 - progress) * 0.75} />
    </mesh>
  );
};

// ── Lingkungan Sekitar (rumah tetangga, pohon, lampu jalan) ──
const Neighborhood: React.FC<{ isBlueHour: boolean }> = ({ isBlueHour }) => (
  <group>
    <mesh position={[-11.5, 1.8, -2]} castShadow>
      <boxGeometry args={[5.5, 3.6, 5]} />
      <meshStandardMaterial color="#cfc8bc" />
    </mesh>
    <mesh position={[-11.5, 4.1, -2]}>
      <boxGeometry args={[6.1, 1.0, 5.6]} />
      <meshStandardMaterial color="#7e6659" />
    </mesh>
    <mesh position={[12, 1.6, -2.5]} castShadow>
      <boxGeometry args={[5.2, 3.2, 4.6]} />
      <meshStandardMaterial color="#d9d2c5" />
    </mesh>
    {[
      [-7.8, 0, 3.8],
      [8.6, 0, 3.2],
    ].map(([x, y, z], i) => (
      <group key={i} position={[x, y, z]}>
        <mesh position={[0, 0.8, 0]}>
          <cylinderGeometry args={[0.18, 0.24, 1.6, 8]} />
          <meshStandardMaterial color="#6b4f3a" />
        </mesh>
        <mesh position={[0, 2.2, 0]} castShadow>
          <sphereGeometry args={[1.05, 12, 10]} />
          <meshStandardMaterial color="#588157" />
        </mesh>
      </group>
    ))}
    <group position={[-5.8, 0, 5.8]}>
      <mesh position={[0, 2.2, 0]}>
        <cylinderGeometry args={[0.08, 0.1, 4.4, 8]} />
        <meshStandardMaterial color="#2f3640" />
      </mesh>
      <mesh position={[0.25, 4.35, 0]}>
        <sphereGeometry args={[0.26, 10, 10]} />
        <meshStandardMaterial
          color={isBlueHour ? '#ffe066' : '#f1f3f5'}
          emissive={isBlueHour ? '#ffd43b' : '#000000'}
          emissiveIntensity={isBlueHour ? 2.2 : 0}
        />
      </mesh>
    </group>
  </group>
);

const KosBuilding: React.FC<{ shot: ShotDef; localFrame: number; frame: number }> = ({
  shot,
  localFrame,
  frame,
}) => {
  const roofLift = shot.cutaway ? smootherstep(localFrame / 28) * 6.5 : 0;
  const isUp1 = shot.id === 'upgrade_1';
  const isUp2 = shot.id === 'upgrade_2';
  const isUp3 = shot.id === 'masalah_3_parkir';
  const isUp4 = shot.id === 'upgrade_4_laundry';

  const f2Progress = shot.hasFloor2 ? (isUp2 ? clamp01(localFrame / 140) : 1) : 0;
  const parkProgress = shot.hasParking ? (isUp3 ? clamp01(localFrame / 150) : 1) : 0;
  const laundryProgress = shot.hasLaundry ? (isUp4 ? clamp01(localFrame / 140) : 1) : 0;

  const walkerZ = isUp1 ? 6.2 - clamp01(localFrame / 140) * 3.4 : 2.8;
  const gateWalkZ = isUp3 ? 7.2 - clamp01((localFrame - 120) / 140) * 2.8 : 5.0;
  const laundryWalkX = isUp4 ? 1.0 + Math.sin(clamp01(localFrame / 260) * Math.PI) * 3.7 : 4.7;

  return (
    <group position={[0, 0, 0]}>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]} receiveShadow>
        <planeGeometry args={[60, 60]} />
        <meshStandardMaterial color="#b9b2a3" />
      </mesh>

      <Neighborhood isBlueHour={shot.lighting === 'blueHour'} />

      <group>
        <mesh position={[0, 0.15, 0]} receiveShadow>
          <boxGeometry args={[8.4, 0.3, 5.2]} />
          <meshStandardMaterial color="#d8cfc0" />
        </mesh>
        <mesh position={[0, 1.6, -2.45]} castShadow>
          <boxGeometry args={[8.4, 3.0, 0.25]} />
          <meshStandardMaterial color="#e8dec8" />
        </mesh>
        <mesh position={[-4.08, 1.6, 0]} castShadow>
          <boxGeometry args={[0.25, 3.0, 5.2]} />
          <meshStandardMaterial color="#e8dec8" />
        </mesh>
        <mesh position={[4.08, 1.6, 0]} castShadow>
          <boxGeometry args={[0.25, 3.0, 5.2]} />
          <meshStandardMaterial color="#e8dec8" />
        </mesh>
        <mesh position={[0, shot.cutaway ? 1.0 : 1.6, 2.48]} castShadow>
          <boxGeometry args={[8.4, shot.cutaway ? 1.7 : 3.0, 0.22]} />
          <meshStandardMaterial color="#efe6d4" />
        </mesh>

        {[-2.8, -1.0, 1.0, 2.8].map((wx, idx) => (
          <mesh key={idx} position={[wx, 1.6, 2.61]}>
            <boxGeometry args={[0.95, 1.0, 0.08]} />
            <meshStandardMaterial color="#74b9ff" />
          </mesh>
        ))}

        {[-2.0, 0, 2.0].map((sx, idx) => (
          <mesh key={idx} position={[sx, 1.0, 0]}>
            <boxGeometry args={[0.14, 1.8, 4.8]} />
            <meshStandardMaterial color="#f1ede4" />
          </mesh>
        ))}
        <mesh position={[0, 1.0, 0]}>
          <boxGeometry args={[8.0, 1.8, 0.14]} />
          <meshStandardMaterial color="#f1ede4" />
        </mesh>

        {[-3.0, -1.0, 1.0, 3.0].map((bx) =>
          [-1.3, 1.3].map((bz, j) => (
            <mesh key={`${bx}-${j}`} position={[bx, 0.45, bz]}>
              <boxGeometry args={[1.1, 0.35, 1.4]} />
              <meshStandardMaterial color={j === 0 ? '#748ffc' : '#ffa94d'} />
            </mesh>
          )),
        )}

        {isUp1 &&
          [-3.0, -1.0, 1.0, 3.0].map((ux, idx) => {
            const p = easeOutBack((localFrame - 15 - idx * 18) / 28);
            if (p <= 0) return null;
            return (
              <group key={idx} position={[ux, 2.1 * Math.min(1, p), -2.2]}>
                <mesh>
                  <boxGeometry args={[0.95, 0.35, 0.32]} />
                  <meshStandardMaterial color="#ffffff" />
                </mesh>
                <DustPuff pos={[0, -1.4, 0.5]} progress={clamp01((localFrame - 15 - idx * 18) / 30)} />
              </group>
            );
          })}
      </group>

      <mesh
        position={[0, 3.35 + roofLift, 0]}
        castShadow
        visible={(!shot.cutaway || roofLift < 6.1) && !shot.hasFloor2}
      >
        <boxGeometry args={[9.0, 0.65, 5.8]} />
        <meshStandardMaterial color="#b85c4a" />
      </mesh>

      {shot.hasFloor2 && (
        <group position={[0, 3.1, 0]} scale={[1, Math.max(0.01, smootherstep(f2Progress)), 1]}>
          <mesh position={[0, 1.5, 0]} castShadow receiveShadow>
            <boxGeometry args={[8.4, 3.0, 5.2]} />
            <meshStandardMaterial color="#dcd2bb" />
          </mesh>
          {[-2.8, -1.0, 1.0, 2.8].map((wx, idx) => (
            <mesh key={idx} position={[wx, 1.5, 2.63]}>
              <boxGeometry args={[0.95, 1.0, 0.08]} />
              <meshStandardMaterial color="#74b9ff" />
            </mesh>
          ))}
          <mesh position={[0, 3.3, 0]} castShadow>
            <boxGeometry args={[9.0, 0.65, 5.8]} />
            <meshStandardMaterial color="#a44a3f" />
          </mesh>
          {isUp2 && <DustPuff pos={[-2.5, 0.2, 2.7]} progress={clamp01(localFrame / 90)} />}
          {isUp2 && <DustPuff pos={[2.5, 0.2, 2.7]} progress={clamp01((localFrame - 20) / 90)} />}
        </group>
      )}

      {shot.hasParking && (
        <group position={[0, 0, 4.4]}>
          <mesh
            position={[0, 2.35, 0]}
            scale={[Math.max(0.01, smootherstep(parkProgress * 1.4)), 1, 1]}
            castShadow
          >
            <boxGeometry args={[8.2, 0.18, 3.2]} />
            <meshStandardMaterial color="#4a5d70" />
          </mesh>
          {[-3.8, 3.8].map((px, i) => (
            <mesh key={i} position={[px, 1.18, 1.3]}>
              <boxGeometry args={[0.18, 2.35, 0.18]} />
              <meshStandardMaterial color="#2f3b47" />
            </mesh>
          ))}
          {[-2.8, -1.8, -0.8, 0.8, 1.8, 2.8].map((mx, i) => {
            const mp = easeOutBack((localFrame - 40 - i * 10) / 22);
            const show = !isUp3 || mp > 0;
            if (!show) return null;
            return (
              <mesh key={i} position={[mx, 0.55, 0.4]} scale={[1, isUp3 ? mp : 1, 1]}>
                <boxGeometry args={[0.45, 0.9, 1.35]} />
                <meshStandardMaterial color={i % 2 === 0 ? '#e03131' : '#1971c2'} />
              </mesh>
            );
          })}
          <mesh position={[-4.5, 0.75, 1.6]}>
            <boxGeometry args={[0.32, 1.5, 0.32]} />
            <meshStandardMaterial color="#2b8a3e" />
          </mesh>
        </group>
      )}

      {shot.hasLaundry && (
        <group position={[5.3, 0, 1.3]} scale={[1, Math.max(0.01, easeOutBack(laundryProgress)), 1]}>
          <mesh position={[0, 1.15, 0]} castShadow>
            <boxGeometry args={[2.0, 2.3, 1.5]} />
            <meshStandardMaterial color="#7da2c4" />
          </mesh>
          <DiegeticLabel
            text="LAUNDRY & F&B"
            position={[0, 2.9, 0]}
            bg="#e7f5ff"
            scale={[2.6, 0.65, 1]}
          />
        </group>
      )}

      {shot.id === 'masalah_1' && (
        <>
          <BeanHeadChar
            position={[-2.4 + Math.sin(frame * 0.08) * 0.35, 0, 3.6]}
            shirtColor="#ff6b6b"
            icon="sweat"
            frame={frame}
          />
          <BeanHeadChar
            position={[-1.1, 0, 4.1]}
            shirtColor="#ffd43b"
            icon="question"
            frame={frame}
            phase={1.5}
          />
        </>
      )}
      {isUp1 && (
        <BeanHeadChar position={[0, 0, walkerZ]} shirtColor="#51cf66" frame={frame} />
      )}
      {isUp2 && (
        <>
          <BeanHeadChar position={[-3.2, 0, 3.8]} shirtColor="#fab005" hardhat frame={frame} />
          <BeanHeadChar position={[3.2, 0, 3.8]} shirtColor="#fab005" hardhat frame={frame} phase={1.2} />
        </>
      )}
      {isUp3 && (
        <>
          <BeanHeadChar position={[-5.2, 0, 3.8]} shirtColor="#e8590c" icon="angry" frame={frame} />
          <BeanHeadChar position={[-4.1, 0, gateWalkZ]} shirtColor="#339af0" frame={frame} phase={1} />
        </>
      )}
      {isUp4 && (
        <>
          <BeanHeadChar
            position={[laundryWalkX, 0, 3.3]}
            shirtColor="#cc5de8"
            icon="laundry"
            frame={frame}
          />
          <BeanHeadChar
            position={[4.2, 0, 3.8]}
            shirtColor="#20c997"
            icon="bag"
            frame={frame}
            phase={1.8}
          />
        </>
      )}
    </group>
  );
};

const DiagramStage: React.FC<{ shot: ShotDef; localFrame: number }> = ({ shot, localFrame }) => {
  const t = Math.min(1, localFrame / 90);

  if (shot.mode === 'diagram_slice') {
    const netHeight = 4.8 - 2.4 * smootherstep(t);
    const cutHeight = 2.4 * smootherstep(t);
    return (
      <group>
        <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
          <planeGeometry args={[40, 40]} />
          <meshStandardMaterial color="#ecebe4" />
        </mesh>
        <mesh position={[-1.6, netHeight / 2, 0]} castShadow>
          <boxGeometry args={[2.2, Math.max(0.2, netHeight), 2.2]} />
          <meshStandardMaterial color="#2b8a3e" />
        </mesh>
        <DiegeticLabel
          text="BERSIH 24 JT"
          position={[-1.6, netHeight + 0.85, 0]}
          bg="#d3f9d8"
          scale={[2.6, 0.72, 1]}
        />
        <mesh position={[1.8, cutHeight / 2, 0]} castShadow>
          <boxGeometry args={[2.2, Math.max(0.1, cutHeight), 2.2]} />
          <meshStandardMaterial color="#c94a38" />
        </mesh>
        <DiegeticLabel
          text="BIAYA -24 JT"
          position={[1.8, cutHeight + 0.85, 0]}
          bg="#ffe3e3"
          scale={[2.6, 0.72, 1]}
        />
      </group>
    );
  }

  if (shot.mode === 'diagram_bep') {
    const stackHeight = 5.0 * smootherstep(t);
    return (
      <group>
        <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
          <planeGeometry args={[40, 40]} />
          <meshStandardMaterial color="#ecebe4" />
        </mesh>
        <mesh position={[-1.9, 2.5, 0]} castShadow>
          <boxGeometry args={[2.2, 5.0, 2.2]} />
          <meshStandardMaterial color="#3b5b7a" />
        </mesh>
        <DiegeticLabel text="MODAL 1,5 M" position={[-1.9, 5.85, 0]} bg="#e7f5ff" />
        <mesh position={[1.9, stackHeight / 2, 0]} castShadow>
          <boxGeometry args={[2.2, Math.max(0.1, stackHeight), 2.2]} />
          <meshStandardMaterial color="#e6a23c" />
        </mesh>
        <DiegeticLabel
          text="THN 1 - 5"
          position={[1.9, stackHeight + 0.85, 0]}
          bg="#fff3bf"
        />
      </group>
    );
  }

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
        <DiegeticLabel text="BIAYA 24 JT" position={[-3.2, 2.25, 0]} bg="#ffe3e3" scale={[2.5, 0.7, 1]} />
        <mesh position={[3.2, 0.85, 0]}>
          <boxGeometry args={[1.6, 1.4, 1.6]} />
          <meshStandardMaterial color="#2b8a3e" />
        </mesh>
        <DiegeticLabel text="LAUNDRY 24 JT" position={[3.2, 2.25, 0]} bg="#d3f9d8" scale={[2.7, 0.7, 1]} />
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
  const p = clamp01(localFrame / (shot.end - shot.start));

  let camPos: [number, number, number] = [0, 5.2, 22 - p * 2.5];
  let camTarget: [number, number, number] = [0, 2.2, 0];

  if (shot.id === 'modal_awal') {
    camPos = [Math.sin(p * 0.6) * 2.0, 4.6, 22 - p * 3.0];
    camTarget = [0, 2.0, 0];
  } else if (shot.id === 'masalah_1' || shot.id === 'upgrade_1') {
    camPos = [3.5 - p * 2.5, 16.5 - p * 1.5, 14.5 - p * 1.5];
    camTarget = [0, 1.2, 0.5];
  } else if (shot.id === 'upgrade_2') {
    camPos = [-3.0 + p * 6.0, 2.6 + p * 1.2, 23 - p * 2.0];
    camTarget = [0, 3.6, 0];
  } else if (shot.id === 'masalah_3_parkir') {
    camPos = [-2.5 + p * 4.5, 4.2, 21.5 - p * 2.5];
    camTarget = [0, 2.0, 3.2];
  } else if (shot.id === 'upgrade_4_laundry') {
    camPos = [8.5 - p * 2.5, 4.5, 16.5 - p * 2.5];
    camTarget = [2.8, 1.8, 1.8];
  } else if (shot.mode !== 'kos') {
    camPos = [Math.sin(p * 0.5) * 1.2, 4.8, 15.5 - p * 1.5];
    camTarget = [0, 2.8, 0];
  }

  return (
    <div style={{ position: 'relative', width, height, backgroundColor: preset.horizon }}>
      <ThreeCanvas
        width={width}
        height={height}
        shadows
        camera={{ fov: 40, position: camPos, near: 0.1, far: 300 }}
      >
        <CameraRig pos={camPos} target={camTarget} />
        <color attach="background" args={[preset.horizon]} />
        <fog attach="fog" args={[preset.fog.color, preset.fog.near, preset.fog.far]} />
        <ambientLight intensity={preset.ambient} />
        <hemisphereLight args={[preset.hemi.sky, preset.hemi.ground, preset.hemi.intensity]} />
        <directionalLight
          position={preset.sun.position}
          intensity={preset.sun.intensity}
          color={preset.sun.color}
          castShadow
        />
        {shot.mode === 'kos' ? (
          <KosBuilding shot={shot} localFrame={localFrame} frame={frame} />
        ) : (
          <DiagramStage shot={shot} localFrame={localFrame} />
        )}
      </ThreeCanvas>

      <HudOverlay shot={shot} />
    </div>
  );
};
