/**
 * FinanceBuddy Storage Utilities
 */

/**
 * Saves data to localStorage.
 * @param {string} key - Storage key
 * @param {*} data - Data to serialize and store
 * @returns {boolean} Success status
 */
export function saveToStorage(key, data) {
  try {
    const serialized = JSON.stringify(data);
    localStorage.setItem(key, serialized);
    return true;
  } catch (e) {
    console.error('Failed to save to localStorage:', e);
    return false;
  }
}

/**
 * Loads data from localStorage.
 * @param {string} key - Storage key
 * @param {*} fallback - Fallback value if key does not exist or fails to load
 * @returns {*} Retrieved data or fallback
 */
export function loadFromStorage(key, fallback = null) {
  try {
    const data = localStorage.getItem(key);
    if (data === null) {
      return fallback;
    }
    return JSON.parse(data);
  } catch (e) {
    console.error('Failed to parse data from localStorage:', e);
    return fallback;
  }
}
