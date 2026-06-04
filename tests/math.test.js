import { describe, test, expect } from 'vitest';
import { calculateTotals, calculateCategoryTotals, calculateSplitBill } from '../src/js/utils/math.js';

describe('Math Utilities Tests', () => {
  
  describe('calculateTotals', () => {
    test('returns zero values for empty transaction list', () => {
      const result = calculateTotals([]);
      expect(result).toEqual({ income: 0, expense: 0, balance: 0 });
    });

    test('correctly sums up income and expenses', () => {
      const transactions = [
        { amount: 1000, type: 'income', category: 'Salary' },
        { amount: 250, type: 'expense', category: 'Food' },
        { amount: 50.5, type: 'expense', category: 'Transport' },
        { amount: 200, type: 'income', category: 'Freelance' }
      ];
      const result = calculateTotals(transactions);
      expect(result).toEqual({ income: 1200, expense: 300.5, balance: 899.5 });
    });

    test('handles float precision issues correctly', () => {
      const transactions = [
        { amount: 0.1, type: 'income' },
        { amount: 0.2, type: 'income' },
        { amount: 0.15, type: 'expense' }
      ];
      const result = calculateTotals(transactions);
      expect(result.balance).toBe(0.15); // Not 0.15000000000000002
    });
  });

  describe('calculateCategoryTotals', () => {
    test('returns empty object for empty transaction list', () => {
      expect(calculateCategoryTotals([])).toEqual({});
    });

    test('ignores income transactions', () => {
      const transactions = [
        { amount: 1000, type: 'income', category: 'Salary' }
      ];
      expect(calculateCategoryTotals(transactions)).toEqual({});
    });

    test('correctly aggregates expense categories', () => {
      const transactions = [
        { amount: 15.5, type: 'expense', category: 'Food' },
        { amount: 120, type: 'expense', category: 'Rent' },
        { amount: 25.3, type: 'expense', category: 'Food' },
        { amount: 10, type: 'expense', category: 'Entertainment' }
      ];
      const result = calculateCategoryTotals(transactions);
      expect(result).toEqual({
        Food: 40.8,
        Rent: 120,
        Entertainment: 10
      });
    });

    test('uses "Other" fallback for missing categories', () => {
      const transactions = [
        { amount: 15, type: 'expense' }
      ];
      expect(calculateCategoryTotals(transactions)).toEqual({ Other: 15 });
    });
  });

  describe('calculateSplitBill', () => {
    test('returns zeros if base amount is zero or negative', () => {
      const result = calculateSplitBill(0, 4);
      expect(result).toEqual({ totalAmount: 0, tipAmount: 0, taxAmount: 0, perPersonShare: 0 });
    });

    test('calculates correct split with zero tip and tax', () => {
      const result = calculateSplitBill(100, 4, 0, 0);
      expect(result).toEqual({ totalAmount: 100, tipAmount: 0, taxAmount: 0, perPersonShare: 25 });
    });

    test('calculates correct split with tip and tax percentages', () => {
      const result = calculateSplitBill(100, 4, 15, 8); // $15 tip, $8 tax = $123 total
      expect(result).toEqual({
        totalAmount: 123,
        tipAmount: 15,
        taxAmount: 8,
        perPersonShare: 30.75
      });
    });

    test('throws error if splitting among 0 or negative people', () => {
      expect(() => calculateSplitBill(100, 0)).toThrow('Number of people must be greater than 0');
      expect(() => calculateSplitBill(100, -1)).toThrow('Number of people must be greater than 0');
    });
  });
});
