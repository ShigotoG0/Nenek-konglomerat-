import React, { useEffect, useState } from 'react';
import {
  AbsoluteFill,
  continueRender,
  delayRender,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import { ThreeCanvas } from '@remotion/three';
import { useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';

const useOptionalGLTF = (filename: string) => {
  const [scene, setScene] = useState<THREE.Group | null>(null);

  useEffect(() => {
    const handle = delayRender(`Memuat model ${filename}`);
    const loader = new GLTFLoader();

    loader.load(
      staticFile(filename),
      (gltf) => {
        setScene(gltf.scene);
        continueRender(handle);
      },
      undefined,
      () => {
        // Tetap lanjut render memakai siluet energi 3D jika file .glb belum ada
        continueRender(handle);
      }
    );
  }, [filename]);

  return scene;
};

const CameraRig: React.FC<{ frame: number }> = ({ frame }) => {
  const camera = useThree((state) => state.camera);

  const camZ = interpolate(frame, [0, 75, 150], [8.5, 5.2, 6.2], {
    extrapolateRight: 'clamp',
  });

  // Efek getaran kamera saat benturan terjadi di frame 75
  const shakeX = frame >= 75 && frame <= 98 ? Math.sin(frame * 2.8) * 0.14 : 0;
  const shakeY = frame >= 75 && frame <= 98 ? Math.cos(frame * 3.4) * 0.14 : 0;

  camera.position.set(shakeX, 1.3 + shakeY, camZ);
  camera.lookAt(0, 1.1, 0);
  return null;
};

const BattleArena: React.FC<{ frame: number; fps: number }> = ({ frame, fps }) => {
  const luffyModel = useOptionalGLTF('luffy.glb');
  const narutoModel = useOptionalGLTF('naruto.glb');

  // Kedua petarung melesat dari sisi berlawanan dan bertemu di tengah pada frame 75
  const dashProgress = interpolate(frame, [0, 75], [0, 1], {
    extrapolateRight: 'clamp',
  });
  const recoil =
    frame > 75
      ? spring({
          frame: frame - 75,
          fps,
          config: { damping: 10, stiffness: 120 },
        }) * 0.35
      : 0;

  const luffyX = interpolate(dashProgress, [0, 1], [-4.2, -0.95]) - recoil;
  const narutoX = interpolate(dashProgress, [0, 1], [4.2, 0.95]) + recoil;
  const jumpY = Math.sin(dashProgress * Math.PI) * 0.9 + 0.4;

  // Gelombang kejut benturan di titik tengah
  const clashScale =
    frame >= 75
      ? interpolate(frame, [75, 115, 150], [0.2, 3.2, 4.0], {
          extrapolateRight: 'clamp',
        })
      : 0.001;
  const clashOpacity =
    frame >= 75
      ? interpolate(frame, [75, 90, 150], [0.95, 0.7, 0], {
          extrapolateRight: 'clamp',
        })
      : 0;

  return (
    <>
      <CameraRig frame={frame} />

      {/* Pencahayaan dramatis senja */}
      <ambientLight intensity={0.7} />
      <directionalLight position={[0, 10, 6]} intensity={2.2} color="#ffd8a8" />
      <pointLight position={[-2.5, 2, 2]} intensity={3.0} color="#ef4444" />
      <pointLight position={[2.5, 2, 2]} intensity={3.0} color="#38bdf8" />

      {/* Lantai arena berbatu */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.2, 0]}>
        <circleGeometry args={[14, 48]} />
        <meshStandardMaterial color="#1e1b18" roughness={0.9} />
      </mesh>

      {/* Karakter Luffy (Kiri - Aura Haki Merah) */}
      <group position={[luffyX, jumpY, 0]} rotation={[0, Math.PI / 2, -0.2]}>
        {luffyModel ? (
          <primitive object={luffyModel} scale={1.1} />
        ) : (
          <mesh>
            <capsuleGeometry args={[0.38, 1.0, 12, 24]} />
            <meshStandardMaterial color="#dc2626" emissive="#7f1d1d" roughness={0.3} />
          </mesh>
        )}
        {/* Aura pukulan Haki di tangan depan */}
        <mesh position={[0, 0.2, 0.75]}>
          <sphereGeometry args={[0.32, 24, 24]} />
          <meshStandardMaterial
            color="#f97316"
            emissive="#ef4444"
            emissiveIntensity={2.5}
          />
        </mesh>
      </group>

      {/* Karakter Naruto (Kanan - Rasengan Biru) */}
      <group position={[narutoX, jumpY, 0]} rotation={[0, -Math.PI / 2, 0.2]}>
        {narutoModel ? (
          <primitive object={narutoModel} scale={1.1} />
        ) : (
          <mesh>
            <capsuleGeometry args={[0.38, 1.0, 12, 24]} />
            <meshStandardMaterial color="#f97316" emissive="#9a3412" roughness={0.3} />
          </mesh>
        )}
        {/* Bola Rasengan berputar di tangan depan */}
        <mesh position={[0, 0.2, 0.75]} rotation={[0, frame * 0.4, 0]}>
          <sphereGeometry args={[0.34, 24, 24]} />
          <meshStandardMaterial
            color="#7dd3fc"
            emissive="#0284c7"
            emissiveIntensity={3.0}
          />
        </mesh>
      </group>

      {/* Cincin gelombang kejut saat Haki & Rasengan beradu */}
      <mesh position={[0, jumpY + 0.2, 0]} scale={clashScale}>
        <torusGeometry args={[0.8, 0.06, 16, 64]} />
        <meshBasicMaterial color="#fef08a" transparent opacity={clashOpacity} />
      </mesh>
    </>
  );
};

export const BattleScene3D: React.FC = () => {
  const frame = useCurrentFrame();
  const { width, height, fps } = useVideoConfig();

  return (
    <AbsoluteFill style={{ backgroundColor: '#141118' }}>
      <ThreeCanvas
        width={width}
        height={height}
        camera={{ position: [0, 1.3, 8.5], fov: 45 }}
      >
        <BattleArena frame={frame} fps={fps} />
      </ThreeCanvas>
    </AbsoluteFill>
  );
};
