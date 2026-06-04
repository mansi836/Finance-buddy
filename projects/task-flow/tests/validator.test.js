import { describe, test, expect } from 'vitest';
import { validateTaskInputs } from '../src/js/utils/validator.js';

describe('Validation Utilities Tests', () => {

  test('passes for valid task inputs', () => {
    const result = validateTaskInputs('Write reports', 'Monthly analysis reports details', 'medium');
    expect(result.isValid).toBe(true);
    expect(result.errors).toEqual({});
  });

  test('fails if title is empty or whitespace', () => {
    const result1 = validateTaskInputs('', 'description', 'low');
    const result2 = validateTaskInputs('   ', 'description', 'low');
    
    expect(result1.isValid).toBe(false);
    expect(result1.errors.title).toBe('Task title is required');
    expect(result2.isValid).toBe(false);
    expect(result2.errors.title).toBe('Task title is required');
  });

  test('fails if title is too long', () => {
    const result = validateTaskInputs('a'.repeat(41), 'description', 'low');
    expect(result.isValid).toBe(false);
    expect(result.errors.title).toBe('Task title must be 40 characters or less');
  });

  test('fails if description is too long', () => {
    const result = validateTaskInputs('Valid Title', 'd'.repeat(151), 'high');
    expect(result.isValid).toBe(false);
    expect(result.errors.description).toBe('Description must be 150 characters or less');
  });

  test('fails if priority tag is invalid', () => {
    const result = validateTaskInputs('Clean desk', 'desc', 'extreme');
    expect(result.isValid).toBe(false);
    expect(result.errors.priority).toBe('Priority must be "low", "medium", or "high"');
  });
});
