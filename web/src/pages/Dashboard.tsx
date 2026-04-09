import React, { useEffect, useMemo, useState } from 'react';
import axios from 'axios';
import FullCalendar from '@fullcalendar/react';
import dayGridPlugin from '@fullcalendar/daygrid';
import timeGridPlugin from '@fullcalendar/timegrid';

const API = import.meta.env.VITE_API_URL || 'http://localhost:4000';

export default function Dashboard({ onLogout }:{ onLogout:()=>void }){
  const token = localStorage.getItem('token')!;
  const api = useMemo(()=> axios.create({ baseURL: API, headers: { Authorization: `Bearer ${token}` } }), [token]);
  const [events, setEvents] = useState<any[]>([]);
  const [title,setTitle]=useState('Evento');
  const [resource,setResource]=useState('Salão de Festas');
  const [start,setStart]=useState('');
  const [end,setEnd]=useState('');
  const [msg,setMsg]=useState('');

  const load = async ()=>{
    const { data } = await axios.get(`${API}/bookings`);
    setEvents(data.map((b:any)=>({ title: `${b.title} (${b.resource.name})`, start: b.start, end: b.end })));
  }
  useEffect(()=>{ load(); },[]);

  const create = async (e:any)=>{
    e.preventDefault();
    setMsg('');
    try {
      await api.post('/bookings', { resourceName: resource, title, start, end });
      setTitle('Evento'); setStart(''); setEnd('');
      await load();
      setMsg('Reserva criada!');
    } catch(e:any){
      setMsg(e?.response?.data?.error || 'Erro ao criar');
    }
  }

  return (
    <div style={{display:'grid', gridTemplateColumns:'1fr 320px', gap:16, padding:16, fontFamily:'sans-serif'}}>
      <div>
        <h2>Calendário</h2>
        <FullCalendar plugins={[dayGridPlugin, timeGridPlugin]} initialView="dayGridMonth" events={events} height={'80vh'} />
      </div>
      <div>
        <div style={{display:'flex', justifyContent:'space-between', alignItems:'center'}}>
          <h3>Novo agendamento</h3>
          <button onClick={onLogout}>Sair</button>
        </div>
        <form onSubmit={create} style={{display:'grid', gap:8}}>
          <label>Título<input value={title} onChange={e=>setTitle(e.target.value)} /></label>
          <label>Recurso
            <select value={resource} onChange={e=>setResource(e.target.value)}>
              <option>Salão de Festas</option>
              <option>Churrasqueira</option>
            </select>
          </label>
          <label>Início <input type="datetime-local" value={start} onChange={e=>setStart(e.target.value)} /></label>
          <label>Fim <input type="datetime-local" value={end} onChange={e=>setEnd(e.target.value)} /></label>
          <button>Criar</button>
          {msg && <small>{msg}</small>}
        </form>
        <hr />
        <Regulation api={api} />
        <hr />
        <Parking api={api} />
      </div>
    </div>
  )
}

function Regulation({ api }:{ api:any }){
  const [content,setContent]=useState(''); const [loading,setLoading]=useState(true);
  const [newContent,setNewContent]=useState('');
  useEffect(()=>{ (async()=>{
    const { data } = await axios.get(`${API}/regulation`);
    setContent(data?.content || ''); setLoading(false);
  })(); },[]);

  const update = async ()=>{
    try{
      const { data } = await api.post('/regulation', { content: newContent });
      setContent(data.content); setNewContent('');
    }catch(e:any){ alert('Apenas o síndico pode atualizar.'); }
  }

  if (loading) return <div>Carregando regulamento...</div>;
  return (
    <div>
      <h3>Regulamento</h3>
      <div style={{whiteSpace:'pre-wrap', background:'#f6f6f6', padding:8, borderRadius:6}}>{content || 'Sem conteúdo.'}</div>
      <textarea placeholder='Atualizar regulamento (síndico)' value={newContent} onChange={e=>setNewContent(e.target.value)} style={{width:'100%', height:100, marginTop:8}} />
      <button onClick={update}>Salvar</button>
    </div>
  );
}

function Parking({ api }:{ api:any }){
  const [spots,setSpots]=useState<any[]>([]);
  const [number,setNumber]=useState(''); const [contact,setContact]=useState('');
  const load = async ()=>{
    const { data } = await axios.get(`${API}/parking`);
    setSpots(data);
  }
  useEffect(()=>{ load(); },[]);

  const create = async ()=>{
    try { await api.post('/parking', { number, contact }); setNumber(''); setContact(''); load(); }
    catch(e:any){ alert(e?.response?.data?.error || 'Erro'); }
  }

  return (
    <div>
      <h3>Vagas de garagem (disponíveis)</h3>
      <ul>
        {spots.map((s:any)=>(<li key={s.id}>Vaga {s.number} — contato: {s.contact}</li>))}
      </ul>
      <div style={{display:'grid', gap:8}}>
        <input placeholder='Número da vaga' value={number} onChange={e=>setNumber(e.target.value)} />
        <input placeholder='Contato' value={contact} onChange={e=>setContact(e.target.value)} />
        <button onClick={create}>Anunciar vaga</button>
      </div>
    </div>
  )
}
