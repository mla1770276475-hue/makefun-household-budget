// HearthLedger router and state. Hash routes, so the whole site is static files:
//   #/               dashboard
//   #/transactions   entries, with the add-entry tool and filters (?cat=, ?q=)
//   #/budgets        category budgets, editable
//   #/goals          savings goals and the goal calculator (?target=&saved=&monthly=)
//   #/bills          bill calendar, mark-paid toggles
//   #/reports        charts and the 50/30/20 check
// A ?demo=add link on the transactions page pre-adds one entry, which is how the screenshots show the tool working.

import { TRANSACTIONS, GOALS, BILLS, CATEGORIES } from './data.js';
import { dashboardView, transactionsView, budgetsView, goalsView, billsView, reportsView, notFoundView } from './views.js';

const state = {
  transactions: TRANSACTIONS.map((t) => ({ ...t })),
  goals: GOALS.map((g) => ({ ...g })),
  bills: BILLS.map((b) => ({ ...b })),
  budgets: Object.fromEntries(CATEGORIES.map((c) => [c.id, c.budget])),
  lastAdded: '',
  nextId: Math.max(...TRANSACTIONS.map((t) => t.id)) + 1,
};

const app = document.getElementById('app');

function parseHash() {
  const raw = location.hash.replace(/^#/, '') || '/';
  const [path, qs] = raw.split('?');
  return { path: path === '' ? '/' : path, query: new URLSearchParams(qs || '') };
}

function addTransaction(entry) {
  state.transactions.push({ id: state.nextId++, ...entry });
  state.lastAdded = `${entry.label} ${entry.kind === 'in' ? '+' : '-'}$${entry.amount.toFixed(2)}`;
}

function render() {
  window.__shotReady = false;
  const { path, query } = parseHash();
  document.querySelectorAll('nav a').forEach((a) => {
    a.classList.toggle('current', a.getAttribute('href') === '#' + (path === '/' ? '/' : path));
  });
  if (path === '/' || path === '/dashboard') {
    document.title = 'HearthLedger — November dashboard';
    app.innerHTML = dashboardView(state);
  } else if (path === '/transactions') {
    if (query.get('demo') === 'add' && !state.demoDone) {
      state.demoDone = true;
      addTransaction({ date: '2026-11-28', kind: 'out', category: 'groceries', label: 'Weekly shop, Market Lane', amount: 149.6 });
    }
    document.title = 'HearthLedger — Money in and out';
    app.innerHTML = transactionsView(state, query);
    wireTransactions();
  } else if (path === '/budgets') {
    document.title = 'HearthLedger — Category budgets';
    app.innerHTML = budgetsView(state);
    wireBudgets();
  } else if (path === '/goals') {
    document.title = 'HearthLedger — Savings goals';
    app.innerHTML = goalsView(state, query);
    wireGoals();
  } else if (path === '/bills') {
    document.title = 'HearthLedger — Bill calendar';
    app.innerHTML = billsView(state);
    wireBills();
  } else if (path === '/reports') {
    document.title = 'HearthLedger — Monthly report';
    app.innerHTML = reportsView(state);
  } else {
    document.title = 'HearthLedger — Not found';
    app.innerHTML = notFoundView();
  }
  window.scrollTo(0, 0);
  window.__shotReady = true;
}

function wireTransactions() {
  const form = document.getElementById('add-form');
  if (form) {
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const f = new FormData(form);
      const amount = Number(f.get('amount'));
      const label = String(f.get('label') || '').trim();
      if (!label || !(amount > 0)) return;
      addTransaction({
        date: String(f.get('date') || '2026-11-28'),
        kind: String(f.get('kind')) === 'in' ? 'in' : 'out',
        category: String(f.get('kind')) === 'in' ? 'income' : String(f.get('category')),
        label,
        amount,
      });
      render();
    });
  }
  const filter = document.getElementById('filter-form');
  if (filter) {
    filter.addEventListener('submit', (e) => {
      e.preventDefault();
      const f = new FormData(filter);
      const params = new URLSearchParams();
      if (f.get('cat') !== 'all') params.set('cat', String(f.get('cat')));
      if (String(f.get('q') || '').trim()) params.set('q', String(f.get('q')).trim());
      const qs = params.toString();
      location.hash = '#/transactions' + (qs ? '?' + qs : '');
    });
  }
}

function wireBudgets() {
  document.querySelectorAll('[data-budget]').forEach((input) => {
    input.addEventListener('change', () => {
      const v = Number(input.value);
      if (v >= 0) state.budgets[input.dataset.budget] = v;
      render();
    });
  });
}

function wireGoals() {
  document.querySelectorAll('[data-goal-saved]').forEach((input) => {
    input.addEventListener('change', () => {
      const g = state.goals.find((x) => x.id === input.dataset.goalSaved);
      if (g && Number(input.value) >= 0) g.saved = Number(input.value);
      render();
    });
  });
  document.querySelectorAll('[data-goal-monthly]').forEach((input) => {
    input.addEventListener('change', () => {
      const g = state.goals.find((x) => x.id === input.dataset.goalMonthly);
      if (g && Number(input.value) >= 0) g.monthly = Number(input.value);
      render();
    });
  });
  const calc = document.getElementById('goal-calc');
  if (calc) {
    calc.addEventListener('submit', (e) => {
      e.preventDefault();
      const f = new FormData(calc);
      const params = new URLSearchParams({ target: String(f.get('target')), saved: String(f.get('saved')), monthly: String(f.get('monthly')) });
      location.hash = '#/goals?' + params.toString();
    });
  }
}

function wireBills() {
  document.querySelectorAll('[data-pay]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const b = state.bills.find((x) => x.id === btn.dataset.pay);
      if (b) b.paid = !b.paid;
      render();
    });
  });
}

window.addEventListener('hashchange', render);
render();
