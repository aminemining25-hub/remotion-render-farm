import React from 'react';
import {AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import {Quaternion, Vector3} from 'three';

type Props = {durationInFrames: number; fps: number};
type V3 = [number, number, number];

const beats = [
  {start: 0, end: 5, g: '1G', title: 'MEET PIP', line: 'A stickman with noodle strength.', test: 'BASELINE'},
  {start: 5, end: 10, g: '2G', title: 'THE GRAVITY GOES UP', line: 'Every squat gets heavier.', test: 'SQUAT: 20 REPS'},
  {start: 10, end: 15, g: '5G', title: 'TRAIN. BREATHE. REPEAT.', line: 'Pip shakes, then stands tall.', test: 'POWER BUILDING'},
  {start: 15, end: 21, g: '10G', title: 'SPEED TEST', line: 'Before: 12 m/s. After: 30 m/s.', test: '12  →  30 m/s'},
  {start: 21, end: 27, g: '10G', title: 'JUMP TEST', line: 'One metre becomes twelve.', test: '1 m  →  12 m'},
  {start: 27, end: 34, g: '20G', title: 'FINAL REP', line: 'One breath. One huge jump.', test: 'POWER: MAX'},
  {start: 34, end: 40, g: '20G', title: 'LANDING TEST?', line: 'Let’s call that tomorrow.', test: 'TO BE CONTINUED'},
];

const CylinderBetween: React.FC<{a: V3; b: V3; radius: number; color: string}> = ({a, b, radius, color}) => {
  const mid: V3 = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2];
  const dx = b[0] - a[0], dy = b[1] - a[1], dz = b[2] - a[2];
  const length = Math.sqrt(dx * dx + dy * dy + dz * dz);
  const quaternion = React.useMemo(() => {
    const direction = new Vector3(dx, dy, dz).normalize();
    return new Quaternion().setFromUnitVectors(new Vector3(0, 1, 0), direction);
  }, [dx, dy, dz]);
  return <mesh position={mid} quaternion={quaternion}><cylinderGeometry args={[radius, radius, length, 10]} /><meshStandardMaterial color={color} roughness={0.6} /></mesh>;
};

const Stickman: React.FC<{x: number; y: number; pose: 'stand' | 'squat' | 'run' | 'jump' | 'strain'; glow: string; frame: number}> = ({x, y, pose, glow, frame}) => {
  const wobble = pose === 'strain' ? Math.sin(frame * 0.5) * 0.05 : 0;
  const run = pose === 'run' ? Math.sin(frame * 0.55) * 0.4 : 0;
  const jump = pose === 'jump' ? Math.sin(frame * 0.08) * 0.15 : 0;
  const head: V3 = [x, y + 1.78 + jump, 0];
  const neck: V3 = [x, y + 1.42 + jump, 0];
  const hip: V3 = [x + wobble, y + (pose === 'squat' ? 0.75 : 0.92) + jump, 0];
  const armAngle = pose === 'run' ? run : pose === 'jump' ? -0.52 : pose === 'squat' ? 0.36 : 0;
  const lShoulder: V3 = [x - 0.02, y + 1.32 + jump, 0];
  const rShoulder: V3 = [x + 0.02, y + 1.32 + jump, 0];
  const lHand: V3 = [x - 0.5 - armAngle, y + 1.53 + jump, 0];
  const rHand: V3 = [x + 0.5 + armAngle, y + 1.53 + jump, 0];
  const kneeY = pose === 'squat' || pose === 'strain' ? y + 0.38 : y + 0.48;
  const lKnee: V3 = [x - 0.24 - run * 0.3, kneeY + jump, 0];
  const rKnee: V3 = [x + 0.24 + run * 0.3, kneeY + jump, 0];
  const footY = y + 0.05;
  const lFoot: V3 = [x - 0.42 - run * 0.45, footY + jump, 0];
  const rFoot: V3 = [x + 0.42 + run * 0.45, footY + jump, 0];
  const limbs = [[neck, hip], [lShoulder, lHand], [rShoulder, rHand], [hip, lKnee], [lKnee, lFoot], [hip, rKnee], [rKnee, rFoot]] as [V3, V3][];
  return <group>
    {limbs.map(([a, b], i) => <CylinderBetween key={i} a={a} b={b} radius={i === 0 ? 0.075 : 0.055} color="#171a27" />)}
    <mesh position={head}><sphereGeometry args={[0.27, 24, 18]} /><meshStandardMaterial color="#fff8e7" emissive={glow} emissiveIntensity={0.18} /></mesh>
    <mesh position={[x - 0.09, head[1] + 0.02, 0.23]}><sphereGeometry args={[0.025, 10, 8]} /><meshBasicMaterial color="#171a27" /></mesh>
    <mesh position={[x + 0.09, head[1] + 0.02, 0.23]}><sphereGeometry args={[0.025, 10, 8]} /><meshBasicMaterial color="#171a27" /></mesh>
    <mesh position={[x, head[1] - 0.09, 0.23]}><torusGeometry args={[0.055, 0.012, 6, 12, Math.PI]} /><meshBasicMaterial color="#171a27" /></mesh>
    <mesh position={[x, y + 1.16 + jump, 0]}><sphereGeometry args={[0.13, 16, 12]} /><meshStandardMaterial color={glow} emissive={glow} emissiveIntensity={0.7} /></mesh>
  </group>;
};

