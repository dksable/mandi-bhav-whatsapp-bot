import type { VoiceReadinessStatus } from '../types/voice.types.js';
export declare const getVoiceReadinessStatus: () => Promise<VoiceReadinessStatus>;
export declare const isVoiceTempDirectoryWritable: () => Promise<boolean>;
