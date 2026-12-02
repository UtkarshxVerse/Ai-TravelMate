import {useEffect,useState} from 'react';
import {useSearchParams,useNavigate} from 'react-router-dom';
import api, {destinationsApi} from '../api/client';
import DestinationCard from '../components/DestinationCard.jsx';
import AppIcon from '../components/AppIcon.jsx';

export default function Explore(){
  const [params]=useSearchParams(); const nav=useNavigate();
  const [q,setQ]=useState(params.get('q')||''); const [list,setList]=useState([]);
  const [worldwide,setWorldwide]=useState([]); const [mode,setMode]=useState('all');
  const [searching,setSearching]=useState(false); const [resolving,setResolving]=useState('');

  const loadAll=()=>{ setWorldwide([]); api.get('/destinations').then(r=>setList(r.data.map(d=>({destination:d})))); };
  useEffect(()=>{ if(q){ doSearch(); } else loadAll(); },[]);

  // Search featured destinations (semantic) AND the whole world at the same time.
  // Seeded destinations are just featured examples — any place on Earth can appear below.
  const doSearch=async(e)=>{
    e?.preventDefault(); if(!q.trim()){ loadAll(); return; }
    setMode('search'); setSearching(true);
    try{
      const [sem, world]=await Promise.allSettled([destinationsApi.semantic(q), destinationsApi.worldwide(q)]);
      if(sem.status==='fulfilled') setList(sem.value.data.results||[]);
      // Semantic endpoint may already include worldwide fallback — dedupe by name.
      const seen=new Set((sem.status==='fulfilled'?(sem.value.data.results||[]):[]).map(r=>((r.destination||r).name||'').toLowerCase()));
      if(world.status==='fulfilled') setWorldwide((world.value.data.results||[]).filter(p=>!seen.has(p.name.toLowerCase())));
    } finally{ setSearching(false); }
  };
  const doRecommend=async()=>{ setMode('recommend'); setWorldwide([]); const r=await destinationsApi.recommend({interests:'beach,food,culture'}); setList(r.data); };

  // Resolve a worldwide place -> real Destination doc, then plan / view it like any seeded place.
  const planPlace=async(place)=>{ setResolving(place.placeId||place.name); try{ const r=await destinationsApi.resolve({place}); nav(`/planner?destination=${r.data._id}`); }catch(err){ alert(err.response?.data?.message||err.message); } finally{ setResolving(''); } };
  const viewPlace=async(place)=>{ setResolving(place.placeId||place.name); try{ const r=await destinationsApi.resolve({place}); nav(`/destination/${r.data._id}`); }catch(err){ alert(err.response?.data?.message||err.message); } finally{ setResolving(''); } };

  return (<div className="page-wrap">
    <p className="section-eyebrow">Explore</p><h1 className="section-title mt-1.5 mb-2">Where in the world?</h1>
    <p className="text-slate-500 mb-4">Search <b>any place in the entire world</b> — Kyoto, Reykjavik, Cape Town, Queenstown, or your hometown. Featured destinations are just examples; worldwide results (© OpenStreetMap) appear below every search. Semantic search also understands meaning — try "romantic hill station".</p>
    <form onSubmit={doSearch} className="card !p-4 flex flex-col sm:flex-row gap-2 mb-3 shadow-card">
      <input className="input" placeholder="Search any place in the world, or describe a trip..." value={q} onChange={e=>setQ(e.target.value)}/>
      <button className="btn whitespace-nowrap inline-flex items-center gap-2" disabled={searching}>{searching?'Searching...':<><AppIcon name="world" className="h-4 w-4" />Search worldwide</>}</button>
      <button type="button" onClick={doRecommend} className="btn btn-accent">Recommend for me</button>
      <button type="button" onClick={()=>{setQ('');setMode('all');loadAll();}} className="btn btn-outline">Featured</button>
    </form>
    <p className="text-xs text-slate-400 mb-4">Mode: {mode} • {list.length} featured result(s){worldwide.length?` • ${worldwide.length} worldwide result(s)`:''}</p>

    <div className="grid md:grid-cols-3 gap-4">{list.map((item,i)=>{ const d=item.destination||item; return <DestinationCard key={d._id||d.placeId||i} d={d} score={item.score} reasons={item.reasons}/>; })}</div>

    {worldwide.length>0 && <section className="mt-10">
      <h2 className="text-2xl font-bold mb-1 flex items-center gap-2"><AppIcon name="world" />Worldwide results</h2>
      <p className="text-sm text-slate-500 mb-4">Real places from OpenStreetMap — not limited to our featured list. Add one to start planning a trip there.</p>
      <div className="grid md:grid-cols-3 gap-4">{worldwide.map((p,i)=>(
        <div key={p.placeId||i} className="card card-hover">
          <div className="flex justify-between gap-2"><h3 className="font-bold">{p.name}</h3><span className="text-xs bg-cyan-50 text-cyan-700 px-2 py-1 rounded-full h-fit">worldwide</span></div>
          <p className="text-sm text-slate-500 mt-1">{p.displayName||`${p.name}, ${p.country}`}</p>
          <p className="text-xs text-slate-400 mt-1 inline-flex items-center gap-1"><AppIcon name="pin" className="h-3.5 w-3.5" />{p.lat?.toFixed(4)}, {p.lng?.toFixed(4)}{p.region?` • ${p.region}`:''}</p>
          <div className="flex gap-2 mt-3">
            <button className="btn text-sm inline-flex items-center gap-1" disabled={resolving===(p.placeId||p.name)} onClick={()=>planPlace(p)}>{resolving===(p.placeId||p.name)?'Adding...':<><AppIcon name="plus" className="h-4 w-4" />Plan trip here</>}</button>
            <button className="btn btn-outline text-sm" disabled={resolving===(p.placeId||p.name)} onClick={()=>viewPlace(p)}>View</button>
          </div>
        </div>))}
      </div>
    </section>}
  </div>);
}
