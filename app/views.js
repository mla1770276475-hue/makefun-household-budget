// Every page of HearthLedger, built from the household data. Each view is a function of the live state,
// so adding a transaction or changing a budget re-renders every figure that depends on it.

import { CATEGORIES, GOALS, BILLS, TREND, HOUSEHOLD, money, totals, spentByCategory } from './data.js';
import { donutChart, trendChart } from './charts.js';

export function escapeHtml(s) {
  return String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
}

export function categoryLabel(id) {
  const c = CATEGORIES.find((x) => x.id === id);
  return c ? c.label : 'Income';
}

function budgetBar(spent, budget) {
  const pct = budget > 0 ? Math.min(100, Math.round((spent / budget) * 100)) : 0;
  const over = spent > budget;
  return `<div class="bar" role="img" aria-label="${pct}% of budget used"><span class="${over ? 'over' : ''}" style="width:${pct}%"></span></div>`;
}

function monthTrend(state) {
  const t = totals(state.transactions);
  return [...TREND, { month: 'Nov', income: Math.round(t.income), spending: Math.round(t.spending) }];
}

function donutSlices(state) {
  const spent = spentByCategory(state.transactions);
  return CATEGORIES.filter((c) => (spent[c.id] || 0) > 0).map((c) => ({ label: c.label, color: c.color, value: spent[c.id] }));
}

function nextBills(state) {
  return state.bills.filter((b) => !b.paid).sort((a, b) => a.dueDay - b.dueDay);
}

export function dashboardView(state) {
  const t = totals(state.transactions);
  const spent = spentByCategory(state.transactions);
  const budgetTotal = CATEGORIES.reduce((a, c) => a + (state.budgets[c.id] ?? c.budget), 0);
  const savedPct = t.income > 0 ? Math.round((t.left / t.income) * 100) : 0;
  const upcoming = nextBills(state);
  const topCats = CATEGORIES.map((c) => ({ c, spent: spent[c.id] || 0, budget: state.budgets[c.id] ?? c.budget }))
    .sort((a, b) => b.spent - a.spent).slice(0, 4);
  const recent = [...state.transactions].sort((a, b) => b.date.localeCompare(a.date) || b.id - a.id).slice(0, 5);
  return `
  <h1>${escapeHtml(HOUSEHOLD.monthLabel)} at a glance</h1>
  <p class="lede">${escapeHtml(HOUSEHOLD.name)} &middot; ${escapeHtml(HOUSEHOLD.members)}. Two salaries, one rent, and a fridge that hums.</p>
  <section class="cards">
    <article class="card accent"><h2>Money in</h2><p class="figure">${money(t.income)}</p><p class="muted">2 salaries + selling the old pram</p></article>
    <article class="card"><h2>Money out</h2><p class="figure">${money(t.spending)}</p><p class="muted">of ${money(budgetTotal)} planned</p></article>
    <article class="card"><h2>Left over</h2><p class="figure">${money(t.left)}</p><p class="muted">${savedPct}% of income still unspent</p></article>
    <article class="card"><h2>Still to pay</h2><p class="figure">${money(upcoming.reduce((a, b) => a + b.amount, 0))}</p><p class="muted">${upcoming.length} bills due before month end</p></article>
  </section>
  <section class="grid2">
    <article class="panel"><h2>Where it went</h2><div class="donut-wrap">${donutChart(donutSlices(state))}<ul class="donut-legend">${donutSlices(state).map((s) => `<li><span class="swatch" style="background:${s.color}"></span>${escapeHtml(s.label)} <strong>${money(s.value)}</strong></li>`).join('')}</ul></div></article>
    <article class="panel"><h2>Biggest budgets</h2>${topCats.map(({ c, spent: s, budget }) => `<div class="budget-row"><span>${escapeHtml(c.label)}</span><strong>${money(s)} / ${money(budget)}</strong>${budgetBar(s, budget)}</div>`).join('')}<p><a href="#/budgets">See all budgets &rarr;</a></p></article>
  </section>
  <section class="panel"><h2>Latest entries</h2><ul class="tx-list">${recent.map((x) => txRow(x)).join('')}</ul><p><a href="#/transactions">All ${state.transactions.length} entries &rarr;</a> &middot; <a href="#/bills">Bill calendar &rarr;</a> &middot; <a href="#/reports">Monthly report &rarr;</a></p></section>`;
}

function txRow(t) {
  const sign = t.kind === 'in' ? '+' : '-';
  return `<li><span class="tx-date">${t.date.slice(5)}</span><span class="tx-label">${escapeHtml(t.label)}<small>${escapeHtml(categoryLabel(t.category))}</small></span><strong class="${t.kind}">${sign}${money(t.amount)}</strong></li>`;
}

