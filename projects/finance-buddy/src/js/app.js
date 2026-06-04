import { appState } from './state.js';
import { calculateTotals, calculateCategoryTotals, calculateSplitBill } from './utils/math.js';
import { validateTransaction, validateSplitInputs } from './utils/validation.js';
import confetti from 'canvas-confetti';

// ----------------------------------------------------
// DOM Elements Selection
// ----------------------------------------------------

// Balance overview elements
const balanceEl = document.getElementById('total-balance');
const incomeEl = document.getElementById('total-income');
const expenseEl = document.getElementById('total-expense');

// Transaction Form elements
const transactionForm = document.getElementById('transaction-form');
const txDescriptionInput = document.getElementById('tx-description');
const txAmountInput = document.getElementById('tx-amount');
const txCategorySelect = document.getElementById('tx-category');
const categoryGroupEl = document.getElementById('category-group');
const radioExpense = document.getElementById('type-expense');
const radioIncome = document.getElementById('type-income');

// Error message elements
const errDescription = document.getElementById('err-description');
const errAmount = document.getElementById('err-amount');
const errCategory = document.getElementById('err-category');

// Ledger list and actions
const ledgerList = document.getElementById('ledger-list');
const emptyStateEl = document.getElementById('empty-state');
const searchInput = document.getElementById('search-input');
const filterPills = document.querySelectorAll('.filter-pills .pill');

// Chart elements
const chartContainer = document.getElementById('chart-container');
const emptyChartState = document.getElementById('no-expenses-message');

// Split Bill Elements
const splitForm = document.getElementById('split-form');
const splitAmountInput = document.getElementById('split-amount');
const splitPeopleInput = document.getElementById('split-people');
const splitTipInput = document.getElementById('split-tip');
const splitTaxInput = document.getElementById('split-tax');

// Split Bill output fields
const splitOutTip = document.getElementById('split-out-tip');
const splitOutTax = document.getElementById('split-out-tax');
const splitOutTotal = document.getElementById('split-out-total');
const splitOutShare = document.getElementById('split-out-share');

// Error outputs for split bill
const errSplitAmount = document.getElementById('err-split-amount');
const errSplitPeople = document.getElementById('err-split-people');
const errSplitTip = document.getElementById('err-split-tip');
const errSplitTax = document.getElementById('err-split-tax');

// Category icons map
const categoryIcons = {
  Food: '🍔',
  Rent: '🏠',
  Transport: '🚗',
  Entertainment: '🎬',
  Shopping: '🛍️',
  Health: '⚕️',
  Utilities: '💡',
  Other: '❓',
  Income: '💰'
};

// Category colors map for rendering distribution bars
const categoryColors = {
  Food: '#ef4444',        // Red
  Rent: '#3b82f6',        // Blue
  Transport: '#eab308',   // Yellow
  Entertainment: '#a855f7', // Purple
  Shopping: '#ec4899',    // Pink
  Health: '#10b981',      // Emerald
  Utilities: '#f97316',   // Orange
  Other: '#6b7280'        // Grey
};

// ----------------------------------------------------
// UI Logic & Render Functions
// ----------------------------------------------------

/**
 * Resets form validation errors.
 */
function clearValidationErrors() {
  const errorElements = [
    errDescription, errAmount, errCategory,
    errSplitAmount, errSplitPeople, errSplitTip, errSplitTax
  ];
  errorElements.forEach(el => {
    if (el) el.textContent = '';
  });

  const inputs = document.querySelectorAll('input, select');
  inputs.forEach(input => {
    input.classList.remove('input-error');
  });
}

/**
 * Visualizes calculated totals.
 */
