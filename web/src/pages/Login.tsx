import React, { useState } from 'react';
import axios from 'axios';

const API = import.meta.env.VITE_API_URL || 'http://localhost:4000';

export default function Login({ onLogin }:{ onLogin:(t:string)=>void }){
  const [email,setEmail]=useState('admin@sigec.local');
  const [password,setPassword]=useState('admin123');
  const [loading,setLoading]=useState(false);
  const [error,setError]=useState('');

  const submit = async (e:any)=>{
    e.preventDefault();
    setLoading(true); setError('');
    try {
      const { data } = await axios.post(`${API}/auth/login`, { email, password });
      onLogin(data.token);
    } catch (e:any) {
      setError('Falha no login');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div style={{display:'grid', placeItems:'center', height:'100vh', fontFamily:'sans-serif'}}>
      <form onSubmit={submit} style={{display:'grid', gap:12, width:320}}>
        <h2>SIGEC — Login</h2>
        <input placeholder='Email' value={email} onChange={e=>setEmail(e.target.value)} />
        <input placeholder='Senha' type='password' value={password} onChange={e=>setPassword(e.target.value)} />
        <button disabled={loading}>{loading?'Entrando...':'Entrar'}</button>
        {error && <small style={{color:'red'}}>{error}</small>}
      </form>
    </div>
  );
}
