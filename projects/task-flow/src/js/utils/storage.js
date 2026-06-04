/**
 * TaskFlow Storage Utilities
 */

/**
 * Saves the tasks list array to localStorage.
 * @param {string} key - Storage key
 * @param {Array} tasks - Tasks list array
 * @returns {boolean} Success status
 */
export function saveTasks(key, tasks) {
  try {
    localStorage.setItem(key, JSON.stringify(tasks));
    return true;
  } catch (e) {
    console.error('Failed to save tasks to localStorage:', e);
    return false;
  }
}

/**
 * Loads tasks list from localStorage.
 * @param {string} key - Storage key
 * @param {Array} fallback - Default fallback array
 * @returns {Array} List of tasks
 */
export function loadTasks(key, fallback = []) {
  try {
    const data = localStorage.getItem(key);
    if (!data) return fallback;
    const parsed = JSON.parse(data);
    return Array.isArray(parsed) ? parsed : fallback;
  } catch (e) {
    console.error('Failed to load tasks from localStorage:', e);
    return fallback;
  }
}