function renderTotals(state) {
  const { income, expense, balance } = calculateTotals(state.transactions);
  
  // Animate balance counting up/down slightly or just update text
  balanceEl.textContent = balance.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  incomeEl.textContent = `$${income.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
  expenseEl.textContent = `$${expense.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

  // Toggle green/red indicators on main balance if negative
  if (balance < 0) {
    balanceEl.style.color = 'var(--accent-rose)';
  } else {
    balanceEl.style.color = 'var(--color-text-primary)';
  }
}

/**
 * Populates and animates the transaction log.
 */
function renderList(state) {
  const filtered = state.getFilteredTransactions();
  ledgerList.innerHTML = '';

  if (filtered.length === 0) {
    emptyStateEl.classList.remove('hidden');
    return;
  }
  emptyStateEl.classList.add('hidden');

  filtered.forEach(t => {
    const li = document.createElement('li');
    li.className = `ledger-item ${t.type}`;
    li.setAttribute('data-id', t.id);

    const isExpense = t.type === 'expense';
    const icon = isExpense ? (categoryIcons[t.category] || '❓') : '💰';
    const sign = isExpense ? '-' : '+';
    const formattedAmount = `${sign}$${t.amount.toFixed(2)}`;

    li.innerHTML = `
      <div class="ledger-item-left">
        <div class="ledger-item-icon">${icon}</div>
        <div class="ledger-item-details">
          <span class="ledger-item-desc">${escapeHTML(t.description)}</span>
          <div class="ledger-item-meta">
            <span class="ledger-item-date">${t.date}</span>
            ${isExpense ? `<span class="ledger-item-cat">${t.category}</span>` : ''}
          </div>
        </div>
      </div>
      <div class="ledger-item-right">
        <span class="ledger-item-amount">${formattedAmount}</span>
        <button class="delete-btn" aria-label="Delete transaction">
          <svg viewBox="0 0 24 24" width="16" height="16" stroke="currentColor" stroke-width="2" fill="none" stroke-linecap="round" stroke-linejoin="round">
            <polyline points="3 6 5 6 21 6"></polyline>
            <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
            <line x1="10" y1="11" x2="10" y2="17"></line>
            <line x1="14" y1="11" x2="14" y2="17"></line>
          </svg>
        </button>
      </div>
    `;

    // Hook delete button handler
    const delBtn = li.querySelector('.delete-btn');
    delBtn.addEventListener('click', () => {
      // Trigger delete exit animation
      li.classList.add('item-exit');
      // Wait for animation to finish
      li.addEventListener('animationend', () => {
        appState.deleteTransaction(t.id);
      });
    });

    ledgerList.appendChild(li);
  });
}

/**
 * Draws the CSS Progress Bar chart representing category distribution.
 */
function renderChart(state) {
  const expenses = state.transactions.filter(t => t.type === 'expense');
  
  if (expenses.length === 0) {
    chartContainer.innerHTML = '';
    emptyChartState.classList.remove('hidden');
    return;
  }
  emptyChartState.classList.add('hidden');

  const catTotals = calculateCategoryTotals(state.transactions);
  const totalExpenseVal = Object.values(catTotals).reduce((sum, val) => sum + val, 0);

  // Clear container
  chartContainer.innerHTML = '';

  // Sort categories by expenditure value
  const sortedCategories = Object.entries(catTotals).sort((a, b) => b[1] - a[1]);

  sortedCategories.forEach(([category, total]) => {
    const percentage = totalExpenseVal > 0 ? (total / totalExpenseVal) * 100 : 0;
    const color = categoryColors[category] || '#6b7280';
    const icon = categoryIcons[category] || '❓';

    const barWrapper = document.createElement('div');
    barWrapper.className = 'category-bar-wrapper';
    barWrapper.innerHTML = `
      <div class="category-bar-info">
        <span class="category-bar-name">${icon} ${category}</span>
        <div>
          <span>$${total.toFixed(2)}</span>
          <span class="category-bar-percentage">(${percentage.toFixed(1)}%)</span>
        </div>
      </div>
      <div class="category-bar-track">
        <div class="category-bar-fill" style="background-color: ${color};"></div>
      </div>
    `;

    chartContainer.appendChild(barWrapper);
    
    // Trigger animation in next microtask
    setTimeout(() => {
      const fillEl = barWrapper.querySelector('.category-bar-fill');
      if (fillEl) fillEl.style.width = `${percentage}%`;
    }, 50);
  });
}

/**
 * Helper to escape inputs and prevent XSS injections.
 */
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
// Event Handlers
// ----------------------------------------------------

// Form transaction type toggler
function handleTypeToggle() {
  if (radioIncome.checked) {
    categoryGroupEl.style.display = 'none';
    txCategorySelect.required = false;
  } else {
    categoryGroupEl.style.display = 'block';
    txCategorySelect.required = true;
  }
  clearValidationErrors();
}

radioIncome.addEventListener('change', handleTypeToggle);
radioExpense.addEventListener('change', handleTypeToggle);

// Submit Transaction Logger
transactionForm.addEventListener('submit', (e) => {
  e.preventDefault();
  clearValidationErrors();

  const description = txDescriptionInput.value;
  const amount = txAmountInput.value;
  const type = radioExpense.checked ? 'expense' : 'income';
  const category = txCategorySelect.value;

  // Run validators
  const { isValid, errors } = validateTransaction(description, amount, category, type);

  if (!isValid) {
    if (errors.description) {
      errDescription.textContent = errors.description;
      txDescriptionInput.classList.add('input-error');
    }
    if (errors.amount) {
      errAmount.textContent = errors.amount;
      txAmountInput.classList.add('input-error');
    }
    if (errors.category) {
      errCategory.textContent = errors.category;
      txCategorySelect.classList.add('input-error');
    }
    return;
  }

  // Add data & reset form
  appState.addTransaction(description, amount, type, category);
  transactionForm.reset();
  
  // Maintain radio state toggle layout
  handleTypeToggle();
});

// Search functionality
searchInput.addEventListener('input', (e) => {
  appState.setSearchQuery(e.target.value);
});

// Type filter pills
filterPills.forEach(pill => {
  pill.addEventListener('click', () => {
    // Toggle active classes
    filterPills.forEach(p => p.classList.remove('active'));
    pill.classList.add('active');

    // Update state filter
    appState.setFilterType(pill.dataset.filter);
  });
});

// Split Bill Calculator Form Submit
splitForm.addEventListener('submit', (e) => {
  e.preventDefault();
  clearValidationErrors();

  const amount = splitAmountInput.value;
  const people = splitPeopleInput.value;
  const tip = splitTipInput.value;
  const tax = splitTaxInput.value;

  const { isValid, errors } = validateSplitInputs(amount, people, tip, tax);

  if (!isValid) {
    if (errors.amount) {
      errSplitAmount.textContent = errors.amount;
      splitAmountInput.classList.add('input-error');
    }
    if (errors.numPeople) {
      errSplitPeople.textContent = errors.numPeople;
      splitPeopleInput.classList.add('input-error');
    }
    if (errors.tipPercentage) {
      errSplitTip.textContent = errors.tipPercentage;
      splitTipInput.classList.add('input-error');
    }
    if (errors.taxPercentage) {
      errSplitTax.textContent = errors.taxPercentage;
      splitTaxInput.classList.add('input-error');
    }
    return;
  }

  // Calculate values
  const { totalAmount, tipAmount, taxAmount, perPersonShare } = calculateSplitBill(
    amount,
    people,
    tip,
    tax
  );

  // Update outputs
  splitOutTip.textContent = `$${tipAmount.toFixed(2)}`;
  splitOutTax.textContent = `$${taxAmount.toFixed(2)}`;
  splitOutTotal.textContent = `$${totalAmount.toFixed(2)}`;
  
  // Custom counters animation for the final share price
  animateShareCount(perPersonShare);

  // Celebrate with Confetti!
  triggerCelebration();
});

/**
 * Triggers a premium canvas-confetti celebration.
 */
function triggerCelebration() {
  const duration = 1.5 * 1000;
  const end = Date.now() + duration;

  (function frame() {
    confetti({
      particleCount: 3,
      angle: 60,
      spread: 55,
      origin: { x: 0, y: 0.8 },
      colors: ['#8b5cf6', '#d97706', '#10b981']
    });
    confetti({
      particleCount: 3,
      angle: 120,
      spread: 55,
      origin: { x: 1, y: 0.8 },
      colors: ['#8b5cf6', '#d97706', '#10b981']
    });

    if (Date.now() < end) {
      requestAnimationFrame(frame);
    }
  }());
}

/**
 * Smooth transition animation for split share amount text count up.
 */
function animateShareCount(targetVal) {
  const duration = 800; // ms
  const startTime = performance.now();
  const startVal = 0;

  function updateCount(currentTime) {
    const elapsed = currentTime - startTime;
    const progress = Math.min(elapsed / duration, 1);
    
    // Ease out expo
    const easeProgress = progress === 1 ? 1 : 1 - Math.pow(2, -10 * progress);
    const currentVal = startVal + (targetVal - startVal) * easeProgress;
    
    splitOutShare.textContent = currentVal.toFixed(2);

    if (progress < 1) {
      requestAnimationFrame(updateCount);
    }
  }

  requestAnimationFrame(updateCount);
}

// ----------------------------------------------------
// Initialization
// ----------------------------------------------------

// Subscribe to state updates
appState.subscribe((state) => {
  renderTotals(state);
  renderList(state);
  renderChart(state);
});

// Setup default layout
handleTypeToggle();
