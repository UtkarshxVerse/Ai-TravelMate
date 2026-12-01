import {createContext,useContext,useState,useEffect} from 'react';
import api from '../api/client';
const Ctx=createContext(null);
export function AuthProvider({children}){const [user,setUser]=useState(()=>{try{return JSON.parse(localStorage.getItem('tm_user'));}catch{return null;}});
const login=async(email,password)=>{const {data}=await api.post('/auth/login',{email,password}); localStorage.setItem('tm_token',data.token); localStorage.setItem('tm_user',JSON.stringify(data)); setUser(data); return data;};
const register=async(payload)=>{const {data}=await api.post('/auth/register',payload); localStorage.setItem('tm_token',data.token); localStorage.setItem('tm_user',JSON.stringify(data)); setUser(data); return data;};
const logout=()=>{localStorage.removeItem('tm_token'); localStorage.removeItem('tm_user'); setUser(null);};
return <Ctx.Provider value={{user,login,register,logout}}>{children}</Ctx.Provider>;}
export const useAuth=()=>useContext(Ctx);
