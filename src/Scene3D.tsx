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
        continueRender(handle);
      }
    );
  }, [filename]);

  return scene;
};

const useOptionalTexture = (filename: string) => {
  const [texture, setTexture] = useState<THREE.Texture | null>(null);

  useEffect(() => {
    const handle = delayRender(`Memuat gambar ${filename}`);
    const loader = new THREE.TextureLoader();

    loader.load(
      staticFile(filename),
      (tex) => {
        tex.colorSpace = THREE.SRGBColorSpace;
        setTexture(tex);
        continueRender(handle);
      },
      undefined,
      () => {
        continueRender(handle);
      }
    );
  }, [filename]);

  return texture;
};

const CameraRig: React.FC<{ frame: number; durationInFrames: number }> = ({
  frame,
  durationInFrames,
}) => {
  const camera = useThree((state) => state.camera);
  const clashFrame = Math.floor(durationInFrames * 0.45);
  const shakeDuration = Math.max(12, Math.floor(durationInFrames * 0.08));

  const camZ = interpolate(
    frame,
    [0, clashFrame, durationInFrames],
    [8.8, 5.2, 6.4],
    { extrapolateRight: 'clamp' }
  );

  // Kamera mengorbit perlahan selama pertarungan berlangsung
  const orbitX = Math.sin((frame / durationInFrames) * Math.PI * 2) * 1.4;

  // Getaran kamera saat puncak benturan energi
  const isClashing = frame >= clashFrame && frame <= clashFrame + shakeDuration;
  const shakeX = isClashing ? Math.sin(frame * 2.8) * 0.16 : 0;
  const shakeY = isClashing ? Math.cos(frame * 3.4) * 0.16 : 0;

  camera.position.set(orbitX + shakeX, 1.35 + shakeY, camZ);
  camera.lookAt(0, 1.1, 0);
  return null;
};

