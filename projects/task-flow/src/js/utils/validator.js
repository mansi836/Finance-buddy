/**
 * TaskFlow Validation Utilities
 */

/**
 * Validates inputs for creating a task.
 * @param {string} title - Task title
 * @param {string} description - Task description (optional)
 * @param {string} priority - Task priority ('low' | 'medium' | 'high')
 * @returns {Object} { isValid, errors }
 */
export function validateTaskInputs(title, description = '', priority) {
  const errors = {};

  const cleanTitle = (title || '').trim();
  if (!cleanTitle) {
    errors.title = 'Task title is required';
  } else if (cleanTitle.length > 40) {
    errors.title = 'Task title must be 40 characters or less';
  }

  const cleanDescription = (description || '').trim();
  if (cleanDescription.length > 150) {
    errors.description = 'Description must be 150 characters or less';
  }

  const validPriorities = ['low', 'medium', 'high'];
  if (!validPriorities.includes(priority)) {
    errors.priority = 'Priority must be "low", "medium", or "high"';
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors
  };
}
