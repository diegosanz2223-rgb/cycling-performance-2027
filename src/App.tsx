import { FormEvent, useEffect, useMemo, useState } from "react";
import { Activity, Bike, CalendarDays, ChartNoAxesCombined, Dumbbell, LogOut, Plus, Settings, Timer, Weight } from "lucide-react";
import { isSupabaseConfigured, supabase } from "./lib/supabase";

type Tab = "today" | "calendar" | "stats" | "profile";
type Profile = { id: string; display_name: string | null; age: number | null; weight_kg: number | null; height_cm: number | null; cycling_level: string; primary_goal: string; static_bike_model: string | null };
type Workout = { id: string; scheduled_for: string; title: string; sport: string; description: string | null; duration_minutes: number | null; target_rpe: number | null; status: string };
const initialWeek = [
  { day: "LUN", offset: 0, name: "Descanso", detail: "Recuperación y movilidad", sport: "rest", duration: 0 },
  { day: "MAR", offset: 1, name: "Bici de calidad + torso", detail: "3 × 8 min a RPE 6–7 + fuerza de torso", sport: "cycling", duration: 90 },
  { day: "MIÉ", offset: 2, name: "Fuerza de piernas", detail: "Sentadilla, peso muerto rumano, prensa y core", sport: "strength", duration: 65 },
  { day: "JUE", offset: 3, name: "Resistencia aeróbica", detail: "Rodaje constante a RPE 3–4", sport: "cycling", duration: 70 },
  { day: "VIE", offset: 4, name: "Fuerza de torso", detail: "Empuje, tracción y trabajo complementario", sport: "strength", duration: 80 },
  { day: "SÁB", offset: 5, name: "Fondo", detail: "Base aeróbica cómoda a RPE 3–4", sport: "cycling", duration: 120 },
  { day: "DOM", offset: 6, name: "Descanso", detail: "Recuperación completa", sport: "rest", duration: 0 }
];
const exercises = [
  { name: "Sentadilla", sets: "2 × 8–10", note: "Deja 2–3 repeticiones en reserva" },
  { name: "Peso muerto rumano", sets: "2 × 10", note: "Controla la bajada" },
  { name: "Prensa", sets: "2 × 10–12", note: "Recorrido cómodo" },
  { name: "Curl femoral", sets: "2 × 12", note: "Movimiento controlado" },
  { name: "Gemelos", sets: "2 × 15", note: "Pausa arriba" },
  { name: "Plancha", sets: "2 × 40 s", note: "Mantén el tronco estable" }
];
const todayISO = () => new Date().toISOString().slice(0,10);

function AuthScreen() {
  const [email,setEmail] = useState(""); const [password,setPassword] = useState("");
  const [name,setName] = useState(""); const [mode,setMode] = useState<"login"|"signup">("signup");
  const [error,setError] = useState(""); const [busy,setBusy] = useState(false); const [notice,setNotice] = useState("");
  async function submit(e: FormEvent) {
    e.preventDefault(); if (!supabase) return; setBusy(true); setError(""); setNotice("");
    const result = mode === "signup"
      ? await supabase.auth.signUp({email,password,options:{data:{full_name:name}}})
      : await supabase.auth.signInWithPassword({email,password});
    setBusy(false);
    if (result.error) { setError(result.error.message); return; }
    if (mode === "signup" && !result.data.session) setNotice("Cuenta creada. Revisa tu correo para confirmar el registro y después inicia sesión.");
  }
  return <main className="auth-wrap"><div className="auth-card"><div className="brand auth-brand"><div className="brand-mark"><Bike size={22}/></div><div><strong>CYCLING</strong><span>COACH</span></div></div><p className="eyebrow">TU ENTRENADOR PERSONAL</p><h1>{mode==="signup"?"Crea tu cuenta":"Bienvenido de nuevo"}</h1><p className="muted">Tus entrenamientos y estadísticas sincronizados en todos tus dispositivos.</p><form onSubmit={submit} className="auth-form">{mode==="signup"&&<label>Nombre<input value={name} onChange={e=>setName(e.target.value)} required placeholder="Tu nombre"/></label>}<label>Correo electrónico<input type="email" value={email} onChange={e=>setEmail(e.target.value)} required placeholder="tu@email.com"/></label><label>Contraseña<input type="password" value={password} onChange={e=>setPassword(e.target.value)} required minLength={8} placeholder="Mínimo 8 caracteres"/></label>{error&&<p className="error">{error}</p>}{notice&&<p className="notice">{notice}</p>}<button className="primary-button full" disabled={busy}>{busy?"Un momento…":mode==="signup"?"Crear cuenta":"Iniciar sesión"}</button></form><button className="text-button" onClick={()=>{setMode(mode==="signup"?"login":"signup");setError("");setNotice("");}}>{mode==="signup"?"Ya tengo cuenta · Iniciar sesión":"Crear una cuenta nueva"}</button></div></main>;
}

