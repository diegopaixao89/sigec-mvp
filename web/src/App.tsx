import React, { useEffect, useState } from 'react';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';

export default function App(){
  const [token, setToken] = useState<string | null>(localStorage.getItem('token'));
  useEffect(()=>{
    if (token) localStorage.setItem('token', token);
  },[token]);
  if (!token) return <Login onLogin={setToken} />;
  return <Dashboard onLogout={()=>{ localStorage.removeItem('token'); setToken(null); }} />;
}
