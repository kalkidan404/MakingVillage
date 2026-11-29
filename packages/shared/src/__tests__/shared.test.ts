import { describe, expect, it } from 'vitest';
import { isAtLeast18, snapToGrid, roundDistanceKm } from '../index.js';

describe('@makevillage/shared', () => {
  it('snaps coordinates deterministically to 0.01 degree grid center', () => {
    const p1 = snapToGrid(51.5432, -0.0567);
    const p2 = snapToGrid(51.5499, -0.0501);
    expect(p1).toEqual({ lat: 51.545, lng: -0.055 });
    expect(p2).toEqual({ lat: 51.545, lng: -0.055 });
  });

  it('validates 18+ age boundary accurately', () => {
    const ref = new Date('2026-11-29T00:00:00Z');
    expect(isAtLeast18('2008-11-29', ref)).toBe(true);
    expect(isAtLeast18('2008-11-30', ref)).toBe(false);
    expect(isAtLeast18('1995-05-10', ref)).toBe(true);
  });

  it('rounds distances cleanly', () => {
    expect(roundDistanceKm(400)).toBe(0.5);
    expect(roundDistanceKm(2340)).toBe(2.3);
  });
});
