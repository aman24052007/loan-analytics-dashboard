import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ShieldCheck } from 'lucide-react';

export default function Navbar() {
  const navigate = useNavigate();
  const token = localStorage.getItem('token');
  const email = localStorage.getItem('email');

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('email');
    navigate('/login');
  };

  return (
    <nav className="sticky top-0 z-40 bg-white/70 backdrop-blur-xl border-b border-white/50 shadow-sm p-4 px-6 md:px-12 flex justify-between items-center transition-all">
      <div className="flex items-center gap-3">
        <div className="p-2 bg-gradient-to-br from-blue-600 to-indigo-600 rounded-xl shadow-lg shadow-blue-500/20">
          <ShieldCheck className="w-6 h-6 text-white" />
        </div>
        <Link to="/" className="text-2xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-blue-900 to-indigo-800 tracking-tight hover:opacity-80 transition-opacity">
          LoanAnalytics
        </Link>
      </div>
      
      <div className="flex gap-6 items-center">
        {token ? (
          <>
            <span className="text-sm text-slate-600 font-medium hidden md:block">Hi, {email?.split('@')[0]}</span>
            <button 
              onClick={handleLogout}
              className="bg-red-50/80 backdrop-blur-sm border border-red-100 text-red-600 hover:bg-red-100 hover:text-red-700 px-5 py-2 rounded-xl text-sm font-semibold transition-all shadow-sm hover:shadow"
            >
              Logout
            </button>
          </>
        ) : (
          <>
            <Link to="/login" className="text-slate-600 hover:text-blue-600 text-sm font-semibold transition-colors">Login</Link>
            <Link to="/register" className="bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white shadow-md hover:shadow-lg px-6 py-2 rounded-xl text-sm font-semibold transition-all transform hover:-translate-y-0.5">
              Register
            </Link>
          </>
        )}
      </div>
    </nav>
  );
}
