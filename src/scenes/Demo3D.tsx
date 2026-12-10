import React from 'react';
import {AbsoluteFill, spring, interpolate, useCurrentFrame, useVideoConfig, Easing} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import {useThree} from '@react-three/fiber';
import type {Demo3DProps, VideoFormat} from './props';

/* -------------------------------------------------------------------------- */
/*  3D scene                                                                   */
/* -------------------------------------------------------------------------- */

/**
 * Camera movement. Remotion's three integration renders one frame at a time, so
 * the camera is positioned from the current frame instead of a rAF loop.
 */
const CameraRig: React.FC<{progress: number}> = ({progress}) => {
  const {camera} = useThree();
  const eased = Easing.inOut(Easing.ease)(progress);
  camera.position.set(
    Math.sin(eased * Math.PI * 1.1) * 2.4,
    0.9 + Math.sin(eased * Math.PI * 2) * 0.45,
    7.6 - eased * 2.0,
  );
  camera.lookAt(0, 0, 0);
  return null;
};

const Core: React.FC<{frame: number; accent: string; seed: number}> = ({frame, accent, seed}) => {
  const spin = frame / 90 + seed;
  return (
    <group rotation={[0, spin, 0]}>
      <mesh rotation={[0.6 + spin * 0.4, spin * 0.6, 0]}>
        <torusKnotGeometry args={[1.15, 0.34, 200, 32, 2, 3]} />
        <meshStandardMaterial
          color={accent}
          metalness={0.85}
          roughness={0.22}
          emissive={accent}
          emissiveIntensity={0.28}
        />
      </mesh>
      <mesh scale={0.62} rotation={[-spin * 1.3, spin, 0]}>
        <icosahedronGeometry args={[1.15, 0]} />
        <meshStandardMaterial color="#ffffff" metalness={0.4} roughness={0.35} wireframe />
      </mesh>
    </group>
  );
};

const Satellites: React.FC<{frame: number; accent: string; seed: number}> = ({frame, accent, seed}) => {
  const count = 6;
  return (
    <group>
      {new Array(count).fill(0).map((_, i) => {
        const angle = (i / count) * Math.PI * 2 + frame / 70 + seed;
        const radius = 2.9 + Math.sin(i * 1.7 + seed) * 0.35;
        const size = 0.09 + (i % 3) * 0.035;
        return (
          <mesh
            key={i}
            position={[Math.cos(angle) * radius, Math.sin(angle * 1.6 + seed) * 0.7, Math.sin(angle) * radius]}
          >
            <sphereGeometry args={[size, 24, 24]} />
            <meshStandardMaterial color={accent} emissive={accent} emissiveIntensity={1} roughness={0.5} />
          </mesh>
        );
      })}
    </group>
  );
};

/* -------------------------------------------------------------------------- */
/*  2D overlay                                                                 */
/* -------------------------------------------------------------------------- */

const Overlay: React.FC<{
  title: string;
  subtitle: string;
  accent: string;
  format: VideoFormat;
}> = ({title, subtitle, accent, format}) => {
  const frame = useCurrentFrame();
  const {fps, durationInFrames, height} = useVideoConfig();

  // Everything is sized relative to a 1080px tall frame, so portrait and square
  // renders keep the same proportions.
  const unit = height / 1080;

  const appear = spring({frame, fps, config: {damping: 200}, durationInFrames: 26});
  const fadeOut = interpolate(frame, [durationInFrames - 22, durationInFrames - 1], [1, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const progress = interpolate(frame, [0, Math.max(1, durationInFrames - 1)], [0, 1]);

  const pad = 90 * unit;
  const centered = format === 'portrait' || format === 'square';

  return (
    <AbsoluteFill style={{opacity: fadeOut}}>
      {/* vignette */}
      <AbsoluteFill
        style={{
          background: 'radial-gradient(circle at 50% 45%, rgba(0,0,0,0) 35%, rgba(0,0,0,0.55) 100%)',
        }}
      />

      <div
        style={{
          position: 'absolute',
          left: pad,
          right: pad,
          bottom: pad,
          display: 'flex',
          flexDirection: 'column',
          alignItems: centered ? 'center' : 'flex-start',
          textAlign: centered ? 'center' : 'left',
          transform: `translateY(${(1 - appear) * 40}px)`,
          opacity: appear,
          fontFamily: 'system-ui, -apple-system, "Segoe UI", Roboto, sans-serif',
        }}
      >
        <div
          style={{
            fontSize: 26 * unit,
            letterSpacing: 8 * unit,
            textTransform: 'uppercase',
            color: accent,
            marginBottom: 14 * unit,
            opacity: 0.9,
          }}
        >
          three.js · remotion
        </div>
        <div
          style={{
            fontSize: (centered ? 96 : 132) * unit,
            fontWeight: 800,
            lineHeight: 1,
            color: '#ffffff',
            letterSpacing: -2 * unit,
          }}
        >
          {title}
        </div>
        <div
          style={{
            fontSize: 34 * unit,
            color: 'rgba(255,255,255,0.72)',
            marginTop: 20 * unit,
            fontWeight: 400,
          }}
        >
          {subtitle}
        </div>
      </div>

      {/* progress line */}
      <div
        style={{
          position: 'absolute',
          left: pad,
          right: pad,
          bottom: pad * 0.42,
          height: 3 * unit,
          backgroundColor: 'rgba(255,255,255,0.14)',
          borderRadius: 99,
          overflow: 'hidden',
        }}
      >
        <div
          style={{
            width: `${progress * 100}%`,
            height: '100%',
            backgroundColor: accent,
            boxShadow: `0 0 ${18 * unit}px ${accent}`,
          }}
        />
      </div>
    </AbsoluteFill>
  );
};

/* -------------------------------------------------------------------------- */
/*  Composition                                                                */
/* -------------------------------------------------------------------------- */

export const Demo3D: React.FC<Demo3DProps> = ({title, subtitle, accent, background, format, seed}) => {
  const frame = useCurrentFrame();
  const {width, height, durationInFrames} = useVideoConfig();
  const progress = interpolate(frame, [0, Math.max(1, durationInFrames - 1)], [0, 1]);

  return (
    <AbsoluteFill style={{backgroundColor: background}}>
      <ThreeCanvas
        width={width}
        height={height}
        camera={{fov: 45, near: 0.1, far: 100, position: [0, 0, 7.6]}}
        style={{backgroundColor: background}}
      >
        <CameraRig progress={progress} />

        <ambientLight intensity={0.3} />
        <directionalLight position={[4, 6, 5]} intensity={2.4} color="#ffffff" />
        <pointLight position={[-4, -1, 3]} intensity={60} color={accent} distance={22} decay={2} />
        <pointLight position={[4, 2, -4]} intensity={40} color="#ff4d9d" distance={22} decay={2} />

        {/* In portrait the headline sits in the lower third, so lift the object
            out of its way. */}
        <group
          position={[0, format === 'portrait' ? 1.15 : format === 'square' ? 0.55 : 0, 0]}
          scale={format === 'landscape' ? 1 : 0.92}
        >
          <Core frame={frame} accent={accent} seed={seed} />
          <Satellites frame={frame} accent={accent} seed={seed} />
        </group>
        <gridHelper args={[26, 52, '#3a4a66', '#1d2636']} position={[0, -2.4, 0]} />
      </ThreeCanvas>

      <Overlay title={title} subtitle={subtitle} accent={accent} format={format} />
    </AbsoluteFill>
  );
};
