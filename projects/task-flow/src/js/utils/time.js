/**
 * TaskFlow Time Utilities
 */

/**
 * Formats a duration in seconds to a human-readable format.
 * Examples: 45 -> "45s", 72 -> "01m 12s", 3665 -> "01h 01m 05s"
 * @param {number} totalSeconds - Cumulative seconds
 * @returns {string} Formatted text duration
 */
export function formatDuration(totalSeconds) {
  const secs = Math.max(0, Math.round(totalSeconds));
  
  if (secs === 0) return '0s';

  const hours = Math.floor(secs / 3600);
  const minutes = Math.floor((secs % 3600) / 60);
  const remainingSeconds = secs % 60;

  const parts = [];

  if (hours > 0) {
    const padH = String(hours).padStart(2, '0');
    parts.push(`${padH}h`);
  }

  if (minutes > 0 || hours > 0) {
    const padM = String(minutes).padStart(2, '0');
    parts.push(`${padM}m`);
  }

  const padS = String(remainingSeconds).padStart(2, '0');
  parts.push(`${padS}s`);

  return parts.join(' ');
}

/**
 * Computes the live active elapsed seconds for a task that is currently running.
 * @param {number|string} lastStarted - Unix timestamp when status changed to in-progress
 * @param {number} accumulatedSeconds - Previously accumulated seconds
 * @returns {number} Current total elapsed seconds
 */
export function calculateActiveTime(lastStarted, accumulatedSeconds = 0) {
  if (!lastStarted) return accumulatedSeconds;
  
  const start = parseInt(lastStarted, 10);
  if (isNaN(start) || start <= 0) return accumulatedSeconds;

  const now = Date.now();
  if (now < start) return accumulatedSeconds; // Guard against system clock modifications

  const currentRunSeconds = (now - start) / 1000;
  return Math.round(accumulatedSeconds + currentRunSeconds);
}
