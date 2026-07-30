import { access } from 'node:fs/promises';
import { constants } from 'node:fs';
import { spawn } from 'node:child_process';
import { env } from '../config/env.js';
import { VoiceProcessingError } from '../errors/voice-error.js';
import type {
  SpeechToTextInput,
  SpeechToTextProvider,
  TranscriptionResult,
} from '../types/voice.types.js';

const MAX_CAPTURE_BYTES = 64 * 1024;

const capture = (current: string, chunk: Buffer): string =>
  `${current}${chunk.toString('utf8')}`.slice(-MAX_CAPTURE_BYTES);

const normalizeTranscription = (value: string): string =>
  value
    .split('\n')
    .map((line) => line.replace(/^\s*\[[^\]]+\]\s*/u, '').trim())
    .filter(Boolean)
    .join(' ')
    .replace(/\s+/gu, ' ')
    .trim();

const parseDetectedLanguage = (stderr: string): string | null => {
  const match = /detected language:\s*([a-z-]+)/iu.exec(stderr);

  return match?.[1]?.toLocaleLowerCase('en-US') ?? null;
};

export class WhisperCppSpeechToTextProvider implements SpeechToTextProvider {
  public async transcribe(
    input: SpeechToTextInput,
  ): Promise<TranscriptionResult> {
    await this.assertRuntimeAvailable();

    const startedAt = Date.now();
    const args = [
      '-m',
      env.voice.whisperModelPath,
      '-f',
      input.filePath,
      '-nt',
      '-np',
    ];

    if (input.requestedLanguage && input.requestedLanguage !== 'auto') {
      args.push('-l', input.requestedLanguage);
    } else if (env.voice.whisperLanguageMode !== 'auto') {
      args.push('-l', env.voice.whisperLanguageMode);
    }

    const result = await this.runWhisper(args);
    const text = normalizeTranscription(result.stdout);

    if (text.length === 0) {
      throw new VoiceProcessingError('VOICE_TRANSCRIPTION_EMPTY');
    }

    return {
      text,
      detectedLanguage: parseDetectedLanguage(result.stderr),
      durationSeconds: (Date.now() - startedAt) / 1000,
      confidence: null,
      provider: 'whisper_cpp',
    };
  }

  private async assertRuntimeAvailable(): Promise<void> {
    try {
      await access(env.voice.whisperModelPath, constants.R_OK);
    } catch {
      throw new VoiceProcessingError('WHISPER_MODEL_NOT_FOUND');
    }

    try {
      await access(env.voice.whisperBinaryPath, constants.X_OK);
    } catch {
      throw new VoiceProcessingError('VOICE_TRANSCRIPTION_FAILED');
    }
  }

  private async runWhisper(
    args: string[],
  ): Promise<{ stdout: string; stderr: string }> {
    return await new Promise((resolve, reject) => {
      const child = spawn(env.voice.whisperBinaryPath, args, {
        stdio: ['ignore', 'pipe', 'pipe'],
      });
      let stdout = '';
      let stderr = '';
      let settled = false;
      const timer = setTimeout(() => {
        settled = true;
        child.kill('SIGKILL');
        reject(new VoiceProcessingError('VOICE_PROCESSING_TIMEOUT'));
      }, env.voice.whisperTimeoutMs);

      child.stdout.on('data', (chunk: Buffer) => {
        stdout = capture(stdout, chunk);
      });

      child.stderr.on('data', (chunk: Buffer) => {
        stderr = capture(stderr, chunk);
      });

      child.on('error', () => {
        clearTimeout(timer);
        if (!settled) {
          reject(new VoiceProcessingError('VOICE_TRANSCRIPTION_FAILED'));
        }
      });

      child.on('close', (code) => {
        clearTimeout(timer);

        if (settled) {
          return;
        }

        if (code === 0) {
          resolve({ stdout, stderr });
          return;
        }

        reject(new VoiceProcessingError('VOICE_TRANSCRIPTION_FAILED'));
      });
    });
  }
}

export class MockSpeechToTextProvider implements SpeechToTextProvider {
  public transcribe(): Promise<TranscriptionResult> {
    return Promise.resolve({
      text: 'Indore mandi me gehu ka bhav',
      detectedLanguage: 'hi',
      durationSeconds: 1,
      confidence: null,
      provider: 'mock',
    });
  }
}

export const createSpeechToTextProvider = (): SpeechToTextProvider => {
  if (env.voice.whisperProvider === 'mock') {
    return new MockSpeechToTextProvider();
  }

  return new WhisperCppSpeechToTextProvider();
};
