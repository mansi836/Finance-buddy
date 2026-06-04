import { describe, test, expect } from 'vitest';
import { validateTransaction, validateSplitInputs } from '../src/js/utils/validation.js';

describe('Validation Utilities Tests', () => {
  
  describe('validateTransaction', () => {
    test('passes for valid income transaction', () => {
      const result = validateTransaction('Salary Payment', 1500, '', 'income');
      expect(result.isValid).toBe(true);
      expect(result.errors).toEqual({});
    });

    test('passes for valid expense transaction with category', () => {
      const result = validateTransaction('Groceries', '45.50', 'Food', 'expense');
      expect(result.isValid).toBe(true);
      expect(result.errors).toEqual({});
    });

    test('fails if description is empty or whitespace only', () => {
      const result1 = validateTransaction('', 100, 'Food', 'expense');
      const result2 = validateTransaction('   ', 100, 'Food', 'expense');
      
      expect(result1.isValid).toBe(false);
      expect(result1.errors.description).toBe('Description is required');
      expect(result2.isValid).toBe(false);
      expect(result2.errors.description).toBe('Description is required');
    });

    test('fails if description is too long', () => {
      const longDesc = 'a'.repeat(51);
      const result = validateTransaction(longDesc, 100, 'Food', 'expense');
      expect(result.isValid).toBe(false);
      expect(result.errors.description).toBe('Description must be 50 characters or less');
    });

    test('fails if amount is invalid or <= 0', () => {
      const result1 = validateTransaction('Coffee', 'abc', 'Food', 'expense');
      const result2 = validateTransaction('Coffee', -10, 'Food', 'expense');
      const result3 = validateTransaction('Coffee', 0, 'Food', 'expense');

      expect(result1.isValid).toBe(false);
      expect(result1.errors.amount).toBe('Amount must be a number');
      expect(result2.isValid).toBe(false);
      expect(result2.errors.amount).toBe('Amount must be greater than zero');
      expect(result3.isValid).toBe(false);
      expect(result3.errors.amount).toBe('Amount must be greater than zero');
    });

    test('fails for expense with empty category', () => {
      const result = validateTransaction('Coffee', 5, '', 'expense');
      expect(result.isValid).toBe(false);
      expect(result.errors.category).toBe('Category is required for expenses');
    });

    test('fails if type is invalid', () => {
      const result = validateTransaction('Coffee', 5, 'Food', 'other');
      expect(result.isValid).toBe(false);
      expect(result.errors.type).toBe('Type must be "income" or "expense"');
    });
  });

  describe('validateSplitInputs', () => {
    test('passes for valid inputs', () => {
      const result = validateSplitInputs(150, 4, 15, 8.5);
      expect(result.isValid).toBe(true);
      expect(result.errors).toEqual({});
    });

    test('fails if amount is <= 0 or invalid', () => {
      const result1 = validateSplitInputs(0, 4, 10, 5);
      const result2 = validateSplitInputs('abc', 4, 10, 5);

      expect(result1.isValid).toBe(false);
      expect(result1.errors.amount).toBe('Bill amount must be greater than zero');
      expect(result2.isValid).toBe(false);
      expect(result2.errors.amount).toBe('Bill amount must be a number');
    });

    test('fails if numPeople is less than 1 or not an integer', () => {
      const result1 = validateSplitInputs(100, 0, 10, 5);
      const result2 = validateSplitInputs(100, 2.5, 10, 5);
      const result3 = validateSplitInputs(100, 'abc', 10, 5);

      expect(result1.isValid).toBe(false);
      expect(result1.errors.numPeople).toBe('There must be at least 1 person');
      expect(result2.isValid).toBe(false);
      expect(result2.errors.numPeople).toBe('Number of people must be a whole number');
      expect(result3.isValid).toBe(false);
      expect(result3.errors.numPeople).toBe('Number of people must be a number');
    });

    test('fails if tip or tax percentages are negative', () => {
      const result = validateSplitInputs(100, 4, -5, -2);
      expect(result.isValid).toBe(false);
      expect(result.errors.tipPercentage).toBe('Tip percentage must be a non-negative number');
      expect(result.errors.taxPercentage).toBe('Tax percentage must be a non-negative number');
    });
  });
});
