import React from 'react';
import {Composition} from 'remotion';
import {Demo3D} from './scenes/Demo3D';
import {defaultDemo3DProps, Demo3DProps, FORMATS} from './scenes/props';

/**
 * calculateMetadata lets the workflow drive length / fps / aspect ratio through
 * `--props`, so one composition can render landscape reels, 9:16 shorts, etc.
 * without editing code or re-pushing.
 */
const computeMetadata = ({props}: {props: Demo3DProps}) => {
  const format = FORMATS[props.format] ?? FORMATS.landscape;
  const fps = props.fps > 0 ? props.fps : 30;
  return {
    durationInFrames: Math.max(1, Math.round(props.durationInFrames || 300)),
    fps,
    width: format.width,
    height: format.height,
  };
};

export const RemotionRoot: React.FC = () => {
  return (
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
  );
};