const Chamber: React.FC<{frame: number; fps: number}> = ({frame, fps}) => {
  const sec = frame / fps;
  const beat = beats.find((b) => sec >= b.start && sec < b.end) ?? beats[beats.length - 1];
  const glow = sec < 5 ? '#40d8ff' : sec < 10 ? '#ffc84a' : sec < 15 ? '#ff9248' : sec < 27 ? '#ff567e' : '#c06bff';
  const isRun = sec >= 15 && sec < 21;
  const isJump = sec >= 21 && sec < 34;
  const isSquat = sec >= 5 && sec < 10;
  const isStrain = sec >= 10 && sec < 15;
  const jumpHeight = sec >= 21 && sec < 27 ? interpolate(sec, [21, 22.5, 25.5, 27], [0, 12, 12, 0]) : sec >= 27 && sec < 34 ? interpolate(sec, [27, 29, 32, 34], [0, 28, 28, 0]) : 0;
  // Chamber height is a stylized scale: about eighteen displayed metres per
  // world unit, keeping the full stickman visible in the portrait camera.
  // Cap the 20G jump at the padded roof for a readable ceiling-bonk gag.
  const visualJumpHeight = Math.min(jumpHeight / 18, 1.5);
  const speed = isRun ? interpolate(sec, [15, 17, 20.5], [12, 30, 30]) : 0;
  const x = isRun ? interpolate(sec, [15, 21], [-1.5, 1.5]) : 0;
  const pose = isJump ? 'jump' : isRun ? 'run' : isSquat ? 'squat' : isStrain ? 'strain' : 'stand';
  return <>
    <color attach="background" args={['#11182b']} />
    <fog attach="fog" args={['#11182b', 10, 28]} />
    <ambientLight intensity={1.3} />
    <directionalLight position={[3, 8, 6]} intensity={2.4} color="#e6f6ff" />
    <pointLight position={[0, 3, -3]} intensity={55} color={glow} distance={15} />
    <mesh position={[0, -0.15, -1]}><boxGeometry args={[9, 0.25, 6]} /><meshStandardMaterial color="#26334b" metalness={0.25} roughness={0.7} /></mesh>
    {[-4.2, 4.2].map((wallX) => <mesh key={wallX} position={[wallX, 2.5, -1.4]}><boxGeometry args={[0.22, 5.3, 3]} /><meshStandardMaterial color="#34435e" metalness={0.35} roughness={0.45} emissive={glow} emissiveIntensity={0.06} /></mesh>)}
    {[0, 1, 2, 3, 4, 5, 6].map((i) => <mesh key={i} position={[0, 0.02 + i * 0.6, -1.15]}><boxGeometry args={[8.1, 0.035, 0.035]} /><meshBasicMaterial color={glow} transparent opacity={0.5} /></mesh>)}
    {[-3.6, -2.4, -1.2, 0, 1.2, 2.4, 3.6].map((px) => <mesh key={px} position={[px, 0, 1]}><boxGeometry args={[0.025, 0.015, 3]} /><meshBasicMaterial color="#61708a" /></mesh>)}
    <mesh position={[0, 0, 2.7]}><boxGeometry args={[8.3, 0.12, 0.15]} /><meshStandardMaterial color="#1c2740" /></mesh>
    <Stickman x={x} y={visualJumpHeight} pose={pose} glow={glow} frame={frame} />
    {isJump && [1, 2, 4, 8, 12, 20, 28].map((h) => <mesh key={h} position={[3.25, h / 18, 0.2]}><boxGeometry args={[0.42, 0.018, 0.05]} /><meshBasicMaterial color={h <= jumpHeight ? glow : '#64738b'} /></mesh>)}
    {isRun && <mesh position={[0, 0.16, 0.1]}><boxGeometry args={[speed / 8, 0.08, 0.08]} /><meshBasicMaterial color={glow} /></mesh>}
    {isJump && jumpHeight > 4 && <mesh position={[0, jumpHeight, -0.1]}><torusGeometry args={[0.65, 0.035, 8, 32]} /><meshBasicMaterial color={glow} /></mesh>}
    {sec >= 27 && sec < 34 && <mesh position={[0, 3.25, -0.4]}><boxGeometry args={[8.3, 0.18, 2]} /><meshStandardMaterial color="#c04d5f" emissive="#a62651" emissiveIntensity={0.18} /></mesh>}
  </>;
};

