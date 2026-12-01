import {useCallback,useEffect,useState} from 'react';
import api from '../api/client';
import HotelCard from '../components/HotelCard.jsx';
export default function Hotels(){
  const [list,setList]=useState([]);
  const [loading,setLoading]=useState(true);
  const [error,setError]=useState('');
  const [recommended,setRecommended]=useState(false);
  const load=useCallback(async(recommend=false)=>{
    setLoading(true);setError('');setRecommended(recommend);
    try{const {data}=await api.get('/hotels',{params:recommend?{recommend:'true',budgetPerNight:4000}:{}});setList(data);}
    catch(e){setError(e.response?.data?.message||'Could not load stays. Please try again.');}
    finally{setLoading(false);}
  },[]);
  useEffect(()=>{load();},[load]);
  return (<div className="page-wrap">
    <div className="rounded-[2rem] bg-gradient-to-br from-teal-950 via-teal-900 to-teal-700 px-6 py-8 md:px-10 md:py-11 text-white shadow-lift">
      <p className="text-xs font-bold uppercase tracking-[0.18em] text-teal-200">Your trip, your kind of stay</p>
      <div className="mt-2 flex flex-wrap items-end justify-between gap-5">
        <div><h1 className="text-3xl md:text-4xl font-extrabold tracking-tight">Hotels &amp; stays</h1><p className="mt-2 max-w-xl text-sm md:text-base text-white/75">Browse places to stay and find traveller reviews before you book.</p></div>
        <button className="btn !bg-white !text-teal-900 hover:!bg-teal-50" onClick={()=>load(!recommended)}>{recommended?'Show all stays':'AI picks under ₹4000/night'}</button>
      </div>
    </div>
    {error&&<p className="mt-5 rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700" role="alert">{error}</p>}
    {loading?<p className="py-12 text-center text-slate-500">Finding stays…</p>:list.length?
      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5 mt-7">{list.map((h,i)=><HotelCard key={h.hotel?._id||h._id||i} h={h}/>)}</div>:
      !error&&<div className="card mt-7 py-12 text-center"><h2 className="font-bold text-teal-950">No stays to show yet</h2><p className="mt-1 text-sm text-slate-500">Try all stays or check back later.</p><button className="btn btn-outline mt-4" onClick={()=>load(false)}>Show all stays</button></div>}
  </div>);
}
