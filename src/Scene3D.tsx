import React from 'react';
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { ThreeCanvas } from '@remotion/three';

interface AnimatedTorusProps {
  frame: number;
  fps: number;
}

const AnimatedTorus: React.FC<AnimatedTorusProps> = ({ frame, fps }) => {
  // Efek membal saat objek muncul di awal video
  const scale = spring({
    frame,
    fps,
    config: { damping: 12, stiffness: 100 },
  });

  // Rotasi 360 derajat penuh selama 150 frame
  const rotationY = interpolate(frame, [0, 150], [0, Math.PI * 2]);
  const rotationX = interpolate(frame, [0, 150], [0.2, Math.PI]);

  // Gerakan mengambang halus naik-turun
  const floatY = Math.sin(frame / 12) * 0.25;

  return (
    <mesh
      scale={scale}
      position={[0, floatY, 0]}
      rotation={[rotationX, rotationY, 0]}
    >
      <torusKnotGeometry args={[1, 0.32, 180, 32]} />
      <meshStandardMaterial
        color="#38bdf8"
        metalness={0.75}
        roughness={0.2}
      />
    </mesh>
  );
};

export const Scene3D: React.FC = () => {
  const frame = useCurrentFrame();
  const { width, height, fps } = useVideoConfig();

  return (
    <AbsoluteFill style={{ backgroundColor: '#090d16' }}>
      <ThreeCanvas
        width={width}
        height={height}
        camera={{ position: [0, 0, 5.5], fov: 45 }}
      >
        <ambientLight intensity={0.6} />
        <directionalLight position={[5, 8, 5]} intensity={2.2} color="#ffffff" />
        <pointLight position={[-5, -4, 3]} intensity={1.5} color="#a855f7" />

        <AnimatedTorus frame={frame} fps={fps} />
      </ThreeCanvas>
    </AbsoluteFill>
  );
};
