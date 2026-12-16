import React from 'react';
import {AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig} from 'remotion';

const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
const ease = (v: number) => { const t = clamp01(v); return t * t * (3 - 2 * t); };
const mix = (a: number, b: number, t: number) => a + (b - a) * t;

const Backdrop: React.FC<{time: number; gravity: string}> = ({time, gravity}) => {
  const streak = time >= 4 && time < 6.4;
  const alarm = time >= 2.1;
  return <svg viewBox="0 0 1080 1920" preserveAspectRatio="xMidYMid slice" style={{position: 'absolute', inset: 0, width: '100%', height: '100%'}}>
    <defs>
      <linearGradient id="wall" x2="0" y2="1"><stop stopColor="#253b61"/><stop offset="0.48" stopColor="#111d39"/><stop offset="1" stopColor="#253858"/></linearGradient>
      <linearGradient id="floor" x2="0" y2="1"><stop stopColor="#344964"/><stop offset="1" stopColor="#101a2c"/></linearGradient>
      <radialGradient id="lamp"><stop stopColor={alarm ? '#ff8372' : '#ffe09a'}/><stop offset="1" stopColor={alarm ? '#b63049' : '#c77d37'}/></radialGradient>
      <linearGradient id="glass" x2="0.8" y2="1"><stop stopColor="#2d5d83"/><stop offset="0.55" stopColor="#192949"/><stop offset="1" stopColor="#111827"/></linearGradient>
      <filter id="softShadow" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="20"/></filter>
    </defs>
    <rect width="1080" height="1920" fill="url(#wall)"/>
    <path d="M0 120H1080M0 610H1080M0 1260H1080" stroke="#7290ad" strokeWidth="14" opacity=".28"/>
    <path d="M34 0V1280M1046 0V1280" stroke="#a7b9ca" strokeWidth="16" opacity=".18"/>
    {/* large recessed pressure door */}
    <rect x="190" y="300" width="700" height="1010" rx="310" fill="#0a1428" stroke="#93a9bd" strokeWidth="28" opacity=".94"/>
    <rect x="220" y="330" width="640" height="950" rx="285" fill="url(#glass)" stroke="#314968" strokeWidth="18"/>
    <path d="M275 510Q540 355 805 510M245 1030Q540 1180 835 1030" fill="none" stroke="#93a9bd" strokeWidth="10" opacity=".3"/>
    <ellipse cx="540" cy="810" rx="230" ry="405" fill="#4b91be" opacity=".12" filter="url(#softShadow)"/>
    {/* bolts */}
    {Array.from({length: 12}, (_, i) => { const a = (i / 12) * Math.PI * 2; const x = 540 + Math.cos(a) * 324; const y = 805 + Math.sin(a) * 477; return <g key={i}><circle cx={x} cy={y} r="12" fill="#182944" stroke="#a9bac7" strokeWidth="5"/><path d={`M${x - 5} ${y}h10`} stroke="#d2d9d8" strokeWidth="3"/></g>; })}
    {/* observation glass and distant stars */}
    <circle cx="870" cy="505" r="128" fill="#0c1930" stroke="#a1b4c1" strokeWidth="19"/>
    <circle cx="870" cy="505" r="104" fill="#101f3d" stroke="#536d88" strokeWidth="9"/>
    <path d="M777 548Q859 490 963 530Q920 615 805 594Z" fill="#285b8c" opacity=".8"/>
    <path d="M785 510Q875 438 959 500" fill="none" stroke="#46a5d3" strokeWidth="12" opacity=".75"/>
    {[ [817,458],[858,427],[927,462],[905,552],[839,565],[956,515] ].map(([x,y],i)=><circle key={i} cx={x} cy={y} r={i%2?4:6} fill="#fff5c8"/>)}
    {/* side control banks */}
    <g stroke="#829ab1" strokeWidth="12" fill="#101b31">
      <path d="M36 700h115v405H36z"/><path d="M929 700h115v405H929z"/>
    </g>
    {[0,1,2,3].map((i)=><g key={i}>
      <rect x="54" y={736+i*76} width="78" height="18" rx="9" fill={i===1&&alarm?'#ff5262':'#42bde0'} opacity=".9"/>
      <circle cx="969" cy={742+i*76} r="17" fill={i===2&&alarm?'#ff625e':'url(#lamp)'} stroke="#f2c889" strokeWidth="5"/>
    </g>)}
    <path d="M47 1037h94M939 1037h94" stroke="#d94f53" strokeWidth="19"/>
    {/* ceiling impact cushion */}
    <g>
      <path d="M80 355h920v72H80z" fill="#7c344c" stroke="#e591a0" strokeWidth="12"/>
      <path d="M102 371h876" stroke="#ffb2af" strokeWidth="10" strokeDasharray="24 26" opacity=".8"/>
      {Array.from({length: 11},(_,i)=><circle key={i} cx={110+i*86} cy="391" r="9" fill="#f4c5ad" opacity=".8"/>)}
    </g>
    {/* foreground floor with dramatic perspective */}
    <path d="M0 1220L1080 1220 1080 1920 0 1920Z" fill="url(#floor)" stroke="#91a5b8" strokeWidth="14"/>
    <path d="M0 1325H1080M0 1450H1080M0 1610H1080M0 1810H1080" stroke="#8297ad" strokeWidth="9" opacity=".4"/>
    {[-480,-240,0,240,480,720,960,1200,1440].map((x,i)=><path key={i} d={`M540 1220L${x} 1920`} stroke="#91a6b8" strokeWidth="8" opacity=".36"/>)}
    <path d="M0 1220H1080" stroke="#c3d0d9" strokeWidth="18" opacity=".55"/>
    {/* warning lamps and painted corner stripes */}
    <path d="M0 1130h90l-70 100H0m1080-100h-90l70 100h20" fill="#e2934e" opacity=".88"/>
    <circle cx="120" cy="250" r="31" fill="url(#lamp)" stroke="#e2c2a0" strokeWidth="8"/>
    <circle cx="960" cy="250" r="31" fill={alarm?'#ff5969':'url(#lamp)'} stroke="#e2c2a0" strokeWidth="8"/>
    {streak && <g stroke="#a2e8ff" strokeWidth="12" opacity=".64">
      <path d={`M${100+Math.sin(time*25)*50} 780h215M735 900h240M80 1040h190M790 1110h250`}/>
      <path d={`M${210+Math.sin(time*18)*40} 850h130M700 735h240`} opacity=".45"/>
    </g>}
    <text x="540" y="1190" textAnchor="middle" fill="#b8c9d7" fontSize="28" fontWeight="800" letterSpacing="8" opacity=".7">GRAVITY TEST BAY · {gravity}</text>
  </svg>;
};

