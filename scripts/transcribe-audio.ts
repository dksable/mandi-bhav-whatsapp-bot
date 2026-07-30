import { stat } from 'node:fs/promises';
import { env } from '../src/config/env.js';
import { AudioConversionService } from '../src/services/audio-conversion.service.js';
import { AudioValidationService } from '../src/services/audio-validation.service.js';
import { createSpeechToTextProvider } from '../src/services/speech-to-text.provider.js';

const [filePath] = process.argv.slice(2);

if (!filePath) {
  console.error('Usage: npm run voice:transcribe -- ./path/to/audio.ogg');
  process.exit(1);
}

const mimeType = filePath.endsWith('.wav')
  ? 'audio/wav'
  : filePath.endsWith('.mp3')
    ? 'audio/mpeg'
    : filePath.endsWith('.m4a') || filePath.endsWith('.mp4')
      ? 'audio/mp4'
      : 'audio/ogg';

const audioValidationService = new AudioValidationService();
const audioConversionService = new AudioConversionService();
const speechToTextProvider = createSpeechToTextProvider();
const fileStats = await stat(filePath);

await audioValidationService.validateFile({
  filePath,
  mimeType,
  fileSizeBytes: fileStats.size,
});

const conversion = await audioConversionService.normalizeToWav(
  {
    filePath,
    mimeType,
  },
  { requestId: 'manual-voice-transcribe', messageId: 'manual' },
);

audioValidationService.validateDuration(conversion.durationSeconds);

const result = await speechToTextProvider.transcribe({
  filePath: conversion.outputPath,
  mimeType: 'audio/wav',
  requestedLanguage:
    env.voice.whisperLanguageMode === 'auto'
      ? null
      : env.voice.whisperLanguageMode,
});

console.log(
  JSON.stringify(
    {
      text: result.text,
      detectedLanguage: result.detectedLanguage,
      provider: result.provider,
    },
    null,
    2,
  ),
);
