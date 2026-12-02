import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';

// TravelMate wordmark: an original paper-plane mark in a vivid-green rounded tile.
export function Logo({ light = false }) {
  return (
    <Link to="/" className="flex items-center gap-2.5 shrink-0" aria-label="TravelMate home">
      <span className="w-9 h-9 rounded-xl bg-gradient-to-br from-teal-500 to-teal-800 text-white flex items-center justify-center shadow-soft">
        <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M21.9 2.1a1 1 0 0 0-1.1-.3L2.4 9.3a1 1 0 0 0 .1 1.9l6.6 2.2 2.2 6.6a1 1 0 0 0 1.8.2l3-3.4 4.1 3.4a1 1 0 0 0 1.6-.7l1.4-16.3a1 1 0 0 0-.3-1.1ZM10.6 12.3l7.9-6.6-5.3 7.5-1.5 3.5-1.1-4.4Z"/></svg>
      </span>
      <span className={`leading-none ${light ? 'text-white' : 'text-teal-950'}`}>
        <span className="block font-extrabold text-lg tracking-tight">TravelMate</span>
        <span className={`block text-[10px] font-bold uppercase tracking-[0.22em] ${light ? 'text-teal-200' : 'text-teal-600'}`}>AI trip studio</span>
      </span>
    </Link>
  );
}

const LINKS = [
  { to: '/explore', label: 'Explore' },
  { to: '/planner', label: 'AI Planner' },
  { to: '/trips', label: 'My Trips' },
  { to: '/expenses', label: 'Trip Expenses' },
  { to: '/hotels', label: 'Hotels' },
  { to: '/flights', label: 'Flights' },
  { to: '/reviews', label: 'Reviews' },
  { to: '/about', label: 'About Us' },
  { to: '/services', label: 'Services' },
];

export default function Navbar() {
  const { user, logout } = useAuth(); const nav = useNavigate();
  const [open, setOpen] = useState(false);
  const linkCls = ({ isActive }) =>
    `px-3.5 py-2 rounded-full text-sm font-semibold transition-colors ${isActive ? 'bg-teal-50 text-teal-800' : 'text-slate-600 hover:text-teal-800 hover:bg-teal-50/70'}`;
  return (
    <header className="sticky top-0 z-50 bg-white/85 backdrop-blur-md border-b border-teal-900/5">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 h-[68px] flex items-center gap-4">
        <Logo />
        <nav className="hidden lg:flex items-center gap-1 mx-auto" aria-label="Main">
          {LINKS.map((l) => <NavLink key={l.to} to={l.to} className={linkCls}>{l.label}</NavLink>)}
        </nav>
        <div className="ml-auto lg:ml-0 flex items-center gap-2">
          {user ? (
            <>
              <span className="hidden md:inline text-sm text-slate-500">Hi, <b className="text-teal-950">{user.name}</b></span>
              <Link to="/planner" className="btn btn-accent hidden sm:inline-flex">Plan a trip</Link>
              <button className="btn btn-outline" onClick={() => { logout(); nav('/'); }}>Logout</button>
            </>
          ) : (
            <>
              <Link className="btn btn-ghost hidden sm:inline-flex" to="/login">Log in</Link>
              <Link className="btn btn-accent" to="/register">Get started</Link>
            </>
          )}
          <button type="button" className="lg:hidden w-10 h-10 rounded-full hover:bg-teal-50 flex items-center justify-center text-teal-900"
            aria-label="Toggle menu" aria-expanded={open} onClick={() => setOpen(!open)}>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round"><path d={open ? 'M6 6l12 12M18 6L6 18' : 'M4 7h16M4 12h16M4 17h16'} /></svg>
          </button>
        </div>
      </div>
      {open && (
        <nav className="lg:hidden border-t border-teal-900/5 bg-white px-4 py-3 flex flex-col gap-1" aria-label="Mobile">
          {LINKS.map((l) => <NavLink key={l.to} to={l.to} className={linkCls} onClick={() => setOpen(false)}>{l.label}</NavLink>)}
          {!user && <Link to="/login" className={linkCls({ isActive: false })} onClick={() => setOpen(false)}>Log in</Link>}
        </nav>
      )}
    </header>
  );
}
