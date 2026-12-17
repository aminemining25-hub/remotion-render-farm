import React from 'react';
import {AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame} from 'remotion';

/**
 * Koa & the First Firelight — a 1-minute 9:16 stickman story.
 *
 * Topic question: "Why did the dark frighten the first humans?"
 * Every scene is 100% code-drawn (SVG): the Character Lock Block from the
 * story script is implemented once in <Stick> and reused in every scene, with
 * only the eyebrows and mouth changing per expression. Ambient wildlife is
 * drawn per clip. Narration is Kokoro TTS (am_michael) in public/koa/.
 */

type Expr = 'curious' | 'scared' | 'determined' | 'relieved' | 'worried' | 'neutral';

const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
const smooth = (a: number, b: number, t: number) => {
  const x = clamp01((t - a) / (b - a));
  return x * x * (3 - 2 * x);
};
const rnd = (seed: number) => {
  const x = Math.sin(seed * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};

// ---------------------------------------------------------------------------
// The character (Character Lock Block): round white head, big dot eyes with
// highlights, brow/mouth expressions, cowlick, tunic over one shoulder, vine
// belt with bone charm, stick limbs, oval feet.
// ---------------------------------------------------------------------------
const Stick: React.FC<{
  x: number;
  y: number; // ground point (feet)
  s?: number; // scale, 1 = ~340px tall
  expr?: Expr;
  facing?: 1 | -1;
  walk?: number; // phase, 0 = standing, >0 walking bob
  arm?: 'down' | 'up' | 'hold' | 'reach';
  look?: number; // -1 left, 0 center, 1 right
  tavi?: boolean; // little brother: no tunic belt, smaller head
}> = ({x, y, s = 1, expr = 'neutral', facing = 1, walk = 0, arm = 'down', look = 0, tavi = false}) => {
  const bob = walk ? Math.abs(Math.sin(walk * 2)) * 4 : 0;
  const swing = walk ? Math.sin(walk * 2) * 10 : 0;
  const headY = -232 + bob;
  const brow: Record<Expr, {l: number; r: number; y: number}> = {
    neutral: {l: 0, r: 0, y: -6},
    curious: {l: 0.32, r: 0.32, y: -10},
    scared: {l: -0.38, r: 0.38, y: -4},
    worried: {l: -0.26, r: 0.26, y: -2},
    determined: {l: 0.42, r: -0.42, y: 0},
    relieved: {l: -0.12, r: -0.12, y: -8},
  };
  const mouth: Record<Expr, string> = {
    neutral: 'M -9 8 Q 0 12 9 8',
    curious: 'M -6 6 Q 0 16 6 6',
    scared: 'M -7 5 Q 0 18 7 5',
    worried: 'M -8 10 Q 0 4 8 10',
    determined: 'M -9 8 Q 0 12 9 7',
    relieved: 'M -9 5 Q 0 15 9 5',
  };
  const b = brow[expr];
  const eyeX = 14;
  const eyeY = -4;
  const hand =
    arm === 'up'
      ? [-34, -196]
      : arm === 'hold'
        ? [-26, -128]
        : arm === 'reach'
          ? [30, -150]
          : [-18, -108];
  return (
    <g transform={`translate(${x} ${y}) scale(${s * facing} ${s})`}>
      {/* legs */}
      <path d={`M -4 -88 Q -10 -46 ${-10 + swing * 0.4} -4`} stroke="#17130f" strokeWidth={7} fill="none" strokeLinecap="round" />
      <path d={`M 6 -88 Q 12 -46 ${12 - swing * 0.4} -4`} stroke="#17130f" strokeWidth={7} fill="none" strokeLinecap="round" />
      {/* feet */}
      <ellipse cx={-11 + swing * 0.4} cy={-2} rx={12} ry={5} fill="#17130f" />
      <ellipse cx={13 - swing * 0.4} cy={-2} rx={12} ry={5} fill="#17130f" />
      {/* tunic: animal skin over one shoulder */}
      <path d="M -20 -160 Q -30 -128 -22 -92 L 22 -92 Q 30 -126 18 -160 Q 4 -150 -20 -160 Z" fill="#a4713e" stroke="#17130f" strokeWidth={4} />
      <path d="M 2 -150 L -6 -96 M 12 -146 L 6 -98" stroke="#7a4f28" strokeWidth={2.4} strokeDasharray="4 5" />
      <path d="M -21 -112 L 21 -112" stroke="#6b4423" strokeWidth={4} />
      <circle cx={10} cy={-108} r={4} fill="#f2e7cf" stroke="#17130f" strokeWidth={2} />
      {/* body line */}
      <path d="M 0 -160 L 0 -88" stroke="#17130f" strokeWidth={8} strokeLinecap="round" />
      {/* arms */}
      <path d={`M 0 -150 Q ${hand[0] * 0.6} ${(hand[1] - 150) * 0.55 - 150 + 60} ${hand[0]} ${hand[1]}`} stroke="#17130f" strokeWidth={6.5} fill="none" strokeLinecap="round" />
      <path d={`M 0 -150 Q 22 -126 ${18 - swing} -104`} stroke="#17130f" strokeWidth={6.5} fill="none" strokeLinecap="round" />
      {/* hand: three finger lines */}
      <g transform={`translate(${hand[0]} ${hand[1]})`}>
        <circle r={5} fill="#17130f" />
        <path d="M 2 2 L 8 6 M 3 0 L 9 2 M 2 -2 L 8 -3" stroke="#17130f" strokeWidth={2} strokeLinecap="round" />
      </g>
      {/* neck + head */}
      <path d="M 0 -168 L 0 -176" stroke="#17130f" strokeWidth={5} />
      <circle cx={0} cy={headY + 14} r={tavi ? 30 : 34} fill="#fffdf6" stroke="#17130f" strokeWidth={4.5} />
      {/* hair: messy strands + signature cowlick */}
      <path
        d={`M -30 ${headY - 4} Q -34 ${headY - 26} -16 ${headY - 26} Q -12 ${headY - 40} 2 ${headY - 32} Q 16 ${headY - 42} 20 ${headY - 26} Q 34 ${headY - 24} 30 ${headY - 2} Q 22 ${headY - 16} 12 ${headY - 22} Q 0 ${headY - 34} -12 ${headY - 20} Q -22 ${headY - 14} -30 ${headY - 4} Z`}
        fill="#3a2a1c"
      />
      <path d={`M 4 ${headY - 34} Q 12 ${headY - 56} 24 ${headY - 50} Q 16 ${headY - 44} 10 ${headY - 32}`} fill="#3a2a1c" stroke="#3a2a1c" strokeWidth={2} />
      {/* eyes */}
      <ellipse cx={-eyeX + look * 3} cy={headY + 8 + eyeY} rx={4.6} ry={5.6} fill="#0d0b09" />
      <ellipse cx={eyeX + look * 3} cy={headY + 8 + eyeY} rx={4.6} ry={5.6} fill="#0d0b09" />
      <circle cx={-eyeX + look * 3 - 1.4} cy={headY + 8 + eyeY - 1.8} r={1.3} fill="#fff" />
      <circle cx={eyeX + look * 3 - 1.4} cy={headY + 8 + eyeY - 1.8} r={1.3} fill="#fff" />
      {/* eyebrows (the only expression element besides the mouth) */}
      <path d={`M -20 ${headY + 2 + b.y} q 6 ${-4 - b.l * 6} 12 0`} stroke="#0d0b09" strokeWidth={3} fill="none" strokeLinecap="round" />
      <path d={`M 8 ${headY + 2 + b.y} q 6 ${-4 - b.r * 6} 12 0`} stroke="#0d0b09" strokeWidth={3} fill="none" strokeLinecap="round" />
      {/* mouth */}
      <path d={mouth[expr]} transform={`translate(0 ${headY + 16})`} stroke="#0d0b09" strokeWidth={3} fill="none" strokeLinecap="round" />
    </g>
  );
};

// ---------------------------------------------------------------------------
// Ambient wildlife (background/edges only, stick-cartoon style)
// ---------------------------------------------------------------------------
const Fireflies: React.FC<{t: number; n?: number; area?: [number, number, number, number]}> = ({t, n = 10, area = [40, 480, 360, 300]}) => (
  <g>
    {Array.from({length: n}).map((_, i) => {
      const px = area[0] + rnd(i + 1) * area[2] + Math.sin(t * 0.8 + i) * 18;
      const py = area[1] + rnd(i + 7) * area[3] + Math.cos(t * 0.6 + i * 2) * 14;
      const glow = 0.55 + 0.45 * Math.sin(t * 2.2 + i * 1.7);
      return (
        <g key={i} opacity={glow}>
          <circle cx={px} cy={py} r={7} fill="#ffe9a3" opacity={0.18} />
          <circle cx={px} cy={py} r={2.4} fill="#ffe9a3" />
        </g>
      );
    })}
  </g>
);
const Owl: React.FC<{x: number; y: number; t: number}> = ({x, y, t}) => {
  const blink = Math.sin(t * 1.3) > 0.92 ? 0.2 : 1;
  return (
    <g transform={`translate(${x} ${y})`}>
      <path d="M -16 0 Q -18 -26 0 -28 Q 18 -26 16 0 Z" fill="#5b4a35" stroke="#17130f" strokeWidth={3} />
      <circle cx={-6} cy={-16} r={5} fill="#ffd76a" stroke="#17130f" strokeWidth={2} opacity={blink} />
      <circle cx={6} cy={-16} r={5} fill="#ffd76a" stroke="#17130f" strokeWidth={2} opacity={blink} />
      <circle cx={-6} cy={-16} r={1.8} fill="#17130f" />
      <circle cx={6} cy={-16} r={1.8} fill="#17130f" />
      <path d="M -4 -8 L 0 -4 L 4 -8" stroke="#17130f" strokeWidth={2} fill="none" />
    </g>
  );
};
const Bats: React.FC<{t: number}> = ({t}) => (
  <g opacity={0.85}>
    {[0, 1, 2].map((i) => {
      const px = 80 + i * 90 + Math.sin(t * 1.4 + i) * 40;
      const py = 120 + i * 30 + Math.cos(t * 1.1 + i) * 12;
      const flap = Math.sin(t * 8 + i * 2) * 6;
      return (
        <path key={i} d={`M ${px - 12} ${py - flap} Q ${px - 5} ${py - 4} ${px} ${py} Q ${px + 5} ${py - 4} ${px + 12} ${py - flap}`} stroke="#17130f" strokeWidth={3} fill="none" strokeLinecap="round" />
      );
    })}
  </g>
);
const Moth: React.FC<{x: number; y: number; t: number}> = ({x, y, t}) => (
  <g transform={`translate(${x + Math.sin(t * 3) * 10} ${y + Math.cos(t * 2.6) * 8})`}>
    <ellipse cx={-5} cy={0} rx={5} ry={3.4} fill="#d9c7a2" stroke="#17130f" strokeWidth={1.6} transform={`rotate(${Math.sin(t * 12) * 18})`} />
    <ellipse cx={5} cy={0} rx={5} ry={3.4} fill="#d9c7a2" stroke="#17130f" strokeWidth={1.6} transform={`rotate(${-Math.sin(t * 12) * 18})`} />
    <circle cx={0} cy={0} r={1.6} fill="#17130f" />
  </g>
);
const Snake: React.FC<{x: number; y: number; t: number}> = ({x, y, t}) => (
  <g transform={`translate(${x} ${y})`}>
    <path d="M -26 0 Q -14 -12 0 0 Q 14 12 26 0" stroke="#4f6b3a" strokeWidth={7} fill="none" strokeLinecap="round" />
    <circle cx={28} cy={-2 + Math.sin(t * 2) * 2} r={7} fill="#4f6b3a" stroke="#17130f" strokeWidth={2} />
    <circle cx={26} cy={-4} r={1.5} fill="#17130f" />
    <path d="M 34 0 L 40 3 M 34 0 L 40 -3" stroke="#c33" strokeWidth={2} strokeLinecap="round" />
  </g>
);
const Wolf: React.FC<{x: number; y: number; s?: number; facing?: 1 | -1; opaque?: number}> = ({x, y, s = 1, facing = 1, opaque = 1}) => (
  <g transform={`translate(${x} ${y}) scale(${s * facing} ${s})`} opacity={opaque}>
    <path d="M -44 0 Q -40 -22 -10 -26 Q 20 -30 34 -18 Q 44 -14 40 0 Z" fill="#2a2a30" />
    <path d="M 30 -22 L 44 -34 L 42 -16 Z" fill="#2a2a30" />
    <path d="M 36 -32 L 38 -40 L 42 -34 Z M 44 -34 L 48 -40 L 47 -32 Z" fill="#2a2a30" />
    <circle cx={42} cy={-30} r={1.6} fill="#ffd76a" />
    <path d="M -44 0 Q -52 -8 -58 -4" stroke="#2a2a30" strokeWidth={5} fill="none" strokeLinecap="round" />
  </g>
);
const Eagle: React.FC<{t: number}> = ({t}) => {
  const px = 150 + t * 12;
  const py = 150 + Math.sin(t * 0.7) * 16;
  return (
    <path d={`M ${px - 26} ${py} Q ${px - 8} ${py - 14} ${px} ${py} Q ${px + 8} ${py - 14} ${px + 26} ${py}`} stroke="#17130f" strokeWidth={4} fill="none" strokeLinecap="round" />
  );
};

// ---------------------------------------------------------------------------
// Backgrounds
// ---------------------------------------------------------------------------
const NightForest: React.FC<{t: number; camp?: boolean; depth?: number}> = ({t, camp = false, depth = 1}) => (
  <g>
    <defs>
      <linearGradient id="night" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#0e1424" />
        <stop offset="70%" stopColor="#1d2436" />
        <stop offset="100%" stopColor="#2a2431" />
      </linearGradient>
    </defs>
    <rect width={540} height={960} fill="url(#night)" />
    <circle cx={420} cy={130} r={44} fill="#f4ecd8" opacity={0.9} />
    <circle cx={404} cy={118} r={40} fill="#0e1424" opacity={0.55} />
    {/* far ridge */}
    <path d="M 0 560 Q 120 500 240 548 Q 380 590 540 530 L 540 960 L 0 960 Z" fill="#141a29" opacity={0.9} />
    {/* trees */}
    {Array.from({length: 9}).map((_, i) => {
      const tx = 20 + i * 62 + rnd(i) * 20;
      const th = 260 + rnd(i + 3) * 160;
      return (
        <g key={i} opacity={0.9 - rnd(i + 5) * 0.35}>
          <path d={`M ${tx} 640 L ${tx} ${640 - th * 0.45}`} stroke="#0b0f18" strokeWidth={7 * depth} />
          <path d={`M ${tx} ${640 - th * 0.45} Q ${tx - 34} ${640 - th * 0.65} ${tx - 26} ${640 - th} Q ${tx} ${640 - th * 0.86} ${tx + 26} ${640 - th} Q ${tx + 34} ${640 - th * 0.65} ${tx} ${640 - th * 0.45} Z`} fill="#0b0f18" />
        </g>
      );
    })}
    {/* ground */}
    <path d="M 0 640 Q 270 620 540 648 L 540 960 L 0 960 Z" fill="#232028" />
    <path d="M 0 700 Q 270 680 540 706 L 540 960 L 0 960 Z" fill="#1c1a21" />
    {camp && (
      <g>
        {/* tent */}
        <path d="M 340 660 L 410 540 L 480 660 Z" fill="#4a3a2c" stroke="#17130f" strokeWidth={4} />
        <path d="M 410 540 L 410 660" stroke="#2f251b" strokeWidth={3} />
        {/* fire pit */}
        <ellipse cx={180} cy={668} rx={46} ry={10} fill="#12100e" />
        {[0, 1, 2].map((i) => (
          <path key={i} d={`M ${150 + i * 22} 664 L ${210 - i * 14} 656`} stroke="#5b4630" strokeWidth={8} strokeLinecap="round" />
        ))}
        <g transform={`translate(180 640)`}>
          <path d={`M 0 14 Q ${-16 - Math.sin(t * 7) * 5} -6 0 ${-34 - Math.sin(t * 5) * 6} Q ${16 + Math.sin(t * 8) * 5} -4 0 14 Z`} fill="#f2a33c" opacity={0.95} />
          <path d={`M 0 10 Q ${-8 - Math.sin(t * 9) * 3} -2 0 ${-18 - Math.sin(t * 6) * 5} Q ${8 + Math.sin(t * 7) * 3} 0 0 10 Z`} fill="#ffd76a" />
          <circle cx={0} cy={0} r={52} fill="#f2a33c" opacity={0.13} />
        </g>
      </g>
    )}
  </g>
);

const DarkClearing: React.FC<{t: number}> = ({t}) => (
  <g>
    <rect width={540} height={960} fill="#07090f" />
    <path d="M 0 600 Q 270 570 540 610 L 540 960 L 0 960 Z" fill="#10131b" />
    {/* big stone */}
    <path d="M 300 640 Q 330 520 400 520 Q 470 526 480 640 Z" fill="#1c202b" stroke="#0b0d13" strokeWidth={4} />
    {/* dim moonlight from top */}
    <circle cx={110} cy={90} r={36} fill="#cfd6e6" opacity={0.25} />
    {[0, 1, 2].map((i) => (
      <path key={i} d={`M ${70 + i * 40} 120 L ${40 + i * 46} 960`} stroke="#cfd6e6" strokeWidth={20} opacity={0.03} />
    ))}
  </g>
);

// ---------------------------------------------------------------------------
// Captions: one narration line per clip, large and phone-readable
// ---------------------------------------------------------------------------
const Caption: React.FC<{text: string; from: number; dur: number}> = ({text, from, dur}) => {
  const frame = useCurrentFrame();
  const local = frame - from;
  const enter = smooth(0, 6, local);
  const exit = 1 - smooth(dur - 6, dur, local);
  if (local < 0 || local > dur) return null;
  return (
    <div
      style={{
        position: 'absolute',
        left: 40,
        right: 40,
        bottom: 150,
        textAlign: 'center',
        fontFamily: 'Georgia, "Times New Roman", serif',
        fontWeight: 700,
        fontSize: 44,
        lineHeight: 1.25,
        color: '#fff8ea',
        textShadow: '0 3px 0 rgba(0,0,0,0.65), 0 0 18px rgba(0,0,0,0.5)',
        opacity: Math.min(enter, exit),
        transform: `translateY(${(1 - enter) * 14}px)`,
      }}
    >
      {text}
    </div>
  );
};

// ---------------------------------------------------------------------------
// Scenes
// ---------------------------------------------------------------------------
const CLIP = 174; // 7.25 s @ 24fps
const TITLE = 48; // 2 s title card
const sceneStart = (i: number) => TITLE + (i - 1) * CLIP;

const LINES = [
  "The embers die, and Koa's little brother is still in the dark.",
  'Night falls on the valley camp, and Koa tends the fire alone.',
  'A gust scatters the embers. Tavi chases a moth into the black trees.',
  'Owl eyes glow above her. Something growls behind the stone.',
  "She remembers the elder's warning, then hears Tavi whimper.",
  'She strikes flint. A spark catches straw. Light blooms.',
  'She lifts the torch, finds Tavi by the rock, and the wolf backs away.',
  'They walk home together. The dark is still there. Now she can see it.',
];

const TitleCard: React.FC = () => {
  const frame = useCurrentFrame();
  const k = smooth(0, 14, frame);
  return (
    <AbsoluteFill style={{background: '#0b0d12', alignItems: 'center', justifyContent: 'center'}}>
      <div style={{opacity: k, transform: `scale(${0.94 + k * 0.06})`, textAlign: 'center', padding: '0 48px'}}>
        <svg width={300} height={330} viewBox="0 0 300 330">
          <Stick x={150} y={320} s={0.82} expr="curious" arm="down" />
        </svg>
        <div style={{fontFamily: 'Georgia, serif', color: '#f4ecd8', fontSize: 56, fontWeight: 700, lineHeight: 1.15}}>
          Why did the dark frighten the first humans?
        </div>
        <div style={{fontFamily: 'Georgia, serif', color: '#a99e86', fontSize: 30, marginTop: 18}}>a stickman story</div>
      </div>
    </AbsoluteFill>
  );
};

// Rendered inside a <Sequence>, so useCurrentFrame() is already clip-local.
const Scene: React.FC<{i: number}> = ({i}) => {
  const local = useCurrentFrame();
  const t = local / 24; // seconds inside the clip
  const walk = i === 1 || i === 3 || i === 6 || i === 8 ? t * 6 : 0;
  let bg: React.ReactNode;
  let figures: React.ReactNode;
  switch (i) {
    case 1: // hook: embers dying, Tavi lost in the dark
      bg = <NightForest t={t} camp />;
      figures = (
        <g>
          <Stick x={140} y={720} s={0.72} expr="worried" look={1} arm="reach" />
          <Stick x={430} y={700} s={0.5} expr="scared" look={-1} tavi />
          <Fireflies t={t} n={6} area={[20, 300, 200, 240]} />
          <g opacity={0.5 - smooth(0, 6, t) * 0.4}>
            <ellipse cx={180} cy={668} rx={30} ry={6} fill="#f2a33c" />
          </g>
        </g>
      );
      break;
    case 2: // setup: camp, tend the fire
      bg = <NightForest t={t} camp />;
      figures = (
        <g>
          <Stick x={210} y={700} s={0.8} expr="curious" arm="down" look={-1} />
          <Stick x={330} y={690} s={0.52} expr="curious" look={-1} tavi />
          <Moth x={170} y={600} t={t} />
          <Fireflies t={t} n={8} area={[20, 420, 220, 220]} />
        </g>
      );
      break;
    case 3: // problem: gust, embers scatter, Tavi chases moth
      bg = <NightForest t={t} camp />;
      figures = (
        <g>
          <Stick x={130} y={720} s={0.72} expr="scared" look={1} arm="reach" />
          <Stick x={300 + t * 60} y={700 - Math.min(40, t * 10)} s={0.5} expr="curious" look={1} walk={t * 5} tavi />
          {/* scattered embers */}
          {Array.from({length: 8}).map((_, k) => (
            <circle key={k} cx={180 + Math.sin(t * 3 + k) * (30 + k * 9)} cy={640 - k * 14 + t * 10} r={3} fill="#f2a33c" opacity={Math.max(0, 0.9 - t * 0.2)} />
          ))}
          <Bats t={t} />
        </g>
      );
      break;
    case 4: // escalation: owl eyes, growl behind stone
      bg = <DarkClearing t={t} />;
      figures = (
        <g>
          <Stick x={150} y={720} s={0.72} expr="scared" arm="hold" look={1} />
          <Owl x={420} y={500} t={t} />
          <g opacity={0.5 + 0.3 * Math.sin(t * 6)}>
            <path d="M 380 560 Q 400 540 420 560" stroke="#000" strokeWidth={3} fill="none" opacity={0.4} />
          </g>
          <Snake x={80} y={700} t={t} />
        </g>
      );
      break;
    case 5: // escalation: remembers warning, hears whimper
      bg = <DarkClearing t={t} />;
      figures = (
        <g>
          <Stick x={140} y={720} s={0.72} expr="determined" look={1} arm="hold" />
          {/* elder's warning: an eye glyph drawn on the stone */}
          <g opacity={0.5 + 0.2 * Math.sin(t * 3)} transform="translate(400 560)">
            <path d="M -30 0 Q 0 -22 30 0 Q 0 22 -30 0 Z" stroke="#a99e86" strokeWidth={3} fill="none" />
            <circle cx={0} cy={0} r={7} fill="#a99e86" />
          </g>
          {/* Tavi's whimper: small speech lines */}
          <g transform={`translate(470 700)`} opacity={smooth(1, 3, t)}>
            {[0, 1, 2].map((k) => (
              <circle key={k} cx={k * 14} cy={-k * 4} r={3.4} fill="#e8e0cc" opacity={1 - k * 0.25} />
            ))}
          </g>
          <Fireflies t={t} n={6} area={[30, 500, 160, 180]} />
        </g>
      );
      break;
    case 6: // turning point: strike flint, spark, light blooms
      bg = <DarkClearing t={t} />;
      figures = (
        <g>
          <g opacity={smooth(2.4, 4.2, t) * 0.5}>
            <circle cx={270} cy={560} r={220} fill="#ffcf7a" opacity={0.22} />
            <circle cx={270} cy={560} r={120} fill="#ffe3a8" opacity={0.3} />
          </g>
          <Stick x={170} y={720} s={0.72} expr={t < 2.6 ? 'determined' : 'relieved'} arm="hold" />
          {/* flint + straw at the character's hand (hand at ~(161, 628)) */}
          <path d="M 170 636 L 200 622" stroke="#6b7280" strokeWidth={10} strokeLinecap="round" />
          <path d="M 150 644 Q 168 622 196 630" stroke="#b08d4a" strokeWidth={7} fill="none" />
          {t > 1.2 &&
            Array.from({length: 10}).map((_, k) => (
              <circle key={k} cx={186 + Math.sin(k * 2.4) * (10 + k * 4)} cy={626 - k * 8 - t * 6} r={2.6} fill="#ffd76a" opacity={clamp01(1 - k * 0.08) * smooth(1.2, 2, t)} />
            ))}
          {t > 2.6 && <path d={`M 186 636 Q ${178 - Math.sin(t * 7) * 5} 596 186 ${556 - Math.sin(t * 5) * 6} Q ${204 + Math.sin(t * 8) * 5} 596 186 636 Z`} fill="#f2a33c" />}
        </g>
      );
      break;
    case 7: // resolution: torch lifted, Tavi found, wolf backs away
      bg = <DarkClearing t={t} />;
      figures = (
        <g>
          {t > 0.4 && (
            <g opacity={0.45}>
              <circle cx={200} cy={500} r={240} fill="#ffcf7a" opacity={0.28} />
            </g>
          )}
          <Stick x={180} y={720} s={0.72} expr="determined" arm="up" look={1} />
          {/* torch held in the raised hand (155, 579), tilted outward so the flame clears the head */}
          <g transform="translate(155 579)">
            <path d="M 0 6 L -18 -74" stroke="#5b4630" strokeWidth={9} strokeLinecap="round" />
            <g transform="translate(-18 -74)">
              <path d={`M 0 6 Q ${-10 - Math.sin(t * 7) * 4} -12 0 ${-34 - Math.sin(t * 5) * 5} Q ${12 + Math.sin(t * 8) * 4} -10 0 6 Z`} fill="#f2a33c" />
              <path d={`M 0 4 Q ${-5 - Math.sin(t * 9) * 2} -6 0 ${-18 - Math.sin(t * 6) * 4} Q ${6 + Math.sin(t * 7) * 2} -4 0 4 Z`} fill="#ffd76a" />
              <circle r={46} fill="#f2a33c" opacity={0.14} />
            </g>
          </g>
          <Stick x={390} y={690} s={0.5} expr="scared" look={-1} tavi />
          <Wolf x={455 - smooth(0, 3, t) * 35} y={688} s={0.78} facing={-1} opaque={0.9} />
        </g>
      );
      break;
    default: // 8 echo: walk home together, dawn
      bg = (
        <g>
          <rect width={540} height={960} fill="#2a2130" />
          <path d="M 0 0 L 540 0 L 540 300 Q 270 360 0 300 Z" fill="#3a2a3a" />
          <circle cx={420} cy={250} r={52} fill="#f4b46a" opacity={0.85} />
          <path d="M 0 600 Q 270 570 540 610 L 540 960 L 0 960 Z" fill="#241d26" />
          <path d="M 0 680 Q 270 650 540 690 L 540 960 L 0 960 Z" fill="#1c1720" />
        </g>
      );
      figures = (
        <g>
          <Stick x={220 + t * 14} y={720} s={0.72} expr="relieved" look={1} walk={t * 5} arm="hold" />
          <Stick x={300 + t * 14} y={700} s={0.5} expr="relieved" look={1} walk={t * 5} tavi />
          <Eagle t={t} />
        </g>
      );
  }
  return (
    <AbsoluteFill>
      <svg width="100%" height="100%" viewBox="0 0 540 960" preserveAspectRatio="xMidYMid slice">
        {bg}
        {figures}
      </svg>
      <Caption text={LINES[i - 1]} from={0} dur={CLIP} />
      <Audio src={staticFile(`koa/line-${i}.wav`)} />
    </AbsoluteFill>
  );
};

export type KoaProps = {durationInFrames: number; fps: number};

const TOTAL = TITLE + CLIP * 8;

export const KoaFirstFire: React.FC<KoaProps> = () => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill style={{background: '#0b0d12'}}>
      <Sequence durationInFrames={TITLE}>
        <TitleCard />
      </Sequence>
      {LINES.map((_, k) => (
        <Sequence key={k} from={sceneStart(k + 1)} durationInFrames={CLIP}>
          <Scene i={k + 1} />
        </Sequence>
      ))}
      {/* fade from the title card into the story and out at the end */}
      <AbsoluteFill
        style={{
          background: '#0b0d12',
          opacity:
            frame < TITLE
              ? smooth(TITLE - 8, TITLE, frame)
              : frame > TOTAL - 24
                ? smooth(TOTAL - 24, TOTAL - 1, frame)
                : 0,
          pointerEvents: 'none',
        }}
      />
      {/* vignette for the documentary feel */}
      <AbsoluteFill style={{boxShadow: 'inset 0 0 180px rgba(0,0,0,0.55)', pointerEvents: 'none'}} />
    </AbsoluteFill>
  );
};
