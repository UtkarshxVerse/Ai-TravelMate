import { Routes, Route, Navigate, Link } from 'react-router-dom';
import Navbar, { Logo } from './components/Navbar.jsx';
import ScrollToTop from './components/ScrollToTop.jsx';
import Home from './pages/Home.jsx';
import Explore from './pages/Explore.jsx';
import Services from './pages/Services.jsx';
import About from './pages/About.jsx';
import DestinationDetail from './pages/DestinationDetail.jsx';
import Planner from './pages/Planner.jsx';
import MyTrips from './pages/MyTrips.jsx';
import TripDetail from './pages/TripDetail.jsx';
import TripExpenses from './pages/TripExpenses.jsx';
import Hotels from './pages/Hotels.jsx';
import Flights from './pages/Flights.jsx';
import Reviews from './pages/Reviews.jsx';
import Login from './pages/Login.jsx';
import Register from './pages/Register.jsx';
import { useAuth } from './context/AuthContext.jsx';

function Protected({ children }) {
  const { user } = useAuth();
  return user ? children : <Navigate to="/login" replace />;
}

function Footer() {
  const col = 'text-sm text-teal-100/70 hover:text-white transition-colors';
  return (
    <footer className="bg-teal-950 text-white mt-4">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12 grid gap-10 sm:grid-cols-2 md:grid-cols-5">
        <div className="sm:col-span-2">
          <Logo light />
          <p className="text-sm text-teal-100/70 mt-4 max-w-sm">Day-by-day itineraries for any place on Earth — planned around your budget, your pace and the people you're travelling with.</p>
          {/* TODO (site owner): replace with the real support email / phone before going live. */}
          <p className="text-sm text-teal-100/50 mt-4">Support email: add your real contact email here before launch.</p>
        </div>
        <div>
          <h3 className="font-bold text-sm uppercase tracking-wider text-amber-400 mb-3">Explore</h3>
          <ul className="space-y-2">
            <li><Link className={col} to="/explore">Explore places</Link></li>
            <li><Link className={col} to="/explore">Popular destinations</Link></li>
            <li><Link className={col} to="/planner">AI Planner</Link></li>
            <li><Link className={col} to="/hotels">Hotels & stays</Link></li>
            <li><Link className={col} to="/flights">Flight search</Link></li>
            <li><Link className={col} to="/trips">My Trips</Link></li>
          </ul>
        </div>
        <div>
          <h3 className="font-bold text-sm uppercase tracking-wider text-amber-400 mb-3">Services</h3>
          <ul className="space-y-2">
            <li><Link className={col} to="/services">All services</Link></li>
            <li><Link className={col} to="/planner">AI itinerary planning</Link></li>
            <li><Link className={col} to="/planner">Budget planning</Link></li>
            <li><Link className={col} to="/trips">Group trips & splitting</Link></li>
            <li><Link className={col} to="/hotels">Hotel recommendations</Link></li>
            <li><Link className={col} to="/flights">Flight booking search</Link></li>
            <li><Link className={col} to="/reviews">Reviews & ratings</Link></li>
          </ul>
        </div>
        <div>
          <h3 className="font-bold text-sm uppercase tracking-wider text-amber-400 mb-3">Company</h3>
          <ul className="space-y-2">
            <li><Link className={col} to="/about">About Us</Link></li>
            <li><Link className={col} to="/services">Our services</Link></li>
            <li><Link className={col} to="/reviews">Community reviews</Link></li>
            <li><Link className={col} to="/login">Log in</Link></li>
          </ul>
        </div>
      </div>
      <div className="border-t border-white/10">
        <p className="max-w-7xl mx-auto px-4 sm:px-6 py-5 text-xs text-teal-100/50">© {new Date().getFullYear()} AI TravelMate — built on the MERN stack. Map data © OpenStreetMap contributors; place photos via Wikimedia.</p>
      </div>
    </footer>
  );
}

export default function App() {
  return (
    <div className="min-h-screen flex flex-col">
      <ScrollToTop />
      <Navbar />
      <main className="flex-1 w-full">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/explore" element={<Explore />} />
          <Route path="/services" element={<Services />} />
          <Route path="/about" element={<About />} />
          <Route path="/destination/:id" element={<DestinationDetail />} />
          <Route path="/planner" element={<Planner />} />
          <Route path="/hotels" element={<Hotels />} />
          <Route path="/flights" element={<Flights />} />
          <Route path="/reviews" element={<Reviews />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/trips" element={<Protected><MyTrips /></Protected>} />
          <Route path="/trips/:id" element={<Protected><TripDetail /></Protected>} />
          <Route path="/expenses" element={<Protected><TripExpenses /></Protected>} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>
      <Footer />
    </div>
  );
}
