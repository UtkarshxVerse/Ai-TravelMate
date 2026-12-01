import {useState} from 'react';
import {useNavigate,Link} from 'react-router-dom';
import {useAuth} from '../context/AuthContext.jsx';
export default function Login(){ const {login}=useAuth(); const nav=useNavigate(); const [f,setF]=useState({email:'demo@travelmate.ai',password:'password123'}); const [err,setErr]=useState('');
  const submit=async e=>{ e.preventDefault(); try{ await login(f.email,f.password); nav('/trips'); }catch(x){ setErr(x.response?.data?.message||x.message);} };
  return (<div className="max-w-md mx-auto px-4 py-12 md:py-20 w-full"><form onSubmit={submit} className="card !p-7 space-y-4 shadow-card"><h1 className="text-2xl font-extrabold text-teal-950">Welcome back</h1>{err && <p className="text-rose-600 text-sm">{err}</p>}<input className="input" placeholder="Email" value={f.email} onChange={e=>setF({...f,email:e.target.value})}/><input className="input" type="password" placeholder="Password" value={f.password} onChange={e=>setF({...f,password:e.target.value})}/><button className="btn w-full">Login</button><p className="text-sm">No account? <Link className="text-teal-600" to="/register">Register</Link> • Demo seeded user prefilled.</p></form></div>); }