function App() {
  const [tab,setTab] = useState<Tab>("today");
  const [session,setSession] = useState<any>(null);
  const [profile,setProfile] = useState<Profile|null>(null);
  const [workouts,setWorkouts] = useState<Workout[]>([]);
  const [logs,setLogs] = useState<any[]>([]);
  const [done,setDone] = useState<string[]>([]);
  const [feedback,setFeedback] = useState("");
  const [fatigue,setFatigue] = useState("normal");
  const [busy,setBusy] = useState(false);
  const [message,setMessage] = useState("");
  const [weight,setWeight] = useState("80");
  const [height,setHeight] = useState("181");
  const [bikeModel,setBikeModel] = useState("Desconocida");

  useEffect(()=>{ if(!supabase) return; supabase.auth.getSession().then(({data})=>setSession(data.session)); const {data:{subscription}}=supabase.auth.onAuthStateChange((_event,next)=>setSession(next)); return ()=>subscription.unsubscribe(); },[]);
  useEffect(()=>{ if(session?.user) void loadData(); },[session?.user?.id]);
  async function loadData() {
    if(!supabase||!session?.user) return;
    const uid=session.user.id;
    const [p,w,l]=await Promise.all([
      supabase.from("profiles").select("*").eq("id",uid).maybeSingle(),
      supabase.from("workouts").select("*").eq("user_id",uid).order("scheduled_for"),
      supabase.from("workout_logs").select("*").eq("user_id",uid).order("performed_at",{ascending:false}).limit(100)
    ]);
    if(p.data){setProfile(p.data);setWeight(String(p.data.weight_kg??80));setHeight(String(p.data.height_cm??181));setBikeModel(p.data.static_bike_model??"Desconocida");}
    if(w.data)setWorkouts(w.data); if(l.data)setLogs(l.data);
  }
  const weekStart = useMemo(()=>{const d=new Date();d.setDate(d.getDate()-((d.getDay()+6)%7));d.setHours(12,0,0,0);return d;},[]);
  const week = initialWeek.map(item=>{const d=new Date(weekStart);d.setDate(d.getDate()+item.offset);return {...item,date:d.toISOString().slice(0,10)};});
  const todayWorkout = workouts.find(w=>w.scheduled_for===todayISO());
  const todayPlan = week.find(w=>w.date===todayISO()) ?? week[0];
  const todayTitle = todayWorkout?.title ?? todayPlan.name;
  const todaySport = todayWorkout?.sport ?? todayPlan.sport;
  const todayDuration = todayWorkout?.duration_minutes ?? todayPlan.duration;
  const todayDetail = todayWorkout?.description ?? todayPlan.detail;
  const weekMinutes = week.reduce((a,b)=>a+b.duration,0);
  async function ensureWeek() {
    if(!supabase||!session?.user) return;
    const start=week[0].date, end=week[6].date;
    const {data}=await supabase.from("workouts").select("id").eq("user_id",session.user.id).gte("scheduled_for",start).lte("scheduled_for",end).limit(1);
    if(data?.length) return;
    const rows=week.map(w=>({user_id:session.user.id,scheduled_for:w.date,title:w.name,sport:w.sport,description:w.detail,duration_minutes:w.duration||null,target_rpe:w.sport==="cycling"?4:null,status:"planned"}));
    const {error}=await supabase.from("workouts").insert(rows);
    if(error)setMessage(error.message); else await loadData();
  }
  async function completeToday() {
    if(!supabase||!session?.user) return;
    setBusy(true);setMessage("");
    const {error}=await supabase.from("workout_logs").insert({user_id:session.user.id,workout_id:todayWorkout?.id??null,sport:todaySport==="rest"?"other":todaySport,duration_minutes:todayDuration||null,exercises:done.map(name=>({name,completed:true})),fatigue,notes:feedback||null});
    if(!error&&todayWorkout) await supabase.from("workouts").update({status:"completed"}).eq("id",todayWorkout.id);
    setBusy(false);setMessage(error?error.message:"Sesión guardada en tu historial.");if(!error){setFeedback("");await loadData();}
  }
  async function saveProfile(e:FormEvent) {
    e.preventDefault();if(!supabase||!session?.user)return;setBusy(true);
    const {error}=await supabase.from("profiles").upsert({id:session.user.id,display_name:session.user.user_metadata?.full_name??null,age:25,weight_kg:Number(weight),height_cm:Number(height),cycling_level:"intermediate",primary_goal:"balanced_cycling_strength",static_bike_model:bikeModel},{onConflict:"id"});
    if(!error){await supabase.from("body_metrics").upsert({user_id:session.user.id,measured_on:todayISO(),weight_kg:Number(weight)},{onConflict:"user_id,measured_on"});setMessage("Perfil actualizado.");await loadData();}else setMessage(error.message);setBusy(false);
  }
  async function saveFeedback(e:FormEvent) {
    e.preventDefault();if(!supabase||!session?.user||!feedback.trim())return;setBusy(true);
    const {error}=await supabase.from("coach_feedback").insert({user_id:session.user.id,workout_id:todayWorkout?.id??null,feedback:feedback.trim(),fatigue});
    setBusy(false);setMessage(error?error.message:"Feedback guardado.");if(!error)setFeedback("");
  }
  if(!isSupabaseConfigured) return <main className="auth-wrap"><div className="auth-card"><h1>Conecta Supabase</h1><p className="muted">Añade VITE_SUPABASE_URL y VITE_SUPABASE_ANON_KEY a las variables de entorno de despliegue.</p></div></main>;
  if(!session) return <AuthScreen />;
  const nav = <><button className={tab==="today"?"nav-item active":"nav-item"} onClick={()=>setTab("today")}><Activity size={18}/> Hoy</button><button className={tab==="calendar"?"nav-item active":"nav-item"} onClick={()=>setTab("calendar")}><CalendarDays size={18}/> Calendario</button><button className={tab==="stats"?"nav-item active":"nav-item"} onClick={()=>setTab("stats")}><ChartNoAxesCombined size={18}/> Estadísticas</button><button className={tab==="profile"?"nav-item active":"nav-item"} onClick={()=>setTab("profile")}><Settings size={18}/> Mi perfil</button></>;
  return <div className="app-shell"><aside className="sidebar"><div className="brand"><div className="brand-mark"><Bike size={22}/></div><div><strong>CYCLING</strong><span>COACH</span></div></div><div className="side-label">ENTRENAMIENTO</div>{nav}<div className="sidebar-bottom"><div className="avatar">{profile?.weight_kg??"CC"}</div><div><strong>{profile?.display_name??session.user.email}</strong><span>Carretera · Fuerza</span></div><button className="icon-button" title="Cerrar sesión" onClick={()=>supabase?.auth.signOut()}><LogOut size={16}/></button></div></aside>
    <main className="main-content"><header className="topbar"><div className="mobile-brand"><Bike size={20}/> CYCLING COACH</div><span className="eyebrow">TU ENTRENAMIENTO, CON PROPÓSITO</span><div className="top-date">Temporada 2026–2027</div></header>
    {tab==="today"&&<section><div className="page-heading"><div><p className="eyebrow">TU PLAN DE HOY</p><h1>Construye tu progreso.</h1><p className="muted">Una sesión cada vez. Constancia antes que intensidad.</p></div><button className="secondary-button" onClick={ensureWeek}><Plus size={15}/> Añadir plan semanal</button></div>
    <div className="hero-card"><div className="hero-copy"><span className="pill"><span className="live-dot"/> SESIÓN PROGRAMADA</span><h2>{todayTitle}</h2><p>{todayDetail}</p><div className="hero-meta"><span><Timer size={16}/> {todayDuration||"Descanso"} {todayDuration?"min":""}</span><span>{todaySport==="cycling"?<Bike size={16}/>:<Dumbbell size={16}/>} {todaySport==="cycling"?"Ciclismo":todaySport==="strength"?"Gimnasio":"Recuperación"}</span></div></div><div className="hero-art"><div className="ring ring-one"></div><div className="ring ring-two"></div><Dumbbell size={76} strokeWidth={1.1}/></div></div>
    <div className="section-title"><div><p className="eyebrow">REGISTRO DE SESIÓN</p><h2>Ejercicios / bloques</h2></div><span className="progress-label">{done.length} marcados</span></div><div className="exercise-list">{exercises.map((x,i)=><button key={x.name} className={done.includes(x.name)?"exercise done":"exercise"} onClick={()=>setDone(v=>v.includes(x.name)?v.filter(n=>n!==x.name):[...v,x.name])}><span className="exercise-number">{done.includes(x.name)?"✓":String(i+1).padStart(2,"0")}</span><span className="exercise-info"><strong>{x.name}</strong><small>{x.note}</small></span><span className="exercise-sets">{x.sets}</span></button>)}</div>
    <div className="feedback-card"><div><p className="eyebrow">AL TERMINAR</p><h3>¿Cómo te has encontrado?</h3><p className="muted">Guarda la sesión y tu percepción de esfuerzo.</p></div><button className="primary-button" disabled={busy} onClick={completeToday}>Guardar sesión</button></div>
    <form className="feedback-form" onSubmit={saveFeedback}><label>Fatiga percibida<select value={fatigue} onChange={e=>setFatigue(e.target.value)}><option value="very_good">Muy bien</option><option value="normal">Normal</option><option value="tired">Cansado</option><option value="very_tired">Muy fatigado</option></select></label><label>Feedback para CYCLING COACH<textarea value={feedback} onChange={e=>setFeedback(e.target.value)} placeholder="Ej.: hoy he corrido 7 km, estoy cansado, he completado las series..." /></label><button className="primary-button" disabled={busy||!feedback.trim()}>Guardar feedback</button></form>{message&&<p className="notice">{message}</p>}</section>}
    {tab==="calendar"&&<section><div className="page-heading"><div><p className="eyebrow">PLANIFICACIÓN</p><h1>Tu semana.</h1><p className="muted">Ciclismo y fuerza con recuperación programada.</p></div><button className="secondary-button" onClick={ensureWeek}><Plus size={15}/> Guardar semana en calendario</button></div><div className="week-list">{week.map(w=>{const saved=workouts.find(x=>x.scheduled_for===w.date);return <div className="week-row" key={w.day}><span className="week-day">{w.day}</span><span className="week-icon">{w.sport==="cycling"?<Bike/>:w.sport==="strength"?<Dumbbell/>:<Activity/>}</span><span className="week-info"><strong>{saved?.title??w.name}</strong><small>{saved?.description??w.detail}</small></span><span className="week-duration">{w.duration?w.duration+" min":"—"}</span></div>})}</div>{message&&<p className="notice">{message}</p>}</section>}
    {tab==="stats"&&<section><div className="page-heading"><div><p className="eyebrow">DATOS Y TENDENCIAS</p><h1>Tu progreso.</h1><p className="muted">Estadísticas calculadas a partir de tus registros reales.</p></div></div><div className="stats-grid"><div className="stat-card"><span><Weight size={18}/> Peso actual</span><strong>{profile?.weight_kg??"—"} <small>kg</small></strong><em>Último dato de tu perfil</em></div><div className="stat-card"><span><Bike size={18}/> Ciclismo planificado</span><strong>{Math.floor(weekMinutes/60)} <small>h {weekMinutes%60} min</small></strong><em>Volumen semanal de referencia</em></div><div className="stat-card"><span><Dumbbell size={18}/> Sesiones registradas</span><strong>{logs.length}</strong><em>Entrenamientos guardados</em></div><div className="stat-card"><span><ChartNoAxesCombined size={18}/> Distancia registrada</span><strong>{logs.reduce((n,l)=>n+Number(l.distance_km??0),0).toFixed(1)} <small>km</small></strong><em>Acumulado de sesiones registradas</em></div></div><div className="empty-chart"><ChartNoAxesCombined size={32}/><strong>Historial conectado</strong><span>Los registros ya se guardan en Supabase. Los gráficos de evolución se añadirán en la siguiente iteración.</span></div></section>}
    {tab==="profile"&&<section><div className="page-heading"><div><p className="eyebrow">TU PUNTO DE PARTIDA</p><h1>Mi perfil.</h1><p className="muted">Tus datos se sincronizan entre dispositivos.</p></div></div><form className="profile-form" onSubmit={saveProfile}><label>Peso (kg)<input type="number" step="0.1" value={weight} onChange={e=>setWeight(e.target.value)}/></label><label>Altura (cm)<input type="number" value={height} onChange={e=>setHeight(e.target.value)}/></label><label>Bicicleta estática<input value={bikeModel} onChange={e=>setBikeModel(e.target.value)}/></label><button className="primary-button" disabled={busy}>Guardar perfil</button></form>{message&&<p className="notice">{message}</p>}</section>}
    <footer>CYCLING COACH <span>·</span> Progreso sostenible, datos reales.</footer></main>
    <nav className="mobile-nav"><button onClick={()=>setTab("today")} className={tab==="today"?"selected":""}><Activity/><span>Hoy</span></button><button onClick={()=>setTab("calendar")} className={tab==="calendar"?"selected":""}><CalendarDays/><span>Plan</span></button><button onClick={()=>setTab("stats")} className={tab==="stats"?"selected":""}><ChartNoAxesCombined/><span>Datos</span></button><button onClick={()=>setTab("profile")} className={tab==="profile"?"selected":""}><Settings/><span>Perfil</span></button></nav>
  </div>;
}
export default App;
