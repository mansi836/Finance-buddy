import { loadTasks, saveTasks } from './utils/storage.js';

const STORAGE_KEY = 'task_flow_board_tasks';

// Initial preloaded tasks so the board is active and looks professional on first load!
const DEFAULT_TASKS = [
  {
    id: 'task_1',
    title: '🎨 Design Brand Color System',
    description: 'Establish violet, emerald, and amber accent values for the UI panels.',
    status: 'done',
    priority: 'high',
    timeSpent: 125, // 2m 5s
    lastStarted: null
  },
  {
    id: 'task_2',
    title: '📝 Draft Agile Board Documentation',
    description: 'Document standard Kanban columns, priorities rules, and clock trackers.',
    status: 'in-progress',
    priority: 'medium',
    timeSpent: 42, // started 42s ago
    lastStarted: Date.now() - 42000 // Mock: task started 42 seconds ago
  },
  {
    id: 'task_3',
    title: '⚙️ Configure CI Deployment Pipelines',
    description: 'Establish automated actions workflows and build bundles checkers.',
    status: 'todo',
    priority: 'low',
    timeSpent: 0,
    lastStarted: null
  }
];

class BoardState {
  constructor() {
    this.tasks = loadTasks(STORAGE_KEY, DEFAULT_TASKS);
    this.searchQuery = '';
    this.priorityFilter = 'all';
    this.listeners = [];
  }

  getFilteredTasks() {
    return this.tasks.filter(t => {
      // Priority filter
      if (this.priorityFilter !== 'all' && t.priority !== this.priorityFilter) return false;
      
      // Search filter
      if (this.searchQuery.trim()) {
        const query = this.searchQuery.toLowerCase();
        return t.title.toLowerCase().includes(query);
      }

      return true;
    });
  }

  addTask(title, description, priority) {
    const task = {
      id: 'task_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9),
      title: title.trim(),
      description: description.trim(),
      status: 'todo',
      priority,
      timeSpent: 0,
      lastStarted: null
    };

    this.tasks.push(task);
    this._saveAndNotify();
    return task;
  }

  deleteTask(id) {
    this.tasks = this.tasks.filter(t => t.id !== id);
    this._saveAndNotify();
  }

  /**
   * Transitions a task from one status column to another, handling timers.
   */
  moveTask(id, targetStatus) {
    const taskIndex = this.tasks.findIndex(t => t.id === id);
    if (taskIndex === -1) return;

    const task = this.tasks[taskIndex];
    if (task.status === targetStatus) return;

    const sourceStatus = task.status;

    // Moving OUT OF in-progress -> Stop time spent calculations
    if (sourceStatus === 'in-progress') {
      const now = Date.now();
      const elapsed = (now - (task.lastStarted || now)) / 1000;
      task.timeSpent = Math.max(0, Math.round(task.timeSpent + elapsed));
      task.lastStarted = null;
    }

    // Moving INTO in-progress -> Start time spent calculations
    if (targetStatus === 'in-progress') {
      task.lastStarted = Date.now();
    }

    task.status = targetStatus;
    this._saveAndNotify();
  }

  setSearchQuery(query) {
    this.searchQuery = query;
    this._notify();
  }

  setPriorityFilter(priority) {
    this.priorityFilter = priority;
    this._notify();
  }

  subscribe(callback) {
    this.listeners.push(callback);
    callback(this);
    return () => {
      this.listeners = this.listeners.filter(l => l !== callback);
    };
  }

  _saveAndNotify() {
    saveTasks(STORAGE_KEY, this.tasks);
    this._notify();
  }

  _notify() {
    this.listeners.forEach(cb => cb(this));
  }
}

export const boardState = new BoardState();
