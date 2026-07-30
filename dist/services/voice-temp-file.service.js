import { randomUUID } from 'node:crypto';
import { mkdir, rm, stat, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { env } from '../config/env.js';
import { logger } from '../utils/logger.js';
const EXTENSION_BY_MIME = {
    'audio/ogg': 'ogg',
    'audio/opus': 'opus',
    'audio/mpeg': 'mp3',
    'audio/mp4': 'm4a',
    'audio/aac': 'aac',
    'audio/wav': 'wav',
    'audio/x-wav': 'wav',
};
const normalizeMimeType = (mimeType) => mimeType?.split(';')[0]?.trim().toLocaleLowerCase('en-US') ?? null;
export class VoiceTempFileService {
    tempDir;
    constructor(tempDir = env.voice.tempDir) {
        this.tempDir = tempDir;
    }
    async ensureTempDirectory() {
        await mkdir(this.tempDir, { recursive: true });
    }
    async createTempPath(mimeType) {
        await this.ensureTempDirectory();
        const extension = this.resolveExtension(mimeType);
        const fileName = `${randomUUID()}.${extension}`;
        return this.resolveSafePath(fileName);
    }
    async createConvertedPath() {
        await this.ensureTempDirectory();
        return this.resolveSafePath(`${randomUUID()}.wav`);
    }
    async writeBuffer(input) {
        const filePath = await this.createTempPath(input.mimeType);
        await writeFile(filePath, input.contents);
        const fileStats = await stat(filePath);
        return {
            filePath,
            fileSizeBytes: fileStats.size,
        };
    }
    async cleanup(filePaths, options) {
        if (!env.voice.deleteTempFiles) {
            return;
        }
        for (const filePath of new Set(filePaths.filter(Boolean))) {
            try {
                const safePath = this.resolveSafePath(path.basename(filePath));
                await rm(safePath, { force: true });
                logger.info('Voice temp file cleaned up', {
                    requestId: options.requestId,
                    messageId: options.messageId,
                    cleanupSuccess: true,
                });
            }
            catch (error) {
                logger.warn('Voice temp file cleanup failed', {
                    requestId: options.requestId,
                    messageId: options.messageId,
                    cleanupSuccess: false,
                    message: error instanceof Error ? error.message : 'Unknown error',
                });
            }
        }
    }
    resolveExtension(mimeType) {
        const normalized = normalizeMimeType(mimeType);
        if (normalized && EXTENSION_BY_MIME[normalized]) {
            return EXTENSION_BY_MIME[normalized];
        }
        return 'audio';
    }
    resolveSafePath(fileName) {
        const resolvedPath = path.resolve(this.tempDir, fileName);
        const resolvedTempDir = path.resolve(this.tempDir);
        if (!resolvedPath.startsWith(`${resolvedTempDir}${path.sep}`)) {
            throw new Error('Unsafe temp file path');
        }
        return resolvedPath;
    }
}
//# sourceMappingURL=voice-temp-file.service.js.map