type Pose = 'idle' | 'strain' | 'run' | 'jump' | 'impact';
const Stickman: React.FC<{x: number; baseY: number; scale: number; pose: Pose; t: number; red: boolean}> = ({x,baseY,scale,pose,t,red}) => {
  const run = pose === 'run' ? Math.sin(t*23) : 0;
  const crouch = pose === 'strain' || pose === 'impact' ? 48 : 0;
  const armLift = pose === 'jump' ? -125 : pose === 'impact' ? -35 : pose === 'run' ? run*105 : pose === 'strain' ? 55 : 0;
  const knee = pose === 'run' ? Math.cos(t*23)*92 : pose === 'jump' ? -55 : pose === 'strain' || pose==='impact' ? 35 : 0;
  const headFill = red ? '#ed765f' : '#fffaf0';
  return <g transform={`translate(${x} ${baseY}) scale(${scale})`} stroke="#11131d" strokeLinecap="round" strokeLinejoin="round">
    {/* silhouette under-stroke gives the heavy ink edge from the reference */}
    <g fill="none" strokeWidth="42"><path d={`M0 -300L0 92`} /><path d={`M-5 -245L-135 ${-190+armLift}L-235 ${-95+armLift}`} /><path d={`M5 -245L135 ${-190-armLift*.45}L235 ${-95-armLift*.45}`} /><path d={`M0 ${92-crouch}L-115 ${205+knee}L-160 ${318+Math.max(0,knee*.3)}`} /><path d={`M0 ${92-crouch}L115 ${205-knee}L160 ${318-Math.max(0,knee*.3)}`} /></g>
    <g fill="none" stroke="#080b12" strokeWidth="27"><path d={`M0 -300L0 92`} /><path d={`M-5 -245L-135 ${-190+armLift}L-235 ${-95+armLift}`} /><path d={`M5 -245L135 ${-190-armLift*.45}L235 ${-95-armLift*.45}`} /><path d={`M0 ${92-crouch}L-115 ${205+knee}L-160 ${318+Math.max(0,knee*.3)}`} /><path d={`M0 ${92-crouch}L115 ${205-knee}L160 ${318-Math.max(0,knee*.3)}`} /></g>
    <ellipse cx="-240" cy={-88+armLift} rx="30" ry="38" fill="#10131c" strokeWidth="7"/>
    <ellipse cx="240" cy={-88-armLift*.45} rx="30" ry="38" fill="#10131c" strokeWidth="7"/>
    <ellipse cx="-168" cy="331" rx="73" ry="28" fill="#10131c" strokeWidth="8"/><ellipse cx="168" cy="331" rx="73" ry="28" fill="#10131c" strokeWidth="8"/>
    {/* big outlined head */}
    <circle cx="0" cy="-470" r="137" fill="#10131c" strokeWidth="8"/>
    <circle cx="0" cy="-470" r="119" fill={headFill} stroke="#fffdf6" strokeWidth="4"/>
    {red && <path d="M-109 -520Q0 -620 109 -520L95 -560Q0 -625 -95 -560Z" fill="#f5a07b" opacity=".7" stroke="none"/>}
    {/* angry, wide eyes */}
    <ellipse cx="-48" cy="-485" rx="27" ry="34" fill="#fff" strokeWidth="8"/><ellipse cx="49" cy="-485" rx="27" ry="34" fill="#fff" strokeWidth="8"/>
    <ellipse cx={-42+Math.sin(t*8)*4} cy="-477" rx="12" ry="19" fill="#11131d" stroke="none"/><ellipse cx={55+Math.sin(t*8)*4} cy="-477" rx="12" ry="19" fill="#11131d" stroke="none"/>
    <path d={red?'M-80 -540L-30 -518M29 -518L81 -540':'M-74 -526Q-50 -541 -28 -526M28 -526Q51 -541 76 -526'} fill="none" stroke="#11131d" strokeWidth="13"/>
    {pose==='impact' || red ? <path d="M-37 -405Q0 -370 37 -405Q0 -345 -37 -405Z" fill="#24101b" strokeWidth="8"/> : <path d="M-32 -403Q0 -377 32 -403" fill="none" strokeWidth="10"/>}
    {(pose==='strain'||pose==='impact')&&<g fill="#d9f5ff" stroke="#11131d" strokeWidth="6"><path d="M-150 -445l-30 -66 50 22Z"/><path d="M151 -460l32 -62 8 57Z"/></g>}
  </g>;
};

