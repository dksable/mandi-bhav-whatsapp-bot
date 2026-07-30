import type { SpeechToTextInput, SpeechToTextProvider, TranscriptionResult } from '../types/voice.types.js';
export declare class WhisperCppSpeechToTextProvider implements SpeechToTextProvider {
    transcribe(input: SpeechToTextInput): Promise<TranscriptionResult>;
    private assertRuntimeAvailable;
    private runWhisper;
}
export declare class MockSpeechToTextProvider implements SpeechToTextProvider {
    transcribe(): Promise<TranscriptionResult>;
}
export declare const createSpeechToTextProvider: () => SpeechToTextProvider;
