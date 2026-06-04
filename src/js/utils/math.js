/**
 * FinanceBuddy Math Utilities
 */

/**
 * Calculates total balance, total income, and total expenses.
 * @param {Array} transactions - List of transactions
 * @returns {Object} { balance, income, expense }
 */
export function calculateTotals(transactions = []) {
  let income = 0;
  let expense = 0;

  transactions.forEach(t => {
    const amt = parseFloat(t.amount) || 0;
    if (t.type === 'income') {
      income += amt;
    } else if (t.type === 'expense') {
      expense += amt;
    }
  });

  return {
    income: parseFloat(income.toFixed(2)),
    expense: parseFloat(expense.toFixed(2)),
    balance: parseFloat((income - expense).toFixed(2))
  };
}

/**
 * Groups expenses by category and calculates their totals.
 * @param {Array} transactions - List of transactions
 * @returns {Object} Dictionary of category totals
 */
export function calculateCategoryTotals(transactions = []) {
  const categories = {};
  
  transactions.forEach(t => {
    if (t.type === 'expense') {
      const cat = t.category || 'Other';
      const amt = parseFloat(t.amount) || 0;
      categories[cat] = (categories[cat] || 0) + amt;
    }
  });

  // Round values
  Object.keys(categories).forEach(cat => {
    categories[cat] = parseFloat(categories[cat].toFixed(2));
  });

  return categories;
}

/**
 * Calculates the split share for a bill including tips and taxes.
 * @param {number} amount - Base bill amount
 * @param {number} numPeople - Number of people splitting
 * @param {number} tipPercentage - Percentage tip
 * @param {number} taxPercentage - Percentage tax
 * @returns {Object} { totalAmount, tipAmount, taxAmount, perPersonShare }
 */
export function calculateSplitBill(amount, numPeople, tipPercentage = 0, taxPercentage = 0) {
  const base = parseFloat(amount) || 0;
  let people = parseInt(numPeople, 10);
  if (isNaN(people)) {
    people = 1;
  }
  const tipPercent = parseFloat(tipPercentage) || 0;
  const taxPercent = parseFloat(taxPercentage) || 0;

  if (base <= 0) {
    return { totalAmount: 0, tipAmount: 0, taxAmount: 0, perPersonShare: 0 };
  }

  if (people <= 0) {
    throw new Error('Number of people must be greater than 0');
  }

  const tipAmount = (base * tipPercent) / 100;
  const taxAmount = (base * taxPercent) / 100;
  const totalAmount = base + tipAmount + taxAmount;
  const perPersonShare = totalAmount / people;

  return {
    totalAmount: parseFloat(totalAmount.toFixed(2)),
    tipAmount: parseFloat(tipAmount.toFixed(2)),
    taxAmount: parseFloat(taxAmount.toFixed(2)),
    perPersonShare: parseFloat(perPersonShare.toFixed(2))
  };
}
