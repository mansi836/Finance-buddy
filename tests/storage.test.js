import { describe, test, expect, beforeEach, vi } from 'vitest';
import { saveToStorage, loadFromStorage } from '../src/js/utils/storage.js';

// Mock LocalStorage for Node environment
class LocalStorageMock {
  constructor() {
    this.store = {};
  }
  clear() {
    this.store = {};
  }
  getItem(key) {
    return this.store[key] || null;
  }
  setItem(key, value) {
    this.store[key] = String(value);
  }
  removeItem(key) {
    delete this.store[key];
  }
}

// Assign to global
global.localStorage = new LocalStorageMock();

describe('Storage Utilities Tests', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  test('saveToStorage stores stringified data', () => {
    const data = { name: 'Test User', balance: 500 };
    const success = saveToStorage('user_profile', data);
    
    expect(success).toBe(true);
    expect(localStorage.getItem('user_profile')).toBe(JSON.stringify(data));
  });

  test('loadFromStorage retrieves and parses stored data', () => {
    const testData = [{ id: 1, amount: 20 }];
    localStorage.setItem('transactions', JSON.stringify(testData));

    const result = loadFromStorage('transactions', []);
    expect(result).toEqual(testData);
  });

  test('loadFromStorage returns fallback when key does not exist', () => {
    const fallback = ['default_val'];
    const result = loadFromStorage('non_existent', fallback);
    expect(result).toBe(fallback);
  });

  test('loadFromStorage returns fallback when JSON is malformed', () => {
    localStorage.setItem('broken_key', '{bad_json:');
    const result = loadFromStorage('broken_key', 'fallback_val');
    expect(result).toBe('fallback_val');
  });

  test('saveToStorage handles exceptions gracefully and returns false', () => {
    // Mock setItem to throw error
    const spy = vi.spyOn(localStorage, 'setItem').mockImplementation(() => {
      throw new Error('Quota exceeded');
    });

    const result = saveToStorage('any_key', { data: 1 });
    expect(result).toBe(false);
    
    spy.mockRestore();
  });
});
