import {Config} from '@remotion/cli/config';

// JPEG frames are ~2x faster to encode than PNG and look identical after H.264.
Config.setVideoImageFormat('jpeg');
Config.setJpegQuality(95);
Config.setOverwriteOutput(true);
Config.setCodec('h264');
