import { randomUUID } from 'node:crypto';
import { mkdir, rm, stat, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { env } from '../config/env.js';
import { logger } from '../utils/logger.js';

const EXTENSION_BY_MIME: Record<string, string> = {
  'audio/ogg': 'ogg',
  'audio/opus': 'opus',
  'audio/mpeg': 'mp3',
  'audio/mp4': 'm4a',
  'audio/aac': 'aac',
  'audio/wav': 'wav',
  'audio/x-wav': 'wav',
};

const normalizeMimeType = (mimeType: string | null): string | null =>
  mimeType?.split(';')[0]?.trim().toLocaleLowerCase('en-US') ?? null;

export class VoiceTempFileService {
  public constructor(private readonly tempDir = env.voice.tempDir) {}

  public async ensureTempDirectory(): Promise<void> {
    await mkdir(this.tempDir, { recursive: true });
  }

  public async createTempPath(mimeType: string | null): Promise<string> {
    await this.ensureTempDirectory();

    const extension = this.resolveExtension(mimeType);
    const fileName = `${randomUUID()}.${extension}`;

    return this.resolveSafePath(fileName);
  }

  public async createConvertedPath(): Promise<string> {
    await this.ensureTempDirectory();

    return this.resolveSafePath(`${randomUUID()}.wav`);
  }

  public async writeBuffer(
    input: {
      contents: Buffer;
      mimeType: string | null;
    },
  ): Promise<{ filePath: string; fileSizeBytes: number }> {
    const filePath = await this.createTempPath(input.mimeType);
    await writeFile(filePath, input.contents);
    const fileStats = await stat(filePath);

    return {
      filePath,
      fileSizeBytes: fileStats.size,
    };
  }

  public async cleanup(
    filePaths: Array<string | null | undefined>,
    options: { requestId: string; messageId?: string | undefined },
  ): Promise<void> {
    if (!env.voice.deleteTempFiles) {
      return;
    }

    for (const filePath of new Set(filePaths.filter(Boolean))) {
      try {
        const safePath = this.resolveSafePath(path.basename(filePath!));
        await rm(safePath, { force: true });
        logger.info('Voice temp file cleaned up', {
          requestId: options.requestId,
          messageId: options.messageId,
          cleanupSuccess: true,
        });
      } catch (error) {
        logger.warn('Voice temp file cleanup failed', {
          requestId: options.requestId,
          messageId: options.messageId,
          cleanupSuccess: false,
          message: error instanceof Error ? error.message : 'Unknown error',
        });
      }
    }
  }

  private resolveExtension(mimeType: string | null): string {
    const normalized = normalizeMimeType(mimeType);

    if (normalized && EXTENSION_BY_MIME[normalized]) {
      return EXTENSION_BY_MIME[normalized];
    }

    return 'audio';
  }

  private resolveSafePath(fileName: string): string {
    const resolvedPath = path.resolve(this.tempDir, fileName);
    const resolvedTempDir = path.resolve(this.tempDir);

    if (!resolvedPath.startsWith(`${resolvedTempDir}${path.sep}`)) {
      throw new Error('Unsafe temp file path');
    }

    return resolvedPath;
  }
}
