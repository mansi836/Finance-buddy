/**
 * FinanceBuddy Validation Utilities
 */

/**
 * Validates inputs for creating or editing a transaction.
 * @param {string} description - Name of transaction
 * @param {number|string} amount - Transaction cost
 * @param {string} category - Transaction category
 * @param {string} type - 'income' or 'expense'
 * @returns {Object} { isValid, errors: { field: message } }
 */
export function validateTransaction(description, amount, category, type) {
  const errors = {};

  const cleanDescription = (description || '').trim();
  if (!cleanDescription) {
    errors.description = 'Description is required';
  } else if (cleanDescription.length > 50) {
    errors.description = 'Description must be 50 characters or less';
  }

  const parsedAmount = parseFloat(amount);
  if (isNaN(parsedAmount)) {
    errors.amount = 'Amount must be a number';
  } else if (parsedAmount <= 0) {
    errors.amount = 'Amount must be greater than zero';
  }

  if (type !== 'income' && type !== 'expense') {
    errors.type = 'Type must be "income" or "expense"';
  }

  // Categories are only required for expenses
  if (type === 'expense' && !(category || '').trim()) {
    errors.category = 'Category is required for expenses';
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors
  };
}

/**
 * Validates inputs for the split bill calculator.
 * @param {number|string} amount - Total bill amount
 * @param {number|string} numPeople - Total split count
 * @param {number|string} tipPercentage - Optional tip percentage
 * @param {number|string} taxPercentage - Optional tax percentage
 * @returns {Object} { isValid, errors: { field: message } }
 */
export function validateSplitInputs(amount, numPeople, tipPercentage = 0, taxPercentage = 0) {
  const errors = {};

  const parsedAmount = parseFloat(amount);
  if (isNaN(parsedAmount)) {
    errors.amount = 'Bill amount must be a number';
  } else if (parsedAmount <= 0) {
    errors.amount = 'Bill amount must be greater than zero';
  }

  const parsedPeople = parseInt(numPeople, 10);
  if (isNaN(parsedPeople)) {
    errors.numPeople = 'Number of people must be a number';
  } else if (parsedPeople < 1) {
    errors.numPeople = 'There must be at least 1 person';
  } else if (parseFloat(numPeople) !== parsedPeople) {
    errors.numPeople = 'Number of people must be a whole number';
  }

  const parsedTip = parseFloat(tipPercentage);
  if (isNaN(parsedTip) || parsedTip < 0) {
    errors.tipPercentage = 'Tip percentage must be a non-negative number';
  }

  const parsedTax = parseFloat(taxPercentage);
  if (isNaN(parsedTax) || parsedTax < 0) {
    errors.taxPercentage = 'Tax percentage must be a non-negative number';
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors
  };
}