const Hud: React.FC<{durationInFrames: number; fps: number}> = ({durationInFrames, fps}) => {
  const frame = useCurrentFrame();
  const {height} = useVideoConfig();
  const sec = frame / fps;
  const beat = beats.find((b) => sec >= b.start && sec < b.end) ?? beats[beats.length - 1];
  const titleTop = sec >= 27 && sec < 34 ? height * 0.62 : height * 0.145;
  const color = sec < 5 ? '#40d8ff' : sec < 10 ? '#ffc84a' : sec < 15 ? '#ff9248' : sec < 27 ? '#ff567e' : '#c06bff';
  const progress = frame / Math.max(1, durationInFrames - 1);
  const caption = beat.line;
  return <AbsoluteFill style={{fontFamily: 'Arial, sans-serif', color: 'white', pointerEvents: 'none'}}>
    <div style={{position: 'absolute', top: height * 0.055, left: 48, right: 48, display: 'flex', justifyContent: 'space-between', alignItems: 'center'}}>
      <div style={{fontSize: 26, fontWeight: 900, letterSpacing: 4, color: '#c8d8ef'}}>PIP <span style={{color}}>TRAINING LAB</span></div>
      <div style={{fontSize: 36, fontWeight: 900, color, textShadow: `0 0 20px ${color}`}}>{beat.g}</div>
    </div>
    <div style={{position: 'absolute', top: titleTop, left: 45, right: 45, textAlign: 'center', textShadow: '0 3px 14px #000'}}>
      <div style={{fontSize: 58, fontWeight: 1000, letterSpacing: 1}}>{beat.title}</div>
      <div style={{fontSize: 31, marginTop: 12, color: '#d9e4f2'}}>{caption}</div>
    </div>
    <div style={{position: 'absolute', left: 45, right: 45, bottom: height * 0.095, padding: '20px 24px', textAlign: 'center', border: `2px solid ${color}`, borderRadius: 18, background: 'rgba(9,14,27,0.84)', boxShadow: `0 0 22px ${color}55`}}>
      <div style={{fontSize: 23, color: '#b9c9de', letterSpacing: 4, fontWeight: 800}}>CHAMBER READOUT</div>
      <div style={{fontSize: 42, color, fontWeight: 1000, marginTop: 4}}>{isFinite(sec) && sec >= 15 && sec < 21 ? `${Math.round(interpolate(sec, [15, 21], [12, 30]))} m/s` : beat.test}</div>
      {sec >= 21 && sec < 27 && <div style={{fontSize: 23, color: '#eaf1ff'}}>JUMP HEIGHT: {Math.max(1, Math.round(interpolate(sec, [21, 22.5, 25.5, 27], [1, 12, 12, 12])))} m</div>}
      {(sec < 5 || sec >= 34) && <div style={{fontSize: 20, color: '#91a4c1', marginTop: 7}}>FICTIONAL CARTOON TEST RESULTS</div>}
    </div>
    <div style={{position: 'absolute', bottom: 18, left: 45, right: 45, height: 5, background: '#44506a', borderRadius: 9}}><div style={{height: '100%', width: `${progress * 100}%`, borderRadius: 9, background: color}} /></div>
  </AbsoluteFill>;
};

export const GravityChamber: React.FC<Props> = ({durationInFrames, fps}) => {
  const frame = useCurrentFrame();
  const {width, height} = useVideoConfig();
  return <AbsoluteFill style={{background: '#11182b'}}>
    <ThreeCanvas width={width} height={height} camera={{fov: 42, near: 0.1, far: 60, position: [0, 3.7, 12.8]}}>
      <Chamber frame={frame} fps={fps} />
    </ThreeCanvas>
    <Hud durationInFrames={durationInFrames} fps={fps} />
  </AbsoluteFill>;
};

