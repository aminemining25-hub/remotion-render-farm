import React from 'react';
import {Composition} from 'remotion';
import {Demo3D} from './scenes/Demo3D';
import {defaultDemo3DProps, FORMATS} from './scenes/props';
import {GravityChamber} from './scenes/GravityChamber';
import {GravityChamberStyle} from './scenes/GravityChamberStyle';
import {GravityStory} from './scenes/GravityStory';
import {KoaFirstFire} from './scenes/KoaFirstFire';

/**
 * calculateMetadata lets the workflow drive length / fps / aspect ratio through
 * `--props`, so one composition can render landscape reels, 9:16 shorts, etc.
 * without editing code or re-pushing.
 */
const computeMetadata = ({props}: {props: {format?: keyof typeof FORMATS; fps?: number; durationInFrames?: number}}) => {
  const format = props.format ? FORMATS[props.format] : FORMATS.portrait;
  const fps = props.fps && props.fps > 0 ? props.fps : 30;
  return {
    durationInFrames: Math.max(1, Math.round(props.durationInFrames || 300)),
    fps,
    width: format.width,
    height: format.height,
  };
};

export const RemotionRoot: React.FC = () => {
  return (
    <>
    <Composition
      id="Demo3D"
      component={Demo3D}
      durationInFrames={defaultDemo3DProps.durationInFrames}
      fps={defaultDemo3DProps.fps}
      width={FORMATS.landscape.width}
      height={FORMATS.landscape.height}
      defaultProps={defaultDemo3DProps}
      calculateMetadata={computeMetadata}
    />
    <Composition
      id="GravityChamber"
      component={GravityChamber}
      durationInFrames={1200}
      fps={30}
      width={FORMATS.portrait.width}
      height={FORMATS.portrait.height}
      defaultProps={{durationInFrames: 1200, fps: 30}}
      calculateMetadata={computeMetadata}
    />
    <Composition
      id="GravityChamberStyle"
      component={GravityChamberStyle}
      durationInFrames={240}
      fps={24}
      width={FORMATS.portrait.width}
      height={FORMATS.portrait.height}
      defaultProps={{durationInFrames: 240, fps: 24}}
    />
    <Composition
      id="GravityStory"
      component={GravityStory}
      durationInFrames={1296}
      fps={24}
      width={FORMATS.portrait.width}
      height={FORMATS.portrait.height}
      defaultProps={{durationInFrames: 1296, fps: 24}}
    />
    <Composition
      id="KoaFirstFire"
      component={KoaFirstFire}
      durationInFrames={1440}
      fps={24}
      width={FORMATS.portrait.width}
      height={FORMATS.portrait.height}
      defaultProps={{durationInFrames: 1440, fps: 24}}
      calculateMetadata={computeMetadata}
    />
    </>
  );
};
