import { describe, expect, it } from 'vitest';
import { formatShortMonthDay } from '../lib/presets';

describe('web helpers', () => {
  it('formats short month and day cleanly', () => {
    const res = formatShortMonthDay('2026-06-09T10:30:00Z');
    expect(res.day).toBe('09');
    expect(res.month).toBe('JUN');
  });
});
