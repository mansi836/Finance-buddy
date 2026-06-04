import { saveToStorage, loadFromStorage } from './utils/storage.js';

const STORAGE_KEY = 'finance_buddy_transactions';

// Initial sample data so the app looks populated and professional on first run
const DEFAULT_TRANSACTIONS = [
  { id: 't1', description: 'Freelance Design', amount: 1500, type: 'income', category: 'Freelance', date: '2026-06-01' },
  { id: 't2', description: 'Grocery Shopping', amount: 84.50, type: 'expense', category: 'Food', date: '2026-06-02' },
  { id: 't3', description: 'Monthly Gym Membership', amount: 45, type: 'expense', category: 'Health', date: '2026-06-03' },
  { id: 't4', description: 'Salary Deposit', amount: 3200, type: 'income', category: 'Salary', date: '2026-06-04' },
  { id: 't5', description: 'Restaurant Dinner', amount: 62.80, type: 'expense', category: 'Food', date: '2026-06-04' }
];

class State {
  constructor() {
    this.transactions = loadFromStorage(STORAGE_KEY, DEFAULT_TRANSACTIONS);
    this.filterType = 'all';
    this.filterCategory = 'all';
    this.searchQuery = '';
    this.listeners = [];
  }

  getFilteredTransactions() {
    return this.transactions.filter(t => {
      // Type filter
      if (this.filterType !== 'all' && t.type !== this.filterType) return false;
      
      // Category filter
      if (this.filterCategory !== 'all' && t.category !== this.filterCategory) return false;
      
      // Search filter
      if (this.searchQuery.trim()) {
        const query = this.searchQuery.toLowerCase();
        const descMatch = t.description.toLowerCase().includes(query);
        const catMatch = (t.category || '').toLowerCase().includes(query);
        return descMatch || catMatch;
      }

      return true;
    });
  }

  getAllCategories() {
    const categories = new Set();
    this.transactions.forEach(t => {
      if (t.category) {
        categories.add(t.category);
      }
    });
    return Array.from(categories);
  }

  addTransaction(description, amount, type, category) {
    const transaction = {
      id: 't_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9),
      description: description.trim(),
      amount: parseFloat(amount),
      type,
      category: type === 'expense' ? category.trim() : '',
      date: new Date().toISOString().split('T')[0]
    };

    this.transactions.unshift(transaction); // Prepend so new items show first
    this._saveAndNotify();
    return transaction;
  }

  deleteTransaction(id) {
    this.transactions = this.transactions.filter(t => t.id !== id);
    this._saveAndNotify();
  }

  setFilterType(type) {
    this.filterType = type;
    this._notify();
  }

  setFilterCategory(category) {
    this.filterCategory = category;
    this._notify();
  }

  setSearchQuery(query) {
    this.searchQuery = query;
    this._notify();
  }

  subscribe(callback) {
    this.listeners.push(callback);
    // Initial call
    callback(this);
    return () => {
      this.listeners = this.listeners.filter(l => l !== callback);
    };
  }

  _saveAndNotify() {
    saveToStorage(STORAGE_KEY, this.transactions);
    this._notify();
  }

  _notify() {
    this.listeners.forEach(callback => callback(this));
  }
}

export const appState = new State();
