import AppIcon from './AppIcon.jsx';

export default function BudgetChart({breakdown}){
  if(!breakdown) return null;
  const items=[['Stay',breakdown.stay,'#0f766e'],['Food',breakdown.food,'#22c55e'],['Transport',breakdown.transport,'#f59e0b'],['Activities',breakdown.activities,'#0891b2'],['Misc',breakdown.misc,'#64748b']];
  const max=Math.max(...items.map(i=>i[1]||0),1);
  return (<div className="card"><h3 className="font-bold mb-1 flex items-center gap-2"><AppIcon name="budget" />Budget Breakdown — Total ₹{breakdown.total} • ₹{breakdown.perDay}/day</h3>
  {items.map(([label,val,color])=><div key={label} className="flex items-center gap-2 my-2 text-sm"><span className="w-24">{label}</span><div className="flex-1 bg-slate-100 rounded-full h-4 overflow-hidden"><div style={{width:`${(val/max)*100}%`,background:color}} className="h-full"/></div><span className="w-20 text-right">₹{val}</span></div>)}
  <p className="text-xs text-slate-500">Simple bar chart (no extra lib). Swap with Recharts PieChart in production if desired.</p></div>);
}
