import { boardState } from './state.js';
import { formatDuration, calculateActiveTime } from './utils/time.js';
import { validateTaskInputs } from './utils/validator.js';
import confetti from 'canvas-confetti';

// ----------------------------------------------------
// DOM Elements Selection
// ----------------------------------------------------

// Column containers
const containerTodo = document.getElementById('container-todo');
const containerInProgress = document.getElementById('container-in-progress');
const containerDone = document.getElementById('container-done');

// Counter badges
const countTodoEl = document.getElementById('count-todo');
const countInProgressEl = document.getElementById('count-in-progress');
const countDoneEl = document.getElementById('count-done');
const activeTimersIndicator = document.getElementById('active-timers-count');

// Toolbar actions
const searchInput = document.getElementById('board-search');
const filterPills = document.querySelectorAll('.priority-filters .filter-pill');
const addTaskTriggerBtn = document.getElementById('add-task-trigger-btn');

// Task creation modal
const taskModal = document.getElementById('task-modal');
const modalCloseBtn = document.getElementById('modal-close-btn');
const modalCancelBtn = document.getElementById('modal-cancel-btn');
const taskForm = document.getElementById('task-form');

// Form inputs
const inputTitle = document.getElementById('task-title');
const inputDesc = document.getElementById('task-desc');
const selectPriority = document.getElementById('task-priority');

// Form error outputs
const errTitle = document.getElementById('err-task-title');
const errDesc = document.getElementById('err-task-desc');
const errPriority = document.getElementById('err-task-priority');

// Drop zones list
const columnsList = document.querySelectorAll('.board-column');

// ----------------------------------------------------
// Global Timer Ticker Loop
// ----------------------------------------------------
let liveTickerInterval = null;

// ----------------------------------------------------
// UI Logic & Renderers
// ----------------------------------------------------

/**
 * Resets modal validation errors.
 */
function clearValidationErrors() {
  errTitle.textContent = '';
  errDesc.textContent = '';
  errPriority.textContent = '';

  inputTitle.classList.remove('input-error');
  inputDesc.classList.remove('input-error');
  selectPriority.classList.remove('input-error');
}

/**
 * Creates task card elements and binds Drag and Drop API events.
 */
function renderCard(task) {
  const card = document.createElement('div');
  card.className = `task-card ${task.status === 'in-progress' ? 'active-timer' : ''}`;
  card.setAttribute('draggable', 'true');
  card.setAttribute('data-id', task.id);

  // Live formatted time display helper
  let initialTimeText = '0s';
  if (task.status === 'in-progress') {
    const elapsed = calculateActiveTime(task.lastStarted, task.timeSpent);
    initialTimeText = formatDuration(elapsed);
  } else if (task.timeSpent > 0) {
    initialTimeText = formatDuration(task.timeSpent);
  }

  const priorityBadgeText = task.priority === 'high' ? '🔴 High' : task.priority === 'medium' ? '🟡 Medium' : '🟢 Low';

  card.innerHTML = `
    <div class="card-top">
      <h3>${escapeHTML(task.title)}</h3>
      <button class="delete-task-btn" aria-label="Delete task">
        <svg viewBox="0 0 24 24" width="14" height="14" stroke="currentColor" stroke-width="2" fill="none" stroke-linecap="round" stroke-linejoin="round">
          <polyline points="3 6 5 6 21 6"></polyline>
          <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
        </svg>
      </button>
    </div>
    <p class="card-desc">${escapeHTML(task.description || 'No description provided.')}</p>
    <div class="card-bottom">
      <span class="priority-badge ${task.priority}">${priorityBadgeText}</span>
      <div class="time-tracker-badge">
        <svg class="time-icon" viewBox="0 0 24 24" width="12" height="12" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
          <circle cx="12" cy="12" r="10"></circle>
          <polyline points="12 6 12 12 16 14"></polyline>
        </svg>
        <span class="card-duration" data-task-id="${task.id}" data-last-started="${task.lastStarted || ''}" data-accumulated="${task.timeSpent}">
          ${initialTimeText}
        </span>
      </div>
    </div>
  `;

  // ----------------------------------------------------
  // Drag Events (Draggable Card)
  // ----------------------------------------------------
  card.addEventListener('dragstart', (e) => {
    card.classList.add('dragging');
    e.dataTransfer.effectAllowed = 'move';
    e.dataTransfer.setData('text/plain', task.id);
  });

  card.addEventListener('dragend', () => {
    card.classList.remove('dragging');
  });

  // Hook Delete Button Click
  card.querySelector('.delete-task-btn').addEventListener('click', (e) => {
    e.stopPropagation();
    card.classList.add('card-exit');
    card.addEventListener('animationend', () => {
      boardState.deleteTask(task.id);
    });
  });

  return card;
}

/**
 * Empties columns, counts tasks, and appends card elements.
 */
function renderBoard(state) {
  // Clear lists
  containerTodo.innerHTML = '';
  containerInProgress.innerHTML = '';
  containerDone.innerHTML = '';

  const filteredTasks = state.getFilteredTasks();

  let countTodo = 0;
  let countInProgress = 0;
  let countDone = 0;

  filteredTasks.forEach(task => {
    const cardEl = renderCard(task);
    
    if (task.status === 'todo') {
      containerTodo.appendChild(cardEl);
      countTodo++;
    } else if (task.status === 'in-progress') {
      containerInProgress.appendChild(cardEl);
      countInProgress++;
    } else if (task.status === 'done') {
      containerDone.appendChild(cardEl);
      countDone++;
    }
  });

  // Update column counters
  countTodoEl.textContent = countTodo;
  countInProgressEl.textContent = countInProgress;
  countDoneEl.textContent = countDone;
  activeTimersIndicator.textContent = countInProgress;

  // Manage Live Clock Interval Tickers
  manageTimerInterval(countInProgress > 0);
}

