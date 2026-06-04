import { describe, test, expect, beforeEach } from 'vitest';
import { saveTasks, loadTasks } from '../src/js/utils/storage.js';

// Mock LocalStorage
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

global.localStorage = new LocalStorageMock();

describe('Storage Utilities Tests', () => {
  const STORAGE_KEY = 'test_tasks_list';

  beforeEach(() => {
    localStorage.clear();
  });

  test('loadTasks returns empty list or fallback if empty', () => {
    expect(loadTasks(STORAGE_KEY)).toEqual([]);
    expect(loadTasks(STORAGE_KEY, [{ id: 1 }])).toEqual([{ id: 1 }]);
  });

  test('saveTasks stores lists into localStorage', () => {
    const list = [
      { id: 't1', title: 'Task 1', status: 'todo' },
      { id: 't2', title: 'Task 2', status: 'in-progress' }
    ];
    const success = saveTasks(STORAGE_KEY, list);
    expect(success).toBe(true);

    const loaded = loadTasks(STORAGE_KEY);
    expect(loaded).toEqual(list);
  });
});
