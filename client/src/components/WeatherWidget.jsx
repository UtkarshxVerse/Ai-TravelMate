import {useEffect,useState} from 'react';
import api from '../api/client';
import AppIcon from './AppIcon.jsx';
export default function WeatherWidget({destinationId}){
  const [data,setData]=useState(null);
  useEffect(()=>{ if(destinationId) api.get(`/weather/${destinationId}`).then(r=>setData(r.data)).catch(()=>{}); },[destinationId]);
  if(!data) return <div className="card flex items-center gap-2"><AppIcon name="weather" />Weather loads when a destination is selected (mock service).</div>;
  return (<div className="card"><h3 className="font-bold mb-2 flex items-center gap-2"><AppIcon name="weather" />Weather-aware forecast — {data.destination.name}</h3>
  <div className="grid grid-cols-2 md:grid-cols-5 gap-2">{data.forecast.map(f=><div key={f.day} className="bg-teal-50 rounded-xl p-2 text-center text-sm"><div className="font-semibold">Day {f.day}</div><div>{f.condition}</div><div>{f.tempC}°C</div><div className="text-xs text-slate-500">{f.advice}</div></div>)}</div>
  {data.tips?.length>0 && <p className="text-sm text-amber-600 mt-2">{data.tips.map(t=>t.message).join(' • ')}</p>}</div>);
}