/**
 * Controls the ticking interval loop checking active tasks in the DOM.
 */
function manageTimerInterval(hasActiveTimers) {
  if (hasActiveTimers) {
    if (!liveTickerInterval) {
      liveTickerInterval = setInterval(tickActiveTimers, 1000);
    }
  } else {
    if (liveTickerInterval) {
      clearInterval(liveTickerInterval);
      liveTickerInterval = null;
    }
  }
}

/**
 * Loops through visible duration text markers in In-Progress to update clocks.
 */
function tickActiveTimers() {
  const durationFields = document.querySelectorAll('.card-duration');
  
  durationFields.forEach(field => {
    const lastStartedRaw = field.getAttribute('data-last-started');
    
    if (lastStartedRaw) {
      const lastStarted = parseInt(lastStartedRaw, 10);
      const accumulated = parseFloat(field.getAttribute('data-accumulated') || '0');
      
      const elapsed = calculateActiveTime(lastStarted, accumulated);
      field.textContent = formatDuration(elapsed);
    }
  });
}

// Helper to escape HTML characters
function escapeHTML(str) {
  return str.replace(/[&<>'"]/g, 
    tag => ({
      '&': '&amp;',
      '<': '&lt;',
      '>': '&gt;',
      "'": '&#39;',
      '"': '&quot;'
    }[tag] || tag)
  );
}

// ----------------------------------------------------
// Drag and Drop (Drop Targets)
// ----------------------------------------------------
columnsList.forEach(col => {
  const dropZone = col.querySelector('.drop-zone');
  const targetStatus = col.getAttribute('data-status');

  dropZone.addEventListener('dragover', (e) => {
    e.preventDefault(); // Required to allow drops!
    e.dataTransfer.dropEffect = 'move';
  });

  dropZone.addEventListener('dragenter', () => {
    dropZone.classList.add('drag-over');
  });

  dropZone.addEventListener('dragleave', () => {
    dropZone.classList.remove('drag-over');
  });

  dropZone.addEventListener('drop', (e) => {
    e.preventDefault();
    dropZone.classList.remove('drag-over');
    
    const taskId = e.dataTransfer.getData('text/plain');
    
    if (taskId) {
      // Celebrate if moving a task to 'Done' column!
      if (targetStatus === 'done') {
        triggerDoneCelebration();
      }
      boardState.moveTask(taskId, targetStatus);
    }
  });
});

function triggerDoneCelebration() {
  confetti({
    particleCount: 40,
    angle: 60,
    spread: 55,
    origin: { x: 0 },
    colors: ['#10b981', '#6366f1']
  });
  confetti({
    particleCount: 40,
    angle: 120,
    spread: 55,
    origin: { x: 1 },
    colors: ['#10b981', '#6366f1']
  });
}

// ----------------------------------------------------
// Modal Dialog Event Hooks
// ----------------------------------------------------
function openModal() {
  clearValidationErrors();
  taskForm.reset();
  taskModal.classList.remove('hidden');
}

function closeModal() {
  taskModal.classList.add('hidden');
}

addTaskTriggerBtn.addEventListener('click', openModal);
modalCloseBtn.addEventListener('click', closeModal);
modalCancelBtn.addEventListener('click', closeModal);

// Close on background overlay click
taskModal.addEventListener('click', (e) => {
  if (e.target === taskModal) closeModal();
});

// Submit Add Task Form
taskForm.addEventListener('submit', (e) => {
  e.preventDefault();
  clearValidationErrors();

  const title = inputTitle.value;
  const desc = inputDesc.value;
  const priority = selectPriority.value;

  const { isValid, errors } = validateTaskInputs(title, desc, priority);

  if (!isValid) {
    if (errors.title) {
      errTitle.textContent = errors.title;
      inputTitle.classList.add('input-error');
    }
    if (errors.description) {
      errDesc.textContent = errors.description;
      inputDesc.classList.add('input-error');
    }
    if (errors.priority) {
      errPriority.textContent = errors.priority;
      selectPriority.classList.add('input-error');
    }
    return;
  }

  // Create task, reload board, close modal
  boardState.addTask(title, desc, priority);
  closeModal();
});

// ----------------------------------------------------
// Toolbar Filters Handlers
// ----------------------------------------------------

// Realtime search query filters
searchInput.addEventListener('input', (e) => {
  boardState.setSearchQuery(e.target.value);
});

// Priority filter selector buttons
filterPills.forEach(pill => {
  pill.addEventListener('click', () => {
    // Toggle active markers
    filterPills.forEach(p => p.classList.remove('active'));
    pill.classList.add('active');

    // Update state filter value
    boardState.setPriorityFilter(pill.getAttribute('data-priority'));
  });
});

// ----------------------------------------------------
// State Updates Subscriber
// ----------------------------------------------------
boardState.subscribe((state) => {
  renderBoard(state);
});
