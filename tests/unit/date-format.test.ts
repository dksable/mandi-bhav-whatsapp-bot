import { describe, expect, it } from 'vitest';
import {
  formatSourceDate,
  isSourceDateOlderThanToday,
} from '../../src/utils/date-format.js';
import { MessageLanguage } from '../../src/types/message.types.js';

describe('date formatting', () => {
  it('formats DD/MM/YYYY in English', () => {
    expect(formatSourceDate('27/07/2026', MessageLanguage.ENGLISH)).toBe(
      '27 Jul 2026',
    );
  });

  it('formats DD-MM-YYYY in Hinglish', () => {
    expect(formatSourceDate('27-07-2026', MessageLanguage.HINGLISH)).toBe(
      '27 Jul 2026',
    );
  });

  it('formats YYYY-MM-DD in Hindi', () => {
    expect(formatSourceDate('2026-07-27', MessageLanguage.HINDI)).toBe(
      '27 जुलाई 2026',
    );
  });

  it('preserves invalid source date', () => {
    expect(formatSourceDate('bad-date', MessageLanguage.ENGLISH)).toBe(
      'bad-date',
    );
  });

  it('detects older data in Asia/Kolkata', () => {
    expect(
      isSourceDateOlderThanToday(
        '27/07/2026',
        new Date('2026-07-28T08:00:00+05:30'),
      ),
    ).toBe(true);
  });

  it('does not mark current-date data as old', () => {
    expect(
      isSourceDateOlderThanToday(
        '28/07/2026',
        new Date('2026-07-28T08:00:00+05:30'),
      ),
    ).toBe(false);
  });
});
