import AppIcon from './AppIcon.jsx';

export default function ItineraryDay({day, onVote}){
  return (<div className="card"><div className="flex justify-between flex-wrap gap-2"><h3 className="font-extrabold text-teal-950">Day {day.day}: {day.title}</h3><span className="text-sm bg-amber-50 px-2 py-1 rounded-full">{day.weather?.condition} {day.weather?.tempC}°C • Est ₹{day.estimatedCost}</span></div>
  {day.weather?.note && <p className="text-xs text-slate-500 mt-1">{day.weather.note}</p>}
  <div className="mt-3 space-y-3">{(day.activities||[]).map((a,i)=><div key={i} className="flex gap-3 border-l-4 border-teal-500 pl-3"><div className="text-sm font-mono w-14">{a.time}</div><div className="flex-1"><div className="font-medium">{a.title} <span className="text-xs bg-slate-100 px-2 py-0.5 rounded-full">{a.type}</span></div><p className="text-sm text-slate-600">{a.description}</p><p className="text-xs text-slate-500">{a.duration} • ₹{a.cost}</p></div>{onVote && <div className="flex gap-1">  <button aria-label="Vote up" onClick={()=>onVote(a,1)} className="px-2 py-1 bg-emerald-50 rounded"><AppIcon name="thumb-up" className="h-4 w-4" /></button><button aria-label="Vote down" onClick={()=>onVote(a,-1)} className="px-2 py-1 bg-rose-50 rounded"><AppIcon name="thumb-down" className="h-4 w-4" /></button></div>}</div>)}</div></div>);
}
