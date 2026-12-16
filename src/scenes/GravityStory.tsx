import React from 'react';
import {Audio, AbsoluteFill, interpolate, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import {useThree} from '@react-three/fiber';
import {Quaternion, Vector3} from 'three';

type V3 = [number, number, number];
type Pose = 'idle' | 'crawl' | 'kneel' | 'run' | 'lift' | 'push' | 'trapped' | 'relieved';
const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
const smooth = (a: number, b: number, t: number) => { const x = clamp01((t - a) / (b - a)); return x * x * (3 - 2 * x); };
const linePath = (from: V3, to: V3, radius: number, color: string, key: string) => {
  const delta = new Vector3(to[0] - from[0], to[1] - from[1], to[2] - from[2]);
  const length = delta.length();
  const direction = delta.normalize();
  const rotation = new Quaternion().setFromUnitVectors(new Vector3(0, 1, 0), direction);
  return <mesh key={key} position={[(from[0]+to[0])/2,(from[1]+to[1])/2,(from[2]+to[2])/2]} quaternion={rotation}>
    <cylinderGeometry args={[radius, radius, Math.max(0.02,length), 10]}/>
    <meshStandardMaterial color={color} roughness={0.68}/>
  </mesh>;
};

const Character: React.FC<{name:'Milo'|'Father';x:number;y:number;scale:number;pose:Pose;t:number;strain:boolean}> = ({name,x,y,scale,pose,t,strain}) => {
  const running=pose==='run'?Math.sin(t*10):0;
  const low=pose==='crawl'?1.15:pose==='kneel'?0.65:pose==='trapped'?0.35:0;
  const headCenter:V3=[0,3.92-low,0];
  const shoulder:V3=[0,3.05-low,0];
  const hip:V3=[0,1.72-low,0];
  const pushProgress=smooth(40.5,46.5,t);
  const pushElbowY=2.8+pushProgress*1.2;
  const pushHandY=3.2+pushProgress*1.65;
  const leftElbow:V3=pose==='push'?[-0.68,pushElbowY,0]:pose==='crawl'?[-0.75,1.05,0]:[-0.68,2.5-low+running*.36,0];
  const liftProgress=smooth(25.8,29.5,t);
  const liftElbowY=2.5+liftProgress*1.1;
  const liftHandY=2.1+liftProgress*2.1;
  const rightElbow:V3=pose==='push'?[0.68,pushElbowY,0]:pose==='crawl'?[0.72,1.0,0]:pose==='lift'?[.68,liftElbowY,0]:[0.68,2.5-low-running*.36,0];
  const leftHand:V3=pose==='push'?[-0.45,pushHandY,0]:pose==='crawl'?[-1.0,0.82,0]:pose==='lift'?[-.45,liftHandY,0]:[-0.95,2.05-low-running*.42,0];
  const rightHand:V3=pose==='push'?[0.45,pushHandY,0]:pose==='crawl'?[1.0,0.8,0]:pose==='lift'?[.45,liftHandY,0]:[0.95,2.05-low+running*.42,0];
  const leftKnee:V3=pose==='run'?[-0.5-running*.35,0.85,0]:pose==='crawl'?[-0.45,0.45,0]:pose==='push'?[-0.5,0.85,0]:[-0.42,0.82-low*.45,0];
  const rightKnee:V3=pose==='run'?[0.5+running*.35,0.85,0]:pose==='crawl'?[0.5,0.45,0]:pose==='push'?[0.5,0.85,0]:[0.42,0.82-low*.45,0];
  const leftFoot:V3=pose==='run'?[-0.72+running*.6,0.08,0]:pose==='crawl'?[-0.8,0.12,0]:[-0.63,0.06,0];
  const rightFoot:V3=pose==='run'?[0.72-running*.6,0.08,0]:pose==='crawl'?[0.8,0.12,0]:[0.63,0.06,0];
  const ink='#11131b';
  const suit=name==='Father'?'#bd7443':'#4f9ecb';
  const skin=strain?'#e87661':'#fff7e7';
  const bones:[V3,V3,string,number][]=[
    [shoulder,hip,ink,.105],[shoulder,leftElbow,ink,.085],[leftElbow,leftHand,ink,.075],
    [shoulder,rightElbow,ink,.085],[rightElbow,rightHand,ink,.075],[hip,leftKnee,ink,.09],
    [leftKnee,leftFoot,ink,.075],[hip,rightKnee,ink,.09],[rightKnee,rightFoot,ink,.075],
  ];
  return <group position={[x,y,0]} scale={scale}>
    {bones.map(([a,b,c,r],i)=>linePath(a,b,r,c,`${name}-bone-${i}`))}
    <mesh position={[0,2.45-low,0]} scale={[.37,.58,.27]}><sphereGeometry args={[1,18,14]}/><meshStandardMaterial color={suit} roughness={.78}/></mesh>
    {[leftHand,rightHand,leftFoot,rightFoot].map((p,i)=><mesh key={`${name}-joint-${i}`} position={p}><sphereGeometry args={[i<2?.13:.17,12,10]}/><meshStandardMaterial color={ink}/></mesh>)}
    <mesh position={[headCenter[0],headCenter[1],0]}><sphereGeometry args={[.61,22,18]}/><meshStandardMaterial color={ink}/></mesh>
    <mesh position={[headCenter[0],headCenter[1],.09]}><sphereGeometry args={[.53,22,18]}/><meshStandardMaterial color={skin} roughness={.72}/></mesh>
    <mesh position={[-.18,headCenter[1]+.02,.54]}><sphereGeometry args={[.052,10,8]}/><meshBasicMaterial color={ink}/></mesh>
    <mesh position={[.18,headCenter[1]+.02,.54]}><sphereGeometry args={[.052,10,8]}/><meshBasicMaterial color={ink}/></mesh>
    <mesh position={[-.19,headCenter[1]+.16,.5]} rotation={[0,0,strain?.34:-.04]}><boxGeometry args={[.2,.045,.045]}/><meshBasicMaterial color={ink}/></mesh>
    <mesh position={[.19,headCenter[1]+.16,.5]} rotation={[0,0,strain?-.34:.04]}><boxGeometry args={[.2,.045,.045]}/><meshBasicMaterial color={ink}/></mesh>
    <mesh position={[0,headCenter[1]-.2,.52]} rotation={[0,0,Math.PI]}><torusGeometry args={[strain?.09:.1,.018,6,14,Math.PI]}/><meshBasicMaterial color={ink}/></mesh>
    {strain&&[[-.53,.22],[.55,.05]].map(([sx,sy],i)=><mesh key={`sweat-${i}`} position={[sx,headCenter[1]+sy,.45]} rotation={[0,0,-.25]}><sphereGeometry args={[.07,10,8]}/><meshStandardMaterial color="#bdeeff"/></mesh>)}
  </group>;
};

const Portal:React.FC<{open:boolean;daylight:number}> = ({open,daylight}) => {
  const slide=open?2.0:0;
  const doorColor=daylight>0.5?'#e5aa65':'#273954';
  return <group position={[0,-.35,-2.05]}>
    <mesh position={[0,1.4,-.36]}><boxGeometry args={[5.2,6.9,.28]}/><meshStandardMaterial color="#091427"/></mesh>
    {/* daylight and distant city visible through the portal */}
    <mesh position={[0,1.6,-.56]}><boxGeometry args={[4.65,6.25,.08]}/><meshBasicMaterial color={daylight>0.5?'#f5bd74':'#172c4b'}/></mesh>
    <mesh position={[0,3.55,-.48]}><sphereGeometry args={[.56,20,16]}/><meshBasicMaterial color={daylight>0.5?'#fff1b0':'#6d9ac6'}/></mesh>
    {[-2,-1.3,-.62,.12,.82,1.5,2.15].map((bx,i)=><mesh key={i} position={[bx,.05+(i%3)*.24,-.46]}><boxGeometry args={[.55,1.6+(i%3)*.55,.1]}/><meshStandardMaterial color={i%2?'#385477':'#526d85'} emissive={daylight>0.5?'#dfa35f':'#0b1421'} emissiveIntensity={daylight>.5?.12:.02}/></mesh>)}
    <mesh position={[0,-1.62,-.46]}><boxGeometry args={[4.7,.16,.12]}/><meshBasicMaterial color={daylight>0.5?'#ffd390':'#7ca2c4'}/></mesh>
    {/* circular pressure-door frame */}
    <mesh position={[0,1.42,0]}><torusGeometry args={[3.13,.26,12,56]}/><meshStandardMaterial color="#94a8b6" metalness={.45} roughness={.35}/></mesh>
    <mesh position={[0,1.42,.08]}><torusGeometry args={[2.82,.1,10,56]}/><meshStandardMaterial color={daylight>0.5?'#f4c481':'#395675'} emissive={daylight>0.5?'#f1a94f':'#13243a'} emissiveIntensity={.38}/></mesh>
    {[-1,1].map((side)=><group key={side} position={[side*(1.12+slide),1.4,.22]}>
      <mesh><boxGeometry args={[2.35,6.1,.34]}/><meshStandardMaterial color={doorColor} metalness={.28} roughness={.55}/></mesh>
      <mesh position={[0,0,.2]}><boxGeometry args={[.11,5.45,.045]}/><meshBasicMaterial color={daylight>.5?'#f6d098':'#59718a'}/></mesh>
      {[-2.45,2.45].map((yy,i)=><mesh key={i} position={[0,yy,.22]}><boxGeometry args={[1.7,.08,.04]}/><meshBasicMaterial color={daylight>.5?'#ffe4b2':'#7790a9'}/></mesh>)}
    </group>)}
  </group>;
};

const Room:React.FC<{time:number;g:number;open:boolean;quake:boolean;beamY:number}> = ({time,g,open,quake,beamY}) => {
  const city= time>=33.5&&time<51.2;
  const daylight=open?(time<8?1:smooth(50,54,time)):0;
  const wall=city?'#48536b':'#1d2c46';
  const shake=quake?Math.sin(time*28)*.08:0;
  return <group position={[shake,0,0]}>
    <ambientLight intensity={city?.86:1.0} color={daylight>.5?'#ffd69a':'#a9c9e5'}/>
    <directionalLight position={[-4,8,6]} intensity={daylight>.5?2.3:1.6} color={daylight>.5?'#ffe0ac':'#e4f1ff'}/>
    <pointLight position={[0,2,2]} intensity={quake?48:daylight>0.5?34:20} color={quake?'#ff314d':daylight>.5?'#ffce84':'#63b7e7'} distance={18}/>
    <mesh position={[0,1,-3.3]}><boxGeometry args={[12,10,.35]}/><meshStandardMaterial color={wall} roughness={.82}/></mesh>
    {[-5.25,5.25].map((xx,i)=><mesh key={i} position={[xx,1,-2.3]}><boxGeometry args={[1.1,9.2,3.1]}/><meshStandardMaterial color={i?'#17253a':'#243852'} metalness={.24}/></mesh>)}
    {[-3.3,-1.65,0,1.65,3.3].map((xx,i)=><mesh key={i} position={[xx,1.5,-3.06]}><boxGeometry args={[.06,8.9,.07]}/><meshBasicMaterial color="#8196a9" transparent opacity={.2}/></mesh>)}
    {[-2.8,0,2.8].map((yy,i)=><mesh key={i} position={[0,yy,-3.02]}><boxGeometry args={[10.3,.07,.08]}/><meshBasicMaterial color={quake?'#ed4c5b':'#657f98'} transparent opacity={.36}/></mesh>)}
    <mesh position={[0,-3.35,0]}><boxGeometry args={[12,.3,14]}/><meshStandardMaterial color="#29394d" metalness={.2} roughness={.72}/></mesh>
    <gridHelper args={[12,16,'#7d91a2','#475c72']} position={[0,-3.18,0]} />
    <Portal open={open} daylight={daylight}/>
    {/* wall-mounted gravity display and paired warning beacons */}
    <mesh position={[-4.45,3.65,-1.45]}><boxGeometry args={[1.65,1.15,.35]}/><meshStandardMaterial color="#0b1220" emissive={quake?'#a71934':'#111d34'} emissiveIntensity={.4}/></mesh>
    <mesh position={[-4.45,3.65,-1.22]}><boxGeometry args={[1.32,.82,.05]}/><meshBasicMaterial color={quake?'#ff5267':g>=5?'#f1a85f':'#58d5e5'}/></mesh>
    {[-4.75,-4.15].map((xx,i)=><mesh key={i} position={[xx,4.55,-1.4]}><sphereGeometry args={[.22,14,10]}/><meshStandardMaterial color={quake?'#ff5267':'#ffd07c'} emissive={quake?'#ff1937':'#ffa93e'} emissiveIntensity={.9}/></mesh>)}
    {/* strength-training bar and floor anchor */}
    {time>=25.8&&time<30&&<group position={[-1.65,-1.4,.4]}>
      <mesh position={[0,1.42+smooth(25.8,29.5,time)*1.2,0]}><cylinderGeometry args={[.06,.06,3.8,12]}/><meshStandardMaterial color="#d9e2e7" metalness={.8}/></mesh>
      {[-1.6,1.6].map((xx,i)=><mesh key={i} position={[xx,1.42+smooth(25.8,29.5,time)*1.2,0]}><cylinderGeometry args={[.4,.4,.3,16]}/><meshStandardMaterial color="#d35c56" metalness={.25}/></mesh>)}
    </group>}
    {/* impact beam; its height is driven by Milo's push */}
    {city&&<group position={[0,beamY,-.15]}>
      <mesh><boxGeometry args={[7.2,.52,.75]}/><meshStandardMaterial color="#8e9baa" metalness={.78} roughness={.32}/></mesh>
      <mesh position={[0,0,.39]}><boxGeometry args={[6.9,.12,.04]}/><meshBasicMaterial color="#e3ad62"/></mesh>
      {[-3.25,3.25].map((xx,i)=><mesh key={i} position={[xx,0,0]}><boxGeometry args={[.24,.68,.9]}/><meshStandardMaterial color="#526174" metalness={.72}/></mesh>)}
    </group>}
    {quake&&[0,1,2,3,4,5].map((i)=><mesh key={i} position={[-3.8+i*1.52,-2.65,.3]} rotation={[0,0,(i%2?-.5:.45)]}><boxGeometry args={[.38,.62,.35]}/><meshStandardMaterial color="#8997a5"/></mesh>)}
    {/* vertical pressure waves during the hardest training */}
    {g>=5&&time<34&&[-2.5,-1.25,0,1.25,2.5].map((xx,i)=><mesh key={i} position={[xx,-.5+Math.sin(time*3+i)*.18,.6]}><boxGeometry args={[.035,3.6,.03]}/><meshBasicMaterial color={quake?'#ff4054':'#60d5e8'} transparent opacity={.24}/></mesh>)}
  </group>;
};

const CameraRig:React.FC<{frame:number;fps:number}> = ({frame,fps}) => {
  const {camera}=useThree();
  const time=frame/fps;
  const push=smooth(7,12,time)*.8 + smooth(38,44,time)*1.15 - smooth(47,53,time)*1.7;
  const quake=time>=33.5&&time<40.5;
  const shake=quake?Math.sin(time*24)*.16:0;
  camera.position.set(shake, .4+Math.sin(time*.7)*.12, 16.5-push);
  camera.lookAt(0,.05,0);
  return null;
};

type StoryBeat={start:number;end:number;caption:string;chapter:string};
const beats:StoryBeat[]=[
  {start:0,end:6.5,chapter:'THE RULE',caption:'From the day he was born, Milo lived inside his father’s gravity chamber.'},
  {start:6.5,end:10.5,chapter:'TWO HOURS',caption:'Every day, he earned two hours outside: sunlight, games, a little freedom.'},
  {start:10.5,end:17,chapter:'THE WEIGHT',caption:'At three G, Milo crawled. At five, he couldn’t lift his head.'},
  {start:17,end:20.8,chapter:'THE QUESTION',caption:'“Why are you doing this to me?”'},
  {start:20.8,end:25.8,chapter:'THE PROMISE',caption:'“So one day, no force can hold you down.”'},
  {start:25.8,end:33.5,chapter:'YEARS LATER',caption:'Milo learned to breathe, brace, and stand. At ten G, he could run.'},
  {start:33.5,end:40.5,chapter:'THE ACCIDENT',caption:'The city shook. A steel beam trapped his father. The alarms surged to twenty G.'},
  {start:40.5,end:46.5,chapter:'MILO CHOOSES',caption:'His legs trembled. His hands locked on the steel. He pushed.'},
  {start:46.5,end:47.8,chapter:'THE TURN',caption:'The beam rose.'},
  {start:47.8,end:51.2,chapter:'THE RESCUE',caption:'Milo pulled his father free. The chamber fell silent.'},
  {start:51.2,end:52.4,chapter:'THE DOOR OPENS',caption:'“Your two hours.”'},
  {start:52.4,end:54,chapter:'TOGETHER',caption:'“No, Dad. This time, we go together.”'},
];

const StoryOverlay:React.FC<{time:number;g:number}> = ({time,g}) => {
  const beat=beats.find((b)=>time>=b.start&&time<b.end)??beats[beats.length-1];
  const isTension=time>=33.5&&time<47.8;
  return <AbsoluteFill style={{pointerEvents:'none',fontFamily:'Arial,Helvetica,sans-serif'}}>
    <div style={{position:'absolute',top:64,left:54,right:54,display:'flex',justifyContent:'space-between',alignItems:'center',color:'#f9f2e7',textShadow:'0 3px 10px #10131c'}}>
      <div style={{fontSize:26,fontWeight:900,letterSpacing:5}}>MILO <span style={{color:'#e5b978'}}>· {beat.chapter}</span></div>
      <div style={{fontSize:38,fontWeight:1000,color:isTension?'#ff6872':'#cfe8f3',border:`3px solid ${isTension?'#ff6872':'#a2bac9'}`,borderRadius:14,padding:'7px 18px',background:'rgba(7,14,27,.64)'}}>{g}G</div>
    </div>
    {time>=20&&time<34&&<div style={{position:'absolute',top:132,left:54,color:'#f2d7a7',fontSize:24,fontWeight:900,letterSpacing:3,textShadow:'0 2px 8px #111'}}>AGE {time<28?6+Math.floor((time-20)*1.5):'17'}</div>}
    {time<10.5&&<div style={{position:'absolute',top:'31%',left:0,right:0,textAlign:'center',color:'#fff0cd',fontSize:31,fontWeight:900,letterSpacing:4,textShadow:'0 3px 10px #111'}}>DAILY BREAK · 02:00</div>}
    <div style={{position:'absolute',left:56,right:56,bottom:78,padding:'28px 34px',borderRadius:22,background:'linear-gradient(180deg,rgba(8,15,27,.22),rgba(8,15,27,.88))',textAlign:'center',color:'#fffaf2',fontSize:39,fontWeight:800,lineHeight:1.24,textShadow:'0 3px 6px #111,0 0 12px #111',WebkitTextStroke:'1px rgba(12,16,24,.45)'}}>{beat.caption}</div>
  </AbsoluteFill>;
};

export const GravityStory:React.FC<{durationInFrames:number;fps:number}> = ({durationInFrames,fps}) => {
  const frame=useCurrentFrame();
  const {width,height}=useVideoConfig();
  const time=frame/fps;
  const g=time<6.5?1:time<8.5?2:time<10.5?3:time<13.8?3:time<25.8?5:time<33.5?10:20;
  const open=time<10.5||time>=51.2;
  const quake=time>=33.5&&time<47.8;
  const beamY=time<40.5?-.7:time<46.5?interpolate(time,[40.5,46.5],[-.7,1.7],{extrapolateLeft:'clamp',extrapolateRight:'clamp'}):time<47.8?1.7:2.3;
  const adult=smooth(25.8,33.5,time);
  const ageScale=time<20.8?.6:time<25.8?.68+adult*.25:time<33.5?.78+adult*.22:1;
  const miloPose:Pose=time<10.5?'idle':time<14.5?'crawl':time<20.8?'kneel':time<25.8?'idle':time<29.5?'lift':time<33.5?'run':time<40.5?'idle':time<47.8?'push':'relieved';
  const fatherPose:Pose=time<17?'idle':time<20.8?'kneel':time<33.5?'idle':time<40.5?'trapped':time<47.8?'trapped':'relieved';
  const miloX=time>=40.5&&time<47.8?interpolate(time,[40.5,43],[-1.8,-.65],{extrapolateLeft:'clamp',extrapolateRight:'clamp'}):-1.65;
  const fatherX=time>=33.5&&time<51.2?1.65:1.45;
  const strain=time>=10.5&&time<25.8||time>=40.5&&time<47.8;
  const fatherY=time>=33.5&&time<47.8?-3.22:-3.08;
  return <AbsoluteFill style={{background:'#111a2a'}}>
    <ThreeCanvas width={width} height={height} camera={{fov:36,near:.1,far:80,position:[0,.4,16.5]}}>
      <CameraRig frame={frame} fps={fps}/>
      <Room time={time} g={g} open={open} quake={quake} beamY={beamY}/>
      <Character name="Milo" x={miloX} y={-3.12} scale={ageScale} pose={miloPose} t={time} strain={strain}/>
      <Character name="Father" x={fatherX} y={fatherY} scale={.93} pose={fatherPose} t={time} strain={time>=33.5&&time<47.8}/>
  </ThreeCanvas>
    <StoryOverlay time={time} g={g}/>
    <Audio src={staticFile('milo-narration.wav')} volume={1}/>
  </AbsoluteFill>;
};
