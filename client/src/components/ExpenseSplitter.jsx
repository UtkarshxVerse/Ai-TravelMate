import {useEffect,useState} from 'react';
import {Link} from 'react-router-dom';
import {expensesApi,tripsApi} from '../api/client';
import AppIcon from './AppIcon.jsx';

/**
 * ExpenseSplitter — data + two SEPARATE presentational sections.
 *
 * One shared hook (`useTripExpenses`) owns ALL state and API calls for a
 * trip's money, so the two sections below never fetch twice or disagree:
 *   - expensesApi.list(tripId)        GET  /expenses/trip/:tripId
 *   - expensesApi.split(tripId)       GET  /expenses/trip/:tripId/split
 *   - expensesApi.settlements(tripId) GET  /expenses/trip/:tripId/settlements
 *   - expensesApi.create(tripId, …)   POST /expenses/trip/:tripId
 *   - expensesApi.remove(id)          DELETE /expenses/:id
 * (These are exactly the calls the old combined "Expenses & Splitter"
 * card made, plus list/remove, which already existed in api/client.js.)
 *
 * The two exported sections now live on different pages:
 *   <TripExpensesSection/>  — pages/TripExpenses.jsx (/expenses, from the
 *                             header bar): record & view expenses ONLY
 *   <SplitSettleSection/>   — TripDetail #split: balances & who-owes-whom ONLY
 * The default export keeps the old combined usage working.
 */

const CATEGORIES = [
  ['food', 'Food'],
  ['stay', 'Stay'],
  ['transport', 'Transport'],
  ['activities', 'Activities'],
  ['shopping', 'Shopping'],
  ['misc', 'Misc'],
];
const CATEGORY_LABEL = Object.fromEntries(CATEGORIES);
const CATEGORY_COLOR = { food: '#22c55e', stay: '#0f766e', transport: '#f59e0b', activities: '#0891b2', shopping: '#db2777', misc: '#64748b' };
const SPLIT_LABEL = { equal: 'Split equally', custom: 'Custom split', payer_only: 'Only me (no split)' };
const CHART_COLORS = ['#0f766e','#f59e0b','#0891b2','#db2777','#8b5cf6','#22c55e','#f97316'];

export function useTripExpenses(tripId) {
  const [expenses, setExpenses] = useState([]);
  const [split, setSplit] = useState(null);
  const [settlements, setSettlements] = useState(null);
  const [form, setForm] = useState({ title: '', amount: '', category: 'food', splitType: 'equal', paidByName: '' });
  const [expenseError, setExpenseError] = useState('');
  const load = async () => {
    try {
      const [list, a, b] = await Promise.all([expensesApi.list(tripId), expensesApi.split(tripId), expensesApi.settlements(tripId)]);
      setExpenses(Array.isArray(list.data) ? list.data : []);
      setSplit(a.data);
      setSettlements(b.data);
    } catch (e) { /* keep last good state, same as before */ }
  };
  useEffect(() => { if (tripId) load(); }, [tripId]);
  const add = async (e) => {
    e.preventDefault();
    setExpenseError('');
    try {
      await expensesApi.create(tripId, { ...form, amount: Number(form.amount) });
      setForm({ title: '', amount: '', category: 'food', splitType: 'equal', paidByName: '' });
      load();
    } catch (e) {
      setExpenseError(e.response?.data?.message || 'Unable to add this expense. Please try again.');
    }
  };
  const remove = async (id) => { await expensesApi.remove(id); load(); };
  return { tripId, expenses, split, settlements, form, setForm, add, remove, reload: load, expenseError };
}

