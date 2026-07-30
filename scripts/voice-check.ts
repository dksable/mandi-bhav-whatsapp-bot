import { env } from '../src/config/env.js';
import {
  getVoiceReadinessStatus,
  isVoiceTempDirectoryWritable,
} from '../src/utils/voice-readiness.js';

const status = await getVoiceReadinessStatus();
const tempDirectoryWritable = await isVoiceTempDirectoryWritable();

console.log(
  JSON.stringify(
    {
      enabled: status.enabled,
      provider: status.provider,
      binaryAvailable: status.binaryAvailable,
      modelAvailable: status.modelAvailable,
      ffmpegAvailable: status.ffmpegAvailable,
      tempDirectoryWritable,
      maxAudioSeconds: env.voice.maxAudioSeconds,
      maxFileSizeMb: env.voice.maxFileSizeMb,
      maxConcurrentTranscriptions: env.voice.maxConcurrentTranscriptions,
      maxQueueSize: env.voice.maxQueueSize,
    },
    null,
    2,
  ),
);

if (
  status.enabled &&
  (!status.binaryAvailable ||
    !status.modelAvailable ||
    !status.ffmpegAvailable ||
    !tempDirectoryWritable)
) {
  process.exitCode = 1;
}
