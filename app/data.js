// HearthLedger sample household: the Alvarez family, November 2026.
// Every total on the site is computed from these rows, so the figures always agree.

export const HOUSEHOLD = {
  name: 'The Alvarez household',
  monthLabel: 'November 2026',
  today: '2026-11-28',
  members: 'Marta, Jon and two kids, ages 7 and 11',
};

export const CATEGORIES = [
  { id: 'housing', label: 'Housing', color: '#2f6f5e', budget: 2100 },
  { id: 'groceries', label: 'Groceries', color: '#7fb069', budget: 950 },
  { id: 'transport', label: 'Transport', color: '#4a7fb5', budget: 420 },
  { id: 'utilities', label: 'Utilities', color: '#f2b134', budget: 380 },
  { id: 'dining', label: 'Eating out', color: '#e07a5f', budget: 320 },
  { id: 'health', label: 'Health', color: '#9b7ebd', budget: 260 },
  { id: 'kids', label: 'Kids & school', color: '#5aa9a0', budget: 300 },
  { id: 'fun', label: 'Fun & hobbies', color: '#d95d8f', budget: 220 },
  { id: 'subs', label: 'Subscriptions', color: '#8a8d93', budget: 120 },
];

// kind: 'in' money in, 'out' money out. amount is always positive.
export const TRANSACTIONS = [
  { id: 1, date: '2026-11-01', kind: 'in', category: 'income', label: 'Marta salary (clinic)', amount: 4850.0 },
  { id: 2, date: '2026-11-01', kind: 'out', category: 'housing', label: 'Rent, 2-bed flat', amount: 1950.0 },
  { id: 3, date: '2026-11-02', kind: 'out', category: 'groceries', label: 'Weekly shop, Market Lane', amount: 164.32 },
  { id: 4, date: '2026-11-03', kind: 'out', category: 'transport', label: 'Bus passes, family x4', amount: 118.0 },
  { id: 5, date: '2026-11-04', kind: 'out', category: 'utilities', label: 'Electricity, October usage', amount: 142.67 },
  { id: 6, date: '2026-11-05', kind: 'out', category: 'subs', label: 'Music family plan', amount: 16.99 },
  { id: 7, date: '2026-11-06', kind: 'out', category: 'dining', label: 'Pizza night with the kids', amount: 58.4 },
  { id: 8, date: '2026-11-07', kind: 'out', category: 'kids', label: 'School lunch top-up', amount: 45.0 },
  { id: 9, date: '2026-11-08', kind: 'out', category: 'groceries', label: 'Farmers market, vegetables', amount: 72.18 },
  { id: 10, date: '2026-11-09', kind: 'out', category: 'health', label: 'Pharmacy, vitamins and syrup', amount: 38.25 },
  { id: 11, date: '2026-11-10', kind: 'out', category: 'transport', label: 'Fuel, car', amount: 61.4 },
  { id: 12, date: '2026-11-11', kind: 'out', category: 'fun', label: 'Cinema, 4 tickets', amount: 52.0 },
  { id: 13, date: '2026-11-12', kind: 'out', category: 'utilities', label: 'Home internet', amount: 59.99 },
  { id: 14, date: '2026-11-13', kind: 'out', category: 'groceries', label: 'Weekly shop, Market Lane', amount: 171.05 },
  { id: 15, date: '2026-11-14', kind: 'out', category: 'kids', label: 'Piano lesson, Sofia', amount: 60.0 },
  { id: 16, date: '2026-11-15', kind: 'in', category: 'income', label: 'Jon salary (school office)', amount: 3120.0 },
  { id: 17, date: '2026-11-16', kind: 'out', category: 'dining', label: 'Coffee and cake, Marta and Jon', amount: 23.6 },
  { id: 18, date: '2026-11-17', kind: 'out', category: 'health', label: 'Dentist check-up, Leo', amount: 85.0 },
  { id: 19, date: '2026-11-18', kind: 'out', category: 'subs', label: 'Streaming, film night plan', amount: 13.99 },
  { id: 20, date: '2026-11-19', kind: 'out', category: 'transport', label: 'Car insurance, monthly', amount: 96.5 },
  { id: 21, date: '2026-11-20', kind: 'out', category: 'groceries', label: 'Weekly shop, Market Lane', amount: 158.44 },
  { id: 22, date: '2026-11-21', kind: 'out', category: 'fun', label: 'Board game, second-hand', amount: 24.0 },
  { id: 23, date: '2026-11-22', kind: 'out', category: 'kids', label: 'Winter boots, both kids', amount: 89.98 },
  { id: 24, date: '2026-11-23', kind: 'out', category: 'utilities', label: 'Mobile phones, family plan', amount: 74.0 },
  { id: 25, date: '2026-11-24', kind: 'out', category: 'dining', label: 'Takeaway noodles, busy Tuesday', amount: 41.75 },
  { id: 26, date: '2026-11-25', kind: 'out', category: 'groceries', label: 'Baking supplies for school fair', amount: 36.9 },
  { id: 27, date: '2026-11-26', kind: 'in', category: 'income', label: 'Sold old pram and cot', amount: 240.0 },
  { id: 28, date: '2026-11-27', kind: 'out', category: 'health', label: 'Gym family pass, December', amount: 79.0 },
];

export const GOALS = [
  { id: 'emergency', label: 'Emergency fund', note: 'Three months of essentials, kept separate', target: 12000, saved: 7450, monthly: 450 },
  { id: 'trip', label: 'Summer trip to the coast', note: 'Train, small flat, one week in July', target: 3600, saved: 1320, monthly: 260 },
  { id: 'fridge', label: 'New fridge', note: 'The old one hums louder every week', target: 1100, saved: 980, monthly: 120 },
];

export const BILLS = [
  { id: 'rent', label: 'Rent', amount: 1950.0, dueDay: 1, paid: true, category: 'housing' },
  { id: 'electric', label: 'Electricity', amount: 142.67, dueDay: 4, paid: true, category: 'utilities' },
  { id: 'internet', label: 'Home internet', amount: 59.99, dueDay: 12, paid: true, category: 'utilities' },
  { id: 'insurance', label: 'Car insurance', amount: 96.5, dueDay: 19, paid: true, category: 'transport' },
  { id: 'phones', label: 'Mobile phones', amount: 74.0, dueDay: 23, paid: true, category: 'utilities' },
  { id: 'card', label: 'Credit card minimum', amount: 65.0, dueDay: 29, paid: false, category: 'subs' },
  { id: 'water', label: 'Water, quarterly', amount: 88.4, dueDay: 30, paid: false, category: 'utilities' },
];

// Six months of totals for the trend chart. November is computed live from TRANSACTIONS.
export const TREND = [
  { month: 'Jun', income: 7950, spending: 6120 },
  { month: 'Jul', income: 7950, spending: 6845 },
  { month: 'Aug', income: 8120, spending: 6390 },
  { month: 'Sep', income: 7970, spending: 6015 },
  { month: 'Oct', income: 7970, spending: 6288 },
];

export function money(n) {
  return '$' + n.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

export function totals(transactions) {
  let income = 0;
  let spending = 0;
  for (const t of transactions) {
    if (t.kind === 'in') income += t.amount;
    else spending += t.amount;
  }
  return { income, spending, left: income - spending };
}

export function spentByCategory(transactions) {
  const out = {};
  for (const t of transactions) {
    if (t.kind !== 'out') continue;
    out[t.category] = (out[t.category] || 0) + t.amount;
  }
  return out;
}