/* ------------------------------------------------------------------ */
/* Section 1 — Trip Expenses: recording & viewing expenses ONLY        */
/* ------------------------------------------------------------------ */
export function TripExpensesSection({ data }) {
  const { tripId, expenses, split, form, setForm, add, remove, expenseError } = data;
  const members = split?.members || [];
  const total = split ? split.total : expenses.reduce((s, e) => s + (e.amount || 0), 0);
  const byCategory = (split && split.byCategory) || {};
  const maxCat = Math.max(...Object.values(byCategory), 1);
  return (
    <section id="expenses" className="mt-14 scroll-mt-24">
      <p className="section-eyebrow">Track spends</p>
      <h2 className="section-title mt-2 flex items-center gap-2"><AppIcon name="receipt" />Trip Expenses</h2>
      <p className="text-slate-500 text-sm mt-2 max-w-2xl">Record every spend on this trip as it happens — what it was, which category, who paid and how much. Splitting and settling up lives in its own Split &amp; Settle Up section on the trip page.</p>

      <div className="card mt-5">
        <form onSubmit={add} className="grid md:grid-cols-5 gap-2">
          <input className="input" placeholder="Title e.g. Dinner" value={form.title} onChange={e => setForm({ ...form, title: e.target.value })} required />
          <input className="input" type="number" placeholder="Amount ₹" value={form.amount} onChange={e => setForm({ ...form, amount: e.target.value })} required />
          <select className="input" value={form.category} onChange={e => setForm({ ...form, category: e.target.value })}>{CATEGORIES.map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select>
          <label className="sr-only" htmlFor="expense-payer">Who paid this bill?</label>
          <select id="expense-payer" className="input" value={form.paidByName} onChange={e => setForm({ ...form, paidByName: e.target.value })} required>
            <option value="">Who paid this bill?</option>
            {members.map(m => <option key={`${m.user || ''}-${m.name}`} value={m.name}>{m.name}</option>)}
          </select>
          <button className="btn" disabled={!members.length}>Add Expense</button>
          {/* Split choice is made when the expense is created (same payload
              as before: splitType is sent with the POST). The RESULT of the
              split — shares, balances, settlements — is shown in #split. */}
          <label className="text-xs text-slate-500 md:col-span-4 flex flex-wrap items-center gap-2">Split this expense:
            <select className="input !w-auto !py-1.5" value={form.splitType} onChange={e => setForm({ ...form, splitType: e.target.value })}>
              <option value="equal">Equally between all group members</option>
              <option value="payer_only">Only me — don't split it</option>
            </select>
            <span>See everyone's shares and who owes whom in <Link to={tripId ? `/trips/${tripId}#split` : '#split'} className="text-teal-700 font-semibold underline">Split &amp; Settle Up</Link> on the trip page</span>
          </label>
        </form>
        {expenseError && <p role="alert" className="mt-3 text-sm text-rose-600">{expenseError}</p>}

        <div className="flex flex-wrap gap-x-6 gap-y-1 mt-5 text-sm">
          <p>Total spent: <b>₹{total}</b></p>
          <p>Expenses recorded: <b>{split ? split.count : expenses.length}</b></p>
        </div>

        {expenses.length ? (
          <ul className="mt-3 divide-y divide-slate-100">
            {expenses.map(e => (
              <li key={e._id} className="py-2.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm">
                <span className="font-semibold text-teal-950">{e.title}</span>
                <span className="chip">{CATEGORY_LABEL[e.category] || e.category}</span>
                <span className="chip !bg-slate-100 !text-slate-600">{SPLIT_LABEL[e.splitType] || 'Split equally'}</span>
                <span className="text-slate-500">Paid by {e.paidByName || '—'}</span>
                <span className="text-slate-400 text-xs">{new Date(e.date || e.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}</span>
                <span className="ml-auto font-bold">₹{e.amount}</span>
                <button type="button" onClick={() => remove(e._id)} className="text-rose-600 text-xs font-semibold hover:underline" aria-label={`Delete expense ${e.title}`}>Delete</button>
              </li>
            ))}
          </ul>
        ) : <p className="text-sm text-slate-500 mt-3">No expenses yet — add your first spend above.</p>}

        {Object.keys(byCategory).length > 0 && (
          <div className="mt-5">
            <h3 className="font-bold text-sm mb-2">Spend by category</h3>
            {Object.entries(byCategory).map(([cat, val]) => (
              <div key={cat} className="flex items-center gap-2 my-1.5 text-sm">
                <span className="w-24">{CATEGORY_LABEL[cat] || cat}</span>
                <div className="flex-1 bg-slate-100 rounded-full h-3.5 overflow-hidden"><div style={{ width: `${(val / maxCat) * 100}%`, background: CATEGORY_COLOR[cat] || '#64748b' }} className="h-full" /></div>
                <span className="w-20 text-right">₹{val}</span>
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/* Section 2 — Split & Settle Up: balances & settlements ONLY          */
/* ------------------------------------------------------------------ */
export function SplitSettleSection({ data, onMembersChanged, canManageMembers = false }) {
  const { expenses, split, settlements } = data;
  const [memberName,setMemberName]=useState('');
  const [addingMember,setAddingMember]=useState(false);
  const [memberError,setMemberError]=useState('');
  const balances = (settlements && settlements.balances) || {};
  // What each person actually paid, from the expense list (Section 1 data).
  const paid = {};
  expenses.forEach(e => { const n = e.paidByName || 'Unknown'; paid[n] = (paid[n] || 0) + (e.amount || 0); });
  const memberNames = (split && split.members ? split.members.map(m => m.name) : []);
  const names = [...new Set([...Object.keys(balances), ...memberNames, ...Object.keys(paid)])];
  // Share is derived from the server's authoritative net balance:
  // net = paid − share  ⇒  share = paid − net. No split maths is
  // re-implemented on the client; settlements still come from the API.
  const rows = names.map(n => {
    const net = Math.round(balances[n] || 0);
    const p = Math.round(paid[n] || 0);
    return { name: n, paid: p, share: p - net, net };
  });
  const splitOf = (e) => {
    if (e.splitType === 'payer_only') return 'Not split — paid alone';
    if (e.splits && e.splits.length) return e.splits.map(s => `${s.name} ₹${s.amount}`).join(' · ');
    return `Equal among ${memberNames.length || names.length || 1} member(s)`;
  };
  const chartRows=rows.filter(r=>r.share>0);
  const chartTotal=chartRows.reduce((sum,r)=>sum+r.share,0);
  let chartOffset=0;
  const chartSegments=chartRows.map((r,i)=>{
    const end=chartOffset+(r.share/chartTotal)*100;
    const segment=`${CHART_COLORS[i%CHART_COLORS.length]} ${chartOffset}% ${end}%`;
    chartOffset=end;
    return segment;
  });
  const addMember=async(e)=>{
    e.preventDefault();
    const name=memberName.trim();
    if(!name||!data.tripId) return;
    setAddingMember(true); setMemberError('');
    try{
      await tripsApi.addMember(data.tripId,{name});
      setMemberName('');
      await data.reload();
      onMembersChanged?.();
    }catch(err){
      setMemberError(err.response?.data?.message||'Unable to add this member. Please try again.');
    }finally{
      setAddingMember(false);
    }
  };
  return (
    <section id="split" className="mt-14 scroll-mt-24">
      <div className="rounded-[1.75rem] bg-teal-950 p-5 sm:p-7 md:p-9 shadow-lift">
        <p className="section-eyebrow !text-amber-400">Settle fairly</p>
        <h2 className="section-title mt-2 !text-white flex items-center gap-2"><AppIcon name="handshake" className="h-7 w-7 brightness-0 invert" />Split &amp; Settle Up</h2>
        <p className="text-teal-100/80 text-sm mt-2 max-w-2xl">Add your travel group, record each bill with its payer, then see everyone's share and the simplest way to settle up.</p>

        {!settlements ? <p className="text-teal-100/70 text-sm mt-5">Loading the split…</p> : (
          <>
            <div className="flex flex-wrap gap-x-6 gap-y-1 mt-5 text-sm text-teal-50">
              <p>Total split: <b>₹{split ? split.total : settlements.totalSpent}</b></p>
              {split && <p>Equal share per person: <b>₹{split.perPerson}</b></p>}
              <p>People in the split: <b>{names.length}</b></p>
            </div>

            <div className="grid md:grid-cols-2 gap-4 mt-5">
              <div className="card">
                <h3 className="font-bold mb-3 text-sm">Share breakdown</h3>
                <div className="flex flex-col sm:flex-row items-center gap-5">
                  <div role="img" aria-label="Circular chart of each member's share" className="relative h-44 w-44 shrink-0 rounded-full" style={{background:chartSegments.length?`conic-gradient(${chartSegments.join(', ')})`:'#e2e8f0'}}>
                    <div className="absolute inset-7 rounded-full bg-white flex flex-col items-center justify-center shadow-inner">
                      <span className="text-xs text-slate-500">Total split</span>
                      <strong className="text-lg text-teal-950">₹{chartTotal.toLocaleString('en-IN')}</strong>
                    </div>
                  </div>
                  <ul className="w-full space-y-2 text-sm">
                    {chartRows.length ? chartRows.map((r,i)=><li key={r.name} className="flex items-center justify-between gap-3"><span className="flex min-w-0 items-center gap-2"><i className="h-3 w-3 shrink-0 rounded-full" style={{backgroundColor:CHART_COLORS[i%CHART_COLORS.length]}}/><span className="truncate">{r.name}</span></span><b>₹{r.share.toLocaleString('en-IN')}</b></li>) : <li className="text-slate-500">Add expenses to see everyone's share.</li>}
                  </ul>
                </div>
              </div>

              <div className="card">
                <h3 className="font-bold mb-2 text-sm">Who owes what</h3>
                {rows.length ? rows.map(r => (
                  <div key={r.name} className="py-2 border-b border-slate-100 last:border-0 text-sm">
                    <p className="font-semibold text-teal-950">{r.name}</p>
                    <p className="text-slate-500">Paid ₹{r.paid.toLocaleString('en-IN')} · Share ₹{r.share.toLocaleString('en-IN')}</p>
                    <p className={`mt-0.5 font-semibold ${r.net<0?'text-rose-600':r.net>0?'text-emerald-600':'text-slate-500'}`}>{r.net<0?`Owes ₹${Math.abs(r.net).toLocaleString('en-IN')}`:r.net>0?`Gets back ₹${r.net.toLocaleString('en-IN')}`:'Settled'}</p>
                  </div>
                )) : <p className="text-sm text-slate-500">No group members or expenses yet.</p>}
              </div>

              <div className="card">
                <h3 className="font-bold mb-2 text-sm">Who owes whom (Settlements)</h3>
                {settlements.settlements && settlements.settlements.length ? settlements.settlements.map((s, i) => (
                  <p key={i} className="text-sm bg-emerald-50 rounded-lg px-2 py-1.5 my-1">{s.from} → pays <b>₹{s.amount}</b> → {s.to}</p>
                )) : <p className="text-sm text-slate-500">All settled up</p>}
                <p className="text-xs text-slate-400 mt-3">Calculated by the server from this trip's recorded expenses (equal / custom / payer-only), simplified into the fewest payments.</p>
              </div>

              <div className="card">
                <h3 className="font-bold mb-2 text-sm">Trip members</h3>
                <p className="text-xs text-slate-500 mb-3">Add people by name. Their shares will be included in new bills.</p>
                <div className="flex flex-wrap gap-2 mb-3">{memberNames.map(name=><span key={name} className="chip">{name}</span>)}</div>
                {canManageMembers ? <form onSubmit={addMember} className="flex flex-col sm:flex-row gap-2">
                  <label htmlFor="split-member-name" className="sr-only">Member name</label>
                  <input id="split-member-name" className="input min-w-0 flex-1" placeholder="Enter member name" value={memberName} onChange={e=>setMemberName(e.target.value)} required maxLength={80}/>
                  <button className="btn shrink-0" disabled={addingMember||!data.tripId}>{addingMember?'Adding...':'Add member'}</button>
                </form> : <p className="text-xs text-slate-500">Only the trip owner can add members.</p>}
                {memberError&&<p role="alert" className="mt-2 text-sm text-rose-600">{memberError}</p>}
              </div>
            </div>

            {expenses.length > 0 && (
              <div className="card mt-4">
                <h3 className="font-bold mb-2 text-sm">How each expense was split</h3>
                {expenses.map(e => (
                  <p key={e._id} className="text-sm py-1.5 border-b border-slate-100 last:border-0"><b>{e.title}</b> (₹{e.amount}) — <span className="text-slate-500">{splitOf(e)}</span></p>
                ))}
              </div>
            )}
          </>
        )}
      </div>
    </section>
  );
}

/* Backwards-compatible combined export (no page uses it directly —
   TripExpenses renders the first section, TripDetail the second). */
export default function ExpenseSplitter({ tripId }) {
  const data = useTripExpenses(tripId);
  return (<><TripExpensesSection data={data} /><SplitSettleSection data={data} /></>);
}
