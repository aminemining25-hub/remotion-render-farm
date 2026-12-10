/**
 * Props for the Demo3D composition.
 *
 * Everything here can be overridden from the GitHub Actions workflow with the
 * `props` input (a JSON object), e.g.
 *   {"title":"ORBIT","subtitle":"a 3d test","accent":"#7cf7ff","format":"portrait"}
 *
 * `durationInFrames` and `fps` are also injected by the workflow, so you normally
 * only set the content fields.
 */

export type VideoFormat = 'landscape' | 'portrait' | 'square';

export const FORMATS: Record<VideoFormat, {width: number; height: number}> = {
  landscape: {width: 1920, height: 1080},
  portrait: {width: 1080, height: 1920},
  square: {width: 1080, height: 1080},
};

export type Demo3DProps = {
  /** Main headline drawn over the 3D scene. */
  title: string;
  /** Small line under the headline. */
  subtitle: string;
  /** Hex color for the glowing object + UI accents. */
  accent: string;
  /** Hex color behind the 3D scene. */
  background: string;
  /** Which way the video is oriented. */
  format: VideoFormat;
  /** Total length of the video, in frames. */
  durationInFrames: number;
  /** Frames per second. */
  fps: number;
  /** Changes the object/motion layout so renders do not all look identical. */
  seed: number;
};

export const defaultDemo3DProps: Demo3DProps = {
  title: 'ORBIT',
  subtitle: 'rendered on a free github runner',
  accent: '#7cf7ff',
  background: '#07070c',
  format: 'landscape',
  durationInFrames: 300,
  fps: 30,
  seed: 1,
};