export function transactionsView(state, query) {
  const filter = query.get('cat') || 'all';
  const search = (query.get('q') || '').toLowerCase();
  const rows = [...state.transactions]
    .filter((t) => filter === 'all' || t.category === filter)
    .filter((t) => !search || t.label.toLowerCase().includes(search))
    .sort((a, b) => b.date.localeCompare(a.date) || b.id - a.id);
  const t = totals(state.transactions);
  const catOptions = ['<option value="all">All categories</option>']
    .concat(CATEGORIES.map((c) => `<option value="${c.id}"${filter === c.id ? ' selected' : ''}>${escapeHtml(c.label)}</option>`))
    .concat(`<option value="income"${filter === 'income' ? ' selected' : ''}>Income</option>`);
  const addCats = CATEGORIES.map((c) => `<option value="${c.id}">${escapeHtml(c.label)}</option>`).join('');
  return `
  <h1>Money in and out</h1>
  <p class="lede">Every entry for ${escapeHtml(HOUSEHOLD.monthLabel)}. In ${money(t.income)} &middot; out ${money(t.spending)} &middot; left ${money(t.left)}.</p>
  <section class="panel tool"><h2>Add an entry</h2>
    <form id="add-form" class="add-form">
      <label>What for? <input name="label" required placeholder="e.g. Weekly shop" value="${escapeHtml(query.get('label') || '')}"></label>
      <label>Amount $ <input name="amount" required type="number" min="0.01" step="0.01" placeholder="42.50" value="${escapeHtml(query.get('amount') || '')}"></label>
      <label>Category <select name="category">${addCats}</select></label>
      <label>Type <select name="kind"><option value="out">Money out</option><option value="in">Money in</option></select></label>
      <label>Date <input name="date" type="date" value="${HOUSEHOLD.today}"></label>
      <button type="submit">Add entry</button>
    </form>
    <p class="muted" id="add-note">${state.lastAdded ? `Added: ${escapeHtml(state.lastAdded)}. Totals, budgets and charts updated.` : 'Adding an entry updates the totals, budget bars and charts straight away.'}</p>
  </section>
  <section class="panel"><h2>Entries (${rows.length})</h2>
    <form id="filter-form" class="filter-form">
      <label>Category <select name="cat">${catOptions.join('')}</select></label>
      <label>Search <input name="q" value="${escapeHtml(query.get('q') || '')}" placeholder="shop, salary, boots..."></label>
      <button type="submit">Filter</button>
      <a href="#/transactions">Clear</a>
    </form>
    <ul class="tx-list">${rows.map((x) => txRow(x)).join('') || '<li class="muted">Nothing matches that filter.</li>'}</ul>
  </section>`;
}

export function budgetsView(state) {
  const spent = spentByCategory(state.transactions);
  const rows = CATEGORIES.map((c) => {
    const budget = state.budgets[c.id] ?? c.budget;
    const s = spent[c.id] || 0;
    const left = budget - s;
    return `<article class="panel budget-card"><h3><span class="swatch" style="background:${c.color}"></span>${escapeHtml(c.label)}</h3>
      <p class="figure small">${money(s)} <span class="muted">of ${money(budget)}</span></p>${budgetBar(s, budget)}
      <p class="${left < 0 ? 'over-text' : 'muted'}">${left < 0 ? money(-left) + ' over budget' : money(left) + ' left'}</p>
      <label class="budget-edit">Monthly budget $ <input type="number" min="0" step="10" value="${budget}" data-budget="${c.id}"></label></article>`;
  });
  return `<h1>Category budgets</h1>
  <p class="lede">One monthly limit per category. Change any budget and the bars, the dashboard and the report follow at once. Housing is the big one: rent alone is ${money(1950)}.</p>
  <section class="grid3">${rows.join('')}</section>
  <p class="muted">Tip: groceries run about $160 a week for this household, so $950 leaves room for the school-fair baking.</p>`;
}

export function goalsView(state, query) {
  const cards = state.goals.map((g) => {
    const pct = Math.min(100, Math.round((g.saved / g.target) * 100));
    const months = g.monthly > 0 ? Math.ceil((g.target - g.saved) / g.monthly) : 0;
    return `<article class="panel"><h3>${escapeHtml(g.label)}</h3><p class="muted">${escapeHtml(g.note)}</p>
      <p class="figure small">${money(g.saved)} <span class="muted">of ${money(g.target)}</span></p>
      <div class="bar tall"><span style="width:${pct}%"></span></div>
      <p>${pct}% there &middot; saving ${money(g.monthly)} a month &middot; ${g.saved >= g.target ? 'done' : 'about ' + months + ' month' + (months === 1 ? '' : 's') + ' to go'}</p>
      <label class="budget-edit">Saved so far $ <input type="number" min="0" step="10" value="${g.saved}" data-goal-saved="${g.id}"></label>
      <label class="budget-edit">Per month $ <input type="number" min="0" step="10" value="${g.monthly}" data-goal-monthly="${g.id}"></label></article>`;
  });
  const calcTarget = Number(query.get('target') || 5000);
  const calcSaved = Number(query.get('saved') || 800);
  const calcMonthly = Number(query.get('monthly') || 300);
  const calcMonths = calcMonthly > 0 && calcTarget > calcSaved ? Math.ceil((calcTarget - calcSaved) / calcMonthly) : 0;
  const done = new Date(2026, 10 + calcMonths, 1);
  const doneLabel = done.toLocaleDateString('en-GB', { month: 'long', year: 'numeric' });
  return `<h1>Savings goals</h1>
  <p class="lede">Three pots, one rule: the emergency fund gets paid first, on salary day, before anything else.</p>
  <section class="grid3">${cards.join('')}</section>
  <section class="panel tool"><h2>Goal calculator</h2>
    <form id="goal-calc" class="add-form">
      <label>Goal $ <input name="target" type="number" min="1" step="10" value="${calcTarget}"></label>
      <label>Saved so far $ <input name="saved" type="number" min="0" step="10" value="${calcSaved}"></label>
      <label>Save per month $ <input name="monthly" type="number" min="1" step="10" value="${calcMonthly}"></label>
      <button type="submit">Work it out</button>
    </form>
    <p class="calc-result">${calcTarget <= calcSaved ? 'That goal is already covered.' : `At ${money(calcMonthly)} a month you reach ${money(calcTarget)} in <strong>${calcMonths} month${calcMonths === 1 ? '' : 's'}</strong>, around ${doneLabel}.`}</p>
  </section>`;
}