const Caption: React.FC<{headline: string; sub?: string; y?: number}> = ({headline,sub,y=1780}) => <g textAnchor="middle" fontFamily="Arial, Helvetica, sans-serif" paintOrder="stroke" stroke="#11131d" strokeLinejoin="round">
  <text x="540" y={y} fill="#fffaf2" strokeWidth="22" fontSize="76" fontWeight="1000" letterSpacing="2">{headline}</text>
  {sub&&<text x="540" y={y+64} fill="#dbeaff" strokeWidth="12" fontSize="38" fontWeight="800">{sub}</text>}
</g>;

export const GravityChamberStyle: React.FC<{durationInFrames: number; fps: number}> = ({durationInFrames,fps}) => {
  const frame = useCurrentFrame();
  const {width,height} = useVideoConfig();
  const time = frame/fps;
  const phase = time < 2.1 ? 0 : time < 4 ? 1 : time < 6.4 ? 2 : time < 8.35 ? 3 : 4;
  const gravity = phase===0 ? (time<0.7?'1G':time<1.4?'2G':'5G') : ['','5G','10G','10G','20G'][phase];
  const jumpT = ease((time-6.4)/1.95);
  const launchT = ease((time-8.35)/1.65);
  const isRun = phase===2;
  const isJump = phase===3 || phase===4;
  const x = isRun ? mix(300,770,ease((time-4)/2.4)) : 540;
  const baseY = phase===1 ? 1425 : phase===2 ? 1380 : phase===3 ? mix(1400,1055,jumpT) : phase===4 ? mix(1055,1390,launchT) : 1380;
  const pose: Pose = phase===2?'run':phase===3?'jump':phase===4?(time<8.8?'impact':'strain'):phase===1?'strain':'idle';
  const red = time>2.8;
  const scale = phase===0 ? 1.02 : phase===1 ? 1.12 : phase===2 ? 1.08 : 1.1;
  const speed = interpolate(time,[4,4.5,6.4],[12,30,30],{extrapolateLeft:'clamp',extrapolateRight:'clamp'});
  const jumpM = phase===3 ? Math.round(interpolate(time,[6.4,7.35,8.35],[1,12,12],{extrapolateLeft:'clamp',extrapolateRight:'clamp'})) : 12;
  const headline = phase===0 ? (time<0.7?'ONE G. EASY.':time<1.4?'TWO G. HEAVIER.':'FIVE G!') : phase===1?'5G. STILL STANDING.':phase===2?'SPEED TEST!':phase===3?'JUMP TEST!':'20G! CEILING WINS.';
  const sub = phase===2?`${Math.round(speed)} m/s` : phase===3?`${jumpM} m HIGH` : phase===4?'LANDING TEST: TOMORROW':phase===0?(time<0.7?'PIP BEGINS TRAINING':time<1.4?'THE CHAMBER CLIMBS':'PIP BRACES'):'PIP’S GRAVITY TRAINING';
  const cameraScale = phase===2?1.04:phase===3?1.02:1;
  const cameraY = phase===3?mix(0,-35,jumpT):phase===4?mix(-35,0,launchT):0;
  return <AbsoluteFill style={{background:'#101a30'}}>
    <svg viewBox="0 0 1080 1920" width={width} height={height} style={{position:'absolute',inset:0,width:'100%',height:'100%'}}>
      <Backdrop time={time} gravity={gravity}/>
      <g transform={`translate(540 ${cameraY}) translate(-540 0) translate(540 1120) scale(${cameraScale}) translate(-540 -1120)`}>
        {/* gravity pressure bands */}
        {phase>=1&&phase!==2&&[0,1,2,3,4].map((i)=><path key={i} d={`M${130+i*190} 550v${90+Math.sin(time*18+i)*22}`} stroke="#e57b74" strokeWidth="11" strokeDasharray="22 18" opacity={.32+i*.08}/>)}
        <Stickman x={x} baseY={baseY} scale={scale} pose={pose} t={time} red={red}/>
        {phase===2&&<g fill="none" stroke="#a9ecff" strokeWidth="15" strokeLinecap="round" opacity=".85"><path d={`M${x-390} 1110h250M${x+190} 1210h220M${x-300} 1330h200`}/><path d={`M${x-250} 1030h140M${x+240} 1050h170`} strokeWidth="8" opacity=".7"/></g>}
        {isJump&&[1,4,8,12].map((m)=><g key={m}><path d={`M880 ${1380-m*25}h72`} stroke={m<=jumpM?'#ffd36d':'#d8e5f0'} strokeWidth="12"/><text x="970" y={1392-m*25} fill="#fffaf0" stroke="#11131d" strokeWidth="8" paintOrder="stroke" fontSize="30" fontWeight="900">{m}m</text></g>)}
        {phase===4&&time<9.25&&<g fill="#f4c6a7" stroke="#713949" strokeWidth="6"><path d="M390 430l-30 -70 62 35Z"/><path d="M690 435l38 -73 15 69Z"/><circle cx="520" cy="440" r="15"/><circle cx="585" cy="437" r="11"/></g>}
      </g>
      {/* simple diegetic gravity sign */}
      <g transform="translate(70 110)"><rect width="220" height="82" rx="18" fill="#111a2b" stroke={phase>=4?'#ff6e6e':'#8aa0b8'} strokeWidth="8"/><text x="110" y="57" textAnchor="middle" fill="#fff3dd" fontFamily="Arial" fontSize="42" fontWeight="900">{gravity}</text></g>
      <Caption headline={headline} sub={sub}/>
      {frame<72&&<text x="540" y="245" textAnchor="middle" fill="#fff4d9" stroke="#10131d" strokeWidth="13" paintOrder="stroke" fontFamily="Arial" fontSize="48" fontWeight="900">CAN PIP HANDLE 20G?</text>}
      {phase===4&&time>9.45&&<text x="540" y="270" textAnchor="middle" fill="#ffdb90" stroke="#10131d" strokeWidth="11" paintOrder="stroke" fontFamily="Arial" fontSize="30" fontWeight="900">FICTIONAL CARTOON TEST</text>}
    </svg>
  </AbsoluteFill>;
};
