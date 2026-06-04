import { describe, test, expect, vi, beforeEach, afterEach } from 'vitest';
import { formatDuration, calculateActiveTime } from '../src/js/utils/time.js';

describe('Time Utilities Tests', () => {

  describe('formatDuration', () => {
    test('returns "0s" for zero or negative values', () => {
      expect(formatDuration(0)).toBe('0s');
      expect(formatDuration(-12)).toBe('0s');
    });

    test('formats only seconds correctly', () => {
      expect(formatDuration(45)).toBe('45s');
      expect(formatDuration(5)).toBe('05s');
    });

    test('formats minutes and seconds correctly', () => {
      expect(formatDuration(72)).toBe('01m 12s'); // 1m 12s
      expect(formatDuration(125)).toBe('02m 05s'); // 2m 05s
    });

    test('formats hours, minutes, and seconds correctly', () => {
      expect(formatDuration(3665)).toBe('01h 01m 05s'); // 1h 1m 5s
      expect(formatDuration(37205)).toBe('10h 20m 05s'); // 10h 20m 5s
    });
  });

  describe('calculateActiveTime', () => {
    beforeEach(() => {
      vi.useFakeTimers();
    });

    afterEach(() => {
      vi.useRealTimers();
    });

    test('returns accumulated time if lastStarted is missing or invalid', () => {
      expect(calculateActiveTime(null, 120)).toBe(120);
      expect(calculateActiveTime(undefined, 50)).toBe(50);
      expect(calculateActiveTime('abc', 10)).toBe(10);
    });

    test('calculates correct active duration based on timestamp', () => {
      const startTime = Date.now(); // fake current time
      
      // Advance fake timers by 10.5 seconds
      vi.advanceTimersByTime(10500);

      const activeSeconds = calculateActiveTime(startTime, 30);
      expect(activeSeconds).toBe(41); // 30s accumulated + 11s active (rounded 10.5)
    });

    test('handles reverse system clock anomalies gracefully', () => {
      const startTime = Date.now();
      
      // Set clock back in time (simulate user changing system clock back)
      vi.setSystemTime(startTime - 5000);

      const activeSeconds = calculateActiveTime(startTime, 30);
      expect(activeSeconds).toBe(30); // falls back to accumulated, does not subtract
    });
  });
});