export function billsView(state) {
  const days = Array.from({ length: 30 }, (_, i) => i + 1);
  const byDay = {};
  for (const b of state.bills) (byDay[b.dueDay] = byDay[b.dueDay] || []).push(b);
  const cells = days.map((d) => {
    const due = byDay[d] || [];
    const cls = due.length ? (due.every((b) => b.paid) ? 'paid' : 'due') : '';
    const label = due.map((b) => `${escapeHtml(b.label)} ${money(b.amount)}`).join('<br>');
    return `<div class="cal-cell ${cls}"><span class="cal-day">${d}</span>${label ? `<span class="cal-bill">${label}</span>` : ''}</div>`;
  });
  const list = [...state.bills].sort((a, b) => a.dueDay - b.dueDay).map((b) => `<li><span class="tx-date">Nov ${b.dueDay}</span><span class="tx-label">${escapeHtml(b.label)}<small>${escapeHtml(categoryLabel(b.category))}</small></span><strong>${money(b.amount)}</strong><button type="button" class="pay-btn" data-pay="${b.id}">${b.paid ? 'Paid ✓' : 'Mark paid'}</button></li>`);
  return `<h1>Bill calendar</h1>
  <p class="lede">November 2026. Rent on the 1st is the anchor; everything else queues behind the two salary days (1st and 15th).</p>
  <section class="panel"><div class="calendar">${cells.join('')}</div></section>
  <section class="panel"><h2>All bills</h2><ul class="tx-list">${list.join('')}</ul><p class="muted">Marking a bill paid updates the calendar and the dashboard's "still to pay" figure.</p></section>`;
}

export function reportsView(state) {
  const t = totals(state.transactions);
  const spent = spentByCategory(state.transactions);
  const needs = (spent.housing || 0) + (spent.groceries || 0) + (spent.transport || 0) + (spent.utilities || 0) + (spent.health || 0);
  const wants = (spent.dining || 0) + (spent.fun || 0) + (spent.subs || 0) + (spent.kids || 0);
  const pct = (n) => (t.income > 0 ? Math.round((n / t.income) * 100) : 0);
  const top = CATEGORIES.map((c) => ({ c, s: spent[c.id] || 0 })).sort((a, b) => b.s - a.s).slice(0, 3);
  return `<h1>Monthly report</h1>
  <p class="lede">The month in one page: where the money went, how it compares with the 50/30/20 guide, and the six-month trend.</p>
  <section class="grid2">
    <article class="panel"><h2>Income vs spending, Jun–Nov</h2>${trendChart(monthTrend(state))}</article>
    <article class="panel"><h2>Category share</h2><div class="donut-wrap">${donutChart(donutSlices(state))}<ul class="donut-legend">${donutSlices(state).map((s) => `<li><span class="swatch" style="background:${s.color}"></span>${escapeHtml(s.label)} <strong>${money(s.value)}</strong></li>`).join('')}</ul></div></article>
  </section>
  <section class="panel"><h2>50 / 30 / 20 check</h2>
    <p>A common guide: about 50% of income on needs, 30% on wants, 20% saved. This household in November:</p>
    <ul class="split-list">
      <li><strong>Needs ${money(needs)}</strong> — ${pct(needs)}% of income (rent, food, transport, utilities, health)</li>
      <li><strong>Wants ${money(wants)}</strong> — ${pct(wants)}% of income (eating out, fun, subscriptions, kids extras)</li>
      <li><strong>Left to save ${money(t.left)}</strong> — ${pct(t.left)}% of income, headed for the <a href="#/goals">emergency fund</a></li>
    </ul>
    <p class="muted">Biggest three: ${top.map(({ c, s }) => `${escapeHtml(c.label)} ${money(s)}`).join(' &middot; ')}. Full detail on the <a href="#/transactions">entries page</a>.</p>
  </section>`;
}

export function notFoundView() {
  return `<h1>Page not found</h1><p>That address does not exist here. <a href="#/">Back to the dashboard</a>.</p>`;
}
