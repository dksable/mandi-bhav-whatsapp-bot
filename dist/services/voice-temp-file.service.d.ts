export declare class VoiceTempFileService {
    private readonly tempDir;
    constructor(tempDir?: string);
    ensureTempDirectory(): Promise<void>;
    createTempPath(mimeType: string | null): Promise<string>;
    createConvertedPath(): Promise<string>;
    writeBuffer(input: {
        contents: Buffer;
        mimeType: string | null;
    }): Promise<{
        filePath: string;
        fileSizeBytes: number;
    }>;
    cleanup(filePaths: Array<string | null | undefined>, options: {
        requestId: string;
        messageId?: string | undefined;
    }): Promise<void>;
    private resolveExtension;
    private resolveSafePath;
}
