import { access, mkdir } from 'node:fs/promises';
import { constants } from 'node:fs';
import { spawn } from 'node:child_process';
import { env } from '../config/env.js';
import type { VoiceReadinessStatus } from '../types/voice.types.js';

const canRead = async (filePath: string): Promise<boolean> => {
  try {
    await access(filePath, constants.R_OK);
    return true;
  } catch {
    return false;
  }
};

const canExecute = async (filePath: string): Promise<boolean> => {
  try {
    await access(filePath, constants.X_OK);
    return true;
  } catch {
    return await commandResponds(filePath, ['-version']);
  }
};

const commandResponds = async (
  command: string,
  args: string[],
): Promise<boolean> =>
  await new Promise((resolve) => {
    const child = spawn(command, args, {
      stdio: 'ignore',
    });
    const timer = setTimeout(() => {
      child.kill('SIGKILL');
      resolve(false);
    }, 3000);

    child.on('error', () => {
      clearTimeout(timer);
      resolve(false);
    });

    child.on('close', (code) => {
      clearTimeout(timer);
      resolve(code === 0);
    });
  });

export const getVoiceReadinessStatus =
  async (): Promise<VoiceReadinessStatus> => ({
    enabled: env.voice.enabled,
    provider: env.voice.whisperProvider,
    binaryAvailable:
      env.voice.whisperProvider === 'mock'
        ? true
        : await canExecute(env.voice.whisperBinaryPath),
    modelAvailable:
      env.voice.whisperProvider === 'mock'
        ? true
        : await canRead(env.voice.whisperModelPath),
    ffmpegAvailable: await canExecute(env.voice.ffmpegBinaryPath),
  });

export const isVoiceTempDirectoryWritable = async (): Promise<boolean> => {
  try {
    await mkdir(env.voice.tempDir, { recursive: true });
    await access(env.voice.tempDir, constants.W_OK);
    return true;
  } catch {
    return false;
  }
};
