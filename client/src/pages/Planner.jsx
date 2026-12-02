import {useEffect,useRef,useState} from 'react';
import {useSearchParams,useNavigate} from 'react-router-dom';
import api, {aiApi, tripsApi, destinationsApi} from '../api/client';
import ItineraryDay from '../components/ItineraryDay.jsx';
import BudgetChart from '../components/BudgetChart.jsx';
import MapView from '../components/MapView.jsx';
import {useAuth} from '../context/AuthContext.jsx';
import {ensureGallery} from '../utils/gallery.js';
import AppIcon from '../components/AppIcon.jsx';

const DEFAULT_INTERESTS = ['beach', 'food', 'culture'];

export default function Planner(){
  const [params]=useSearchParams(); const {user}=useAuth(); const nav=useNavigate();
  const [dests,setDests]=useState([]); const [result,setResult]=useState(null); const [loading,setLoading]=useState(false);
  const [form,setForm]=useState({destinationId:params.get('destination')||'', days:4, budget:Number(params.get('budget'))||50000, travelers:Number(params.get('travelers'))||2, pace:'moderate', startDate:params.get('startDate')||''});
  // Worldwide destination picker state
  const [placeQuery,setPlaceQuery]=useState(params.get('place')||''); const [placeResults,setPlaceResults]=useState([]); const [showResults,setShowResults]=useState(false);
  const [selectedPlace,setSelectedPlace]=useState(null); // normalized worldwide place OR seeded doc
  const [customPlace,setCustomPlace]=useState(params.get('place')||''); // free-text fallback: "or type any place in the world"
  const debounceRef=useRef(null);

  useEffect(()=>{ api.get('/destinations').then(r=>{ setDests(r.data);
    if(params.get('destination')){ const found=r.data.find(d=>d._id===params.get('destination')); if(found) setSelectedPlace(found); }
    else if(r.data[0]){ setForm(f=>({...f,destinationId:r.data[0]._id})); setSelectedPlace(r.data[0]); }
  }); },[]);

  // Debounced search: featured (local) matches first, then worldwide (Nominatim/Open-Meteo).
  // Debounce also keeps us within Nominatim's ~1 req/sec usage policy.
  const onPlaceQuery=async(value)=>{
    setPlaceQuery(value); setSelectedPlace(null); setCustomPlace(''); setForm(f=>({...f,destinationId:''}));
    clearTimeout(debounceRef.current);
    if(value.trim().length<2){ setPlaceResults([]); setShowResults(false); return; }
    debounceRef.current=setTimeout(async()=>{
      const local=dests.filter(d=>`${d.name} ${d.country}`.toLowerCase().includes(value.toLowerCase())).map(d=>({...d,source:d.source||'seeded'}));
      let world=[]; try{ const r=await destinationsApi.worldwide(value,8); world=r.data.results||[]; }catch(e){ /* offline: local only */ }
      const localNames=new Set(local.map(d=>d.name.toLowerCase()));
      setPlaceResults([...local, ...world.filter(p=>!localNames.has(p.name.toLowerCase()))]); setShowResults(true);
    },400);
  };
  const pickPlace=async(place)=>{
    setShowResults(false); setPlaceQuery(place.displayName||`${place.name}, ${place.country||''}`);
    setCustomPlace('');
    if(place._id){ setSelectedPlace(place); setForm(f=>({...f,destinationId:place._id})); return; }
    // Worldwide result: resolve now so we hold a real Destination _id for trip/itinerary/weather/maps.
    try{ const r=await destinationsApi.resolve({place}); setSelectedPlace(r.data); setForm(f=>({...f,destinationId:r.data._id})); }
    catch(err){ setSelectedPlace(place); /* submit() will resolve via customDestination as a fallback */ }
  };

  const submit=async(e)=>{ e.preventDefault(); if(!user){ nav('/login'); return; } setLoading(true);
    try{
      let destinationId=form.destinationId;
      // Free-text worldwide path: user typed any place on Earth and never picked a suggestion.
      const freeText=(customPlace.trim()||(!destinationId?placeQuery.trim():''));
      if(!destinationId && freeText){
        const r=await destinationsApi.resolve({query:freeText}); destinationId=r.data._id; setSelectedPlace(r.data);
      }
      if(!destinationId){ alert('Pick a destination, or type any place in the world in the box below.'); setLoading(false); return; }
      const trip=await tripsApi.create({title:`AI Trip to ${selectedPlace?.name||'...' }`, destination:destinationId, customDestination:selectedPlace?.displayName||selectedPlace?.name||freeText||undefined, budget:Number(form.budget), travelers:Number(form.travelers), interests:DEFAULT_INTERESTS, pace:form.pace, startDate:form.startDate||undefined});
      const r=await aiApi.generate({tripId:trip.data._id, destinationId, days:Number(form.days), budget:Number(form.budget), travelers:Number(form.travelers), interests:DEFAULT_INTERESTS, pace:form.pace, startDate:form.startDate});
      setResult(r.data);
    }catch(err){ alert(err.response?.data?.message||err.message); } finally{ setLoading(false);} };

  const points=result?.days?.flatMap(d=>d.activities||[]).filter(a=>a.coordinates).map(a=>({...a.coordinates,title:a.title}))||[];
  const previewPlace=selectedPlace?.displayName||selectedPlace?.name||customPlace.trim()||placeQuery.trim()||'Choose a destination';
  const heroImage=ensureGallery(selectedPlace,'destination')[0];
  return (<div className="max-w-5xl mx-auto px-4 sm:px-6 py-8 md:py-12 w-full"><div className="relative overflow-hidden rounded-[1.75rem] text-white p-6 md:p-8 mb-6 shadow-lift"><img src={heroImage} alt="" aria-hidden="true" className="absolute inset-0 h-full w-full object-cover"/><div className="absolute inset-0 bg-gradient-to-r from-teal-950/90 via-teal-900/75 to-teal-900/45"/><div className="relative"><p className="text-xs font-bold uppercase tracking-[0.18em] text-amber-300">AI Planner</p><h1 className="text-3xl font-extrabold tracking-tight mt-1.5">Where to next?</h1><p className="text-teal-50/90 text-sm mt-1.5 max-w-xl">Search any place in the world, set your budget, and get a day-by-day plan in seconds.</p></div></div>
  <form onSubmit={submit} className="card !p-6 grid md:grid-cols-3 gap-4 shadow-card">
    <label className="text-sm font-medium text-slate-600 md:col-span-2 relative">Destination — search any place in the world
      <input className="input" placeholder="Start typing: Kyoto, Reykjavik, Cape Town, Goa..." value={placeQuery} onChange={e=>onPlaceQuery(e.target.value)} onFocus={()=>placeResults.length&&setShowResults(true)} autoComplete="off"/>
      {showResults && placeResults.length>0 && <span className="absolute left-0 right-0 top-full mt-1 bg-white border rounded-xl shadow-lg z-20 max-h-72 overflow-auto block">
        {placeResults.map((p,i)=>(<button type="button" key={p._id||p.placeId||i} onClick={()=>pickPlace(p)} className="block w-full text-left px-3 py-2 hover:bg-teal-50 text-sm">
          <span className="font-semibold">{p.name}</span> <span className="text-slate-500">{p.country}</span>{' '}
          <span className={`inline-flex items-center gap-1 text-xs px-2 py-0.5 rounded-full ${p._id?'bg-emerald-50 text-emerald-700':'bg-cyan-50 text-cyan-700'}`}>{p._id?'featured':<><AppIcon name="world" className="h-3 w-3" />worldwide</>}</span>
          {p.displayName && <span className="block text-xs text-slate-400 truncate">{p.displayName}</span>}
        </button>))}
      </span>}
      {selectedPlace && <span className="block text-xs text-emerald-600 mt-1">Selected: {selectedPlace.displayName||`${selectedPlace.name}, ${selectedPlace.country||''}`}</span>}
    </label>
    <label className="text-sm font-medium text-slate-600">…or pick a featured destination<select className="input" value={form.destinationId} onChange={e=>{ const d=dests.find(x=>x._id===e.target.value); setForm({...form,destinationId:e.target.value}); setSelectedPlace(d||null); setPlaceQuery(d?`${d.name}, ${d.country}`:''); setCustomPlace(''); }}>{dests.map(d=><option key={d._id} value={d._id}>{d.name}, {d.country}</option>)}</select></label>
    <label className="text-sm font-medium text-slate-600 md:col-span-3">Or type any place in the world (free text)<input className="input" placeholder="e.g. Queenstown, New Zealand — we'll find it even if it's not in any list" value={customPlace} onChange={e=>setCustomPlace(e.target.value)}/><span className="block text-xs text-slate-400 mt-1">Used only if you don't pick a suggestion above. Resolved via OpenStreetMap when you generate.</span></label>
    {dests.length>0&&<div className="md:col-span-3"><p className="text-xs font-semibold text-slate-500 mb-2">Quick picks</p><div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">{dests.slice(0,5).map(d=><button type="button" key={d._id} onClick={()=>pickPlace(d)} aria-pressed={form.destinationId===d._id} className={`group relative h-28 overflow-hidden rounded-xl border text-left shadow-sm transition hover:-translate-y-0.5 hover:shadow-md ${form.destinationId===d._id?'border-teal-600 ring-2 ring-teal-500/60':'border-slate-200'}`}><img src={ensureGallery(d,'destination')[0]} alt="" aria-hidden="true" loading="lazy" onError={e=>{e.currentTarget.style.display='none';}} className="absolute inset-0 h-full w-full bg-gradient-to-br from-teal-500 to-teal-900 object-cover transition duration-300 group-hover:scale-105"/><span className="absolute inset-0 bg-gradient-to-t from-slate-950/85 via-slate-950/15 to-transparent"/><span className="absolute inset-x-3 bottom-2.5 text-sm font-bold text-white drop-shadow">{d.name}<span className="block text-[11px] font-medium text-white/75">{d.country}</span></span></button>)}</div></div>}
    <label className="text-sm font-medium text-slate-600">Days<div className="input mt-1 flex items-center justify-between !p-1"><button type="button" aria-label="Decrease days" disabled={Number(form.days)<=1} onClick={()=>setForm({...form,days:Math.max(1,Number(form.days)-1)})} className="h-8 w-8 rounded-lg bg-slate-100 text-lg font-bold text-teal-800 hover:bg-teal-100 disabled:opacity-40">−</button><input type="number" min="1" max="14" aria-label="Trip duration in days" className="w-16 border-0 bg-transparent text-center font-semibold outline-none" value={form.days} onChange={e=>setForm({...form,days:e.target.value})}/><button type="button" aria-label="Increase days" disabled={Number(form.days)>=14} onClick={()=>setForm({...form,days:Math.min(14,Number(form.days)+1)})} className="h-8 w-8 rounded-lg bg-slate-100 text-lg font-bold text-teal-800 hover:bg-teal-100 disabled:opacity-40">+</button></div></label>
    <label className="text-sm font-medium text-slate-600">Budget (₹ total)<input type="number" min="1000" className="input mt-1" value={form.budget} onChange={e=>setForm({...form,budget:e.target.value})}/></label>
    <label className="text-sm font-medium text-slate-600">Travelers<div className="input mt-1 flex items-center justify-between !p-1"><button type="button" aria-label="Decrease travelers" disabled={Number(form.travelers)<=1} onClick={()=>setForm({...form,travelers:Math.max(1,Number(form.travelers)-1)})} className="h-8 w-8 rounded-lg bg-slate-100 text-lg font-bold text-teal-800 hover:bg-teal-100 disabled:opacity-40">−</button><input type="number" min="1" max="20" aria-label="Number of travelers" className="w-16 border-0 bg-transparent text-center font-semibold outline-none" value={form.travelers} onChange={e=>setForm({...form,travelers:e.target.value})}/><button type="button" aria-label="Increase travelers" disabled={Number(form.travelers)>=20} onClick={()=>setForm({...form,travelers:Math.min(20,Number(form.travelers)+1)})} className="h-8 w-8 rounded-lg bg-slate-100 text-lg font-bold text-teal-800 hover:bg-teal-100 disabled:opacity-40">+</button></div></label>
    <label className="text-sm font-medium text-slate-600">Pace<select className="input" value={form.pace} onChange={e=>setForm({...form,pace:e.target.value})}><option value="relaxed">Relaxed</option><option value="moderate">Moderate</option><option value="packed">Packed</option></select></label>
    <label className="text-sm font-medium text-slate-600">Start date<input type="date" className="input" value={form.startDate} onChange={e=>setForm({...form,startDate:e.target.value})}/></label>
    <div className="md:col-span-3 rounded-2xl bg-teal-50 border border-teal-900/5 px-4 py-3"><p className="text-xs font-bold uppercase tracking-wide text-teal-700">Trip preview</p><div className="mt-1 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-teal-950"><strong>{previewPlace}</strong><span>{form.days} days</span><span>{form.travelers} travelers</span><span>₹{Number(form.budget||0).toLocaleString('en-IN')}</span><span className="capitalize">{form.pace} pace</span></div></div>
    <button className="btn btn-accent md:col-span-2 !py-3" disabled={loading}>{loading?'Generating with AI...':'Generate Itinerary'}</button>
  </form>
  {!user && <p className="text-sm text-amber-600 mt-2">Login required to generate & save itineraries.</p>}
  {result && <div className="mt-6 space-y-4"><div className="card"><h2 className="font-bold">Trip Summary</h2><p className="text-sm mt-1">{result.summary}</p><p className="text-xs text-slate-500">Generated by: {result.generatedBy}</p>{result.tips?.map((t,i)=><p key={i} className="text-sm flex items-center gap-2"><AppIcon name="bulb" />{t}</p>)}</div>
  <BudgetChart breakdown={result.budgetBreakdown}/>{points.length>0 && <MapView points={points}/>}
  {(result.days||[]).map(d=><ItineraryDay key={d.day} day={d}/>)}</div>}
  </div>);
}
