/**
 * Expense splitter + settlement (greedy debt simplification)
 * balances: positive = should receive, negative = owes
 */
function settlements(expenses, members) {
  const balances = {};
  (members || []).forEach(m => { const n = m.name || (m.user && m.user.name) || String(m.email || 'Member'); balances[n] = 0; });
  expenses.forEach(e => {
    const payer = e.paidByName || 'Unknown';
    if (!(payer in balances)) balances[payer] = 0;
    if (e.splitType === 'payer_only') return; // no debt created
    balances[payer] += e.amount;
    if (e.splitType === 'custom' && e.splits && e.splits.length) {
      e.splits.forEach(s => { if (!(s.name in balances)) balances[s.name] = 0; balances[s.name] -= (s.amount || 0); });
    } else {
      const names = e.splits && e.splits.length ? e.splits.map(s => s.name) : Object.keys(balances);
      const share = e.amount / Math.max(1, names.length);
      names.forEach(n => { if (!(n in balances)) balances[n] = 0; balances[n] -= share; });
    }
  });
  const creditors = [], debtors = [];
  Object.entries(balances).forEach(([n, a]) => { const r = Math.round(a); if (r > 0) creditors.push({ name: n, amount: r }); if (r < 0) debtors.push({ name: n, amount: -r }); });
  creditors.sort((a, b) => b.amount - a.amount); debtors.sort((a, b) => b.amount - a.amount);
  const txns = []; let i = 0, j = 0;
  while (i < debtors.length && j < creditors.length) {
    const pay = Math.min(debtors[i].amount, creditors[j].amount);
    txns.push({ from: debtors[i].name, to: creditors[j].name, amount: pay });
    debtors[i].amount -= pay; creditors[j].amount -= pay;
    if (debtors[i].amount === 0) i++; if (creditors[j].amount === 0) j++;
  }
  return { balances: Object.fromEntries(Object.entries(balances).map(([k, v]) => [k, Math.round(v)])), settlements: txns, totalSpent: expenses.reduce((s, e) => s + e.amount, 0) };
}
function splitEqual(amount, members) {
  const count = Math.max(1, members.length);
  const cents = Math.round(Number(amount) * 100);
  const base = Math.floor(cents / count);
  const remainder = cents % count;
  return members.map((m, i) => ({ name: m.name || m, amount: (base + (i < remainder ? 1 : 0)) / 100 }));
}
module.exports = { settlements, splitEqual };