const BattleArena: React.FC<{
  frame: number;
  fps: number;
  durationInFrames: number;
}> = ({ frame, fps, durationInFrames }) => {
  const luffyModel = useOptionalGLTF('luffy.glb');
  const narutoModel = useOptionalGLTF('naruto.glb');

  // Opsional: gambar latar & karakter di dalam arena 3D
  const battleBackdrop = useOptionalTexture('battle-scene.jpg');
  const luffyCard = useOptionalTexture('luffy.png');
  const narutoCard = useOptionalTexture('naruto.png');

  const clashFrame = Math.floor(durationInFrames * 0.45);

  // Fase melesat menuju titik tengah
  const dashProgress = interpolate(frame, [0, clashFrame], [0, 1], {
    extrapolateRight: 'clamp',
  });

  // Gerakan adu serangan berulang setelah benturan pertama
  const battlePulse =
    frame > clashFrame ? Math.sin((frame - clashFrame) * 0.18) * 0.25 : 0;

  const recoil =
    frame > clashFrame
      ? spring({
          frame: frame - clashFrame,
          fps,
          config: { damping: 10, stiffness: 120 },
        }) *
          0.35 +
        battlePulse
      : 0;

  const luffyX = interpolate(dashProgress, [0, 1], [-4.4, -0.95]) - recoil;
  const narutoX = interpolate(dashProgress, [0, 1], [4.4, 0.95]) + recoil;
  const jumpY =
    Math.sin(dashProgress * Math.PI) * 0.9 +
    0.45 +
    Math.abs(Math.sin(frame * 0.08)) * 0.15;

  // Gelombang kejut berulang saat benturan energi
  const clashCycle = frame >= clashFrame ? (frame - clashFrame) % 45 : 0;
  const clashScale =
    frame >= clashFrame
      ? interpolate(clashCycle, [0, 44], [0.25, 3.8], {
          extrapolateRight: 'clamp',
        })
      : 0.001;
  const clashOpacity =
    frame >= clashFrame
      ? interpolate(clashCycle, [0, 15, 44], [0.95, 0.65, 0], {
          extrapolateRight: 'clamp',
        })
      : 0;

  return (
    <>
      <CameraRig frame={frame} durationInFrames={durationInFrames} />

      {/* Pencahayaan sinematik */}
      <ambientLight intensity={0.8} />
      <directionalLight position={[0, 10, 6]} intensity={2.2} color="#ffd8a8" />
      <pointLight position={[-2.5, 2, 2]} intensity={3.2} color="#ef4444" />
      <pointLight position={[2.5, 2, 2]} intensity={3.2} color="#38bdf8" />

      {/* Layar latar pertarungan 3D di belakang arena */}
      {battleBackdrop && (
        <mesh position={[0, 2.4, -5.5]}>
          <planeGeometry args={[16, 9]} />
          <meshBasicMaterial map={battleBackdrop} />
        </mesh>
      )}

      {/* Lantai arena berbatu */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.2, 0]}>
        <circleGeometry args={[14, 48]} />
        <meshStandardMaterial color="#1e1b18" roughness={0.9} />
      </mesh>

      {/* Karakter Luffy (Kiri - Aura Haki Merah) */}
      <group position={[luffyX, jumpY, 0]} rotation={[0, Math.PI / 2, -0.2]}>
        {luffyModel ? (
          <primitive object={luffyModel} scale={1.1} />
        ) : luffyCard ? (
          <mesh rotation={[0, -Math.PI / 2, 0]}>
            <planeGeometry args={[1.8, 2.2]} />
            <meshBasicMaterial map={luffyCard} transparent side={THREE.DoubleSide} />
          </mesh>
        ) : (
          <mesh>
            <capsuleGeometry args={[0.38, 1.0, 12, 24]} />
            <meshStandardMaterial color="#dc2626" emissive="#7f1d1d" roughness={0.3} />
          </mesh>
        )}
        {/* Aura pukulan Haki */}
        <mesh position={[0, 0.2, 0.75]}>
          <sphereGeometry args={[0.34, 24, 24]} />
          <meshStandardMaterial
            color="#f97316"
            emissive="#ef4444"
            emissiveIntensity={2.6}
          />
        </mesh>
      </group>

      {/* Karakter Naruto (Kanan - Rasengan Biru) */}
      <group position={[narutoX, jumpY, 0]} rotation={[0, -Math.PI / 2, 0.2]}>
        {narutoModel ? (
          <primitive object={narutoModel} scale={1.1} />
        ) : narutoCard ? (
          <mesh rotation={[0, Math.PI / 2, 0]}>
            <planeGeometry args={[1.8, 2.2]} />
            <meshBasicMaterial map={narutoCard} transparent side={THREE.DoubleSide} />
          </mesh>
        ) : (
          <mesh>
            <capsuleGeometry args={[0.38, 1.0, 12, 24]} />
            <meshStandardMaterial color="#f97316" emissive="#9a3412" roughness={0.3} />
          </mesh>
        )}
        {/* Bola Rasengan berputar */}
        <mesh position={[0, 0.2, 0.75]} rotation={[0, frame * 0.45, 0]}>
          <sphereGeometry args={[0.36, 24, 24]} />
          <meshStandardMaterial
            color="#7dd3fc"
            emissive="#0284c7"
            emissiveIntensity={3.2}
          />
        </mesh>
      </group>

      {/* Cincin gelombang kejut benturan Haki & Rasengan */}
      <mesh position={[0, jumpY + 0.2, 0]} scale={clashScale}>
        <torusGeometry args={[0.85, 0.06, 16, 64]} />
        <meshBasicMaterial color="#fef08a" transparent opacity={clashOpacity} />
      </mesh>
    </>
  );
};

export const BattleScene3D: React.FC = () => {
  const frame = useCurrentFrame();
  const { width, height, fps, durationInFrames } = useVideoConfig();

  return (
    <AbsoluteFill style={{ backgroundColor: '#141118' }}>
      <ThreeCanvas
        width={width}
        height={height}
        camera={{ position: [0, 1.35, 8.8], fov: 45 }}
      >
        <BattleArena
          frame={frame}
          fps={fps}
          durationInFrames={durationInFrames}
        />
      </ThreeCanvas>
    </AbsoluteFill>
  );
};
