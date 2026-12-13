import { useState } from "react";
import { Activity, Bike, CalendarDays, ChartNoAxesCombined, Dumbbell, Menu, Plus, Settings, Target, Timer, TrendingUp, Weight } from "lucide-react";

type Tab = "today" | "calendar" | "stats" | "profile";

const week = [
  { day: "LUN", name: "Descanso", detail: "Recuperación y movilidad", type: "rest", duration: "—" },
  { day: "MAR", name: "Bici de calidad + torso", detail: "3 × 8 min a RPE 6–7 + fuerza de torso", type: "bike", duration: "90 min" },
  { day: "MIÉ", name: "Fuerza de piernas", detail: "Sentadilla, peso muerto rumano, prensa y core", type: "gym", duration: "65 min" },
  { day: "JUE", name: "Resistencia aeróbica", detail: "Rodaje constante a RPE 3–4", type: "bike", duration: "70 min" },
  { day: "VIE", name: "Fuerza de torso", detail: "Empuje, tracción y trabajo complementario", type: "gym", duration: "80 min" },
  { day: "SÁB", name: "Fondo", detail: "Base aeróbica cómoda a RPE 3–4", type: "bike", duration: "120 min" },
  { day: "DOM", name: "Descanso", detail: "Recuperación completa", type: "rest", duration: "—" }
];

const exercises = [
  { name: "Sentadilla", sets: "2 × 8–10", note: "Deja 2–3 repeticiones en reserva" },
  { name: "Peso muerto rumano", sets: "2 × 10", note: "Controla la bajada" },
  { name: "Prensa", sets: "2 × 10–12", note: "Recorrido cómodo" },
  { name: "Curl femoral", sets: "2 × 12", note: "Movimiento controlado" },
  { name: "Gemelos", sets: "2 × 15", note: "Pausa arriba" },
  { name: "Plancha", sets: "2 × 40 s", note: "Mantén el tronco estable" }
];

function App() {
  const [tab, setTab] = useState<Tab>("today");
  const [done, setDone] = useState<string[]>([]);
  const [feedback, setFeedback] = useState("");
  const [fatigue, setFatigue] = useState("Normal");
  const [showFeedback, setShowFeedback] = useState(false);

  const toggle = (name: string) => setDone(current => current.includes(name) ? current.filter(x => x !== name) : [...current, name]);

  return <div className="app-shell">
    <aside className="sidebar">
      <div className="brand"><div className="brand-mark"><Bike size={22}/></div><div><strong>CYCLING</strong><span>COACH</span></div></div>
      <div className="side-label">ENTRENAMIENTO</div>
      <button className={tab === "today" ? "nav-item active" : "nav-item"} onClick={() => setTab("today")}><Activity size={18}/> Hoy</button>
      <button className={tab === "calendar" ? "nav-item active" : "nav-item"} onClick={() => setTab("calendar")}><CalendarDays size={18}/> Calendario</button>
      <button className={tab === "stats" ? "nav-item active" : "nav-item"} onClick={() => setTab("stats")}><ChartNoAxesCombined size={18}/> Estadísticas</button>
      <div className="side-label">CUENTA</div>
      <button className={tab === "profile" ? "nav-item active" : "nav-item"} onClick={() => setTab("profile")}><Settings size={18}/> Mi perfil</button>
      <div className="sidebar-bottom"><div className="avatar">80</div><div><strong>Mi perfil</strong><span>Carretera · Fuerza</span></div></div>
    </aside>

    <main className="main-content">
      <header className="topbar"><div className="mobile-brand"><Bike size={20}/> CYCLING COACH</div><span className="eyebrow">TU ENTRENAMIENTO, CON PROPÓSITO</span><div className="top-date">Temporada 2026–2027</div></header>
      {tab === "today" && <section>
        <div className="page-heading"><div><p className="eyebrow">TU PLAN DE HOY</p><h1>Construye tu progreso.</h1><p className="muted">Una sesión cada vez. Constancia antes que intensidad.</p></div><div className="date-chip"><CalendarDays size={16}/> Semana de entrenamiento</div></div>
        <div className="hero-card"><div className="hero-copy"><span className="pill"><span className="live-dot"/> SESIÓN PROGRAMADA</span><h2>Fuerza de piernas<br/>y core</h2><p>Construye fuerza útil para pedalear mejor, sin comprometer tu recuperación.</p><div className="hero-meta"><span><Timer size={16}/> 65 min</span><span><Dumbbell size={16}/> Gimnasio</span><span><Target size={16}/> RPE controlado</span></div></div><div className="hero-art"><div className="ring ring-one"></div><div className="ring ring-two"></div><Dumbbell size={76} strokeWidth={1.1}/></div></div>
        <div className="section-title"><div><p className="eyebrow">SESIÓN DE FUERZA</p><h2>Ejercicios de hoy</h2></div><span className="progress-label">{done.length}/{exercises.length} completados</span></div>
        <div className="exercise-list">{exercises.map((exercise, index) => <button key={exercise.name} className={done.includes(exercise.name) ? "exercise done" : "exercise"} onClick={() => toggle(exercise.name)}><span className="exercise-number">{done.includes(exercise.name) ? "✓" : String(index + 1).padStart(2, "0")}</span><span className="exercise-info"><strong>{exercise.name}</strong><small>{exercise.note}</small></span><span className="exercise-sets">{exercise.sets}</span></button>)}</div>
        <div className="feedback-card"><div><p className="eyebrow">AL TERMINAR</p><h3>¿Cómo te has encontrado?</h3><p className="muted">Tu feedback ayuda a ajustar las próximas sesiones.</p></div><button className="primary-button" onClick={() => setShowFeedback(!showFeedback)}><Plus size={17}/> Registrar feedback</button></div>
        {showFeedback && <div className="feedback-form"><label>Fatiga percibida<select value={fatigue} onChange={e => setFatigue(e.target.value)}><option>Muy bien</option><option>Normal</option><option>Cansado</option><option>Muy fatigado</option></select></label><label>Notas de la sesión<textarea value={feedback} onChange={e => setFeedback(e.target.value)} placeholder="Ej.: completé todas las series, piernas algo cargadas..." /></label><button className="primary-button" onClick={() => alert("La conexión con Supabase se activará en el siguiente paso. Guarda este feedback para incorporarlo.")}>Guardar feedback</button></div>}
      </section>}
      {tab === "calendar" && <section><div className="page-heading"><div><p className="eyebrow">PLANIFICACIÓN</p><h1>Tu semana.</h1><p className="muted">Una estructura equilibrada de ciclismo y fuerza.</p></div></div><div className="week-list">{week.map(item => <div className="week-row" key={item.day}><span className="week-day">{item.day}</span><span className="week-icon">{item.type === "bike" ? <Bike/> : item.type === "gym" ? <Dumbbell/> : <Activity/>}</span><span className="week-info"><strong>{item.name}</strong><small>{item.detail}</small></span><span className="week-duration">{item.duration}</span></div>)}</div></section>}
      {tab === "stats" && <section><div className="page-heading"><div><p className="eyebrow">DATOS Y TENDENCIAS</p><h1>Tu progreso.</h1><p className="muted">La base para tomar mejores decisiones de entrenamiento.</p></div></div><div className="stats-grid"><div className="stat-card"><span><Weight size={18}/> Peso actual</span><strong>80 <small>kg</small></strong><em>Último dato de tu perfil</em></div><div className="stat-card"><span><Bike size={18}/> Objetivo semanal</span><strong>4 <small>h 40</small></strong><em>Tiempo de ciclismo planificado</em></div><div className="stat-card"><span><Dumbbell size={18}/> Fuerza</span><strong>2 <small>días</small></strong><em>Sesiones semanales programadas</em></div><div className="stat-card"><span><TrendingUp size={18}/> Constancia</span><strong>—</strong><em>Se calculará con tus registros</em></div></div><div className="empty-chart"><ChartNoAxesCombined size={32}/><strong>Tus estadísticas aparecerán aquí</strong><span>Cuando registres sesiones reales, construiremos tus tendencias.</span></div></section>}
      {tab === "profile" && <section><div className="page-heading"><div><p className="eyebrow">TU PUNTO DE PARTIDA</p><h1>Mi perfil.</h1><p className="muted">Datos iniciales de CYCLING COACH.</p></div></div><div className="profile-grid"><div className="profile-card"><span>Peso</span><strong>80 kg</strong></div><div className="profile-card"><span>Altura</span><strong>181 cm</strong></div><div className="profile-card"><span>Edad</span><strong>25 años</strong></div><div className="profile-card"><span>Experiencia</span><strong>Intermedio</strong></div><div className="profile-card"><span>Objetivo</span><strong>Ciclismo + masa muscular</strong></div><div className="profile-card"><span>Bicicleta estática</span><strong>Modelo por identificar</strong></div></div></section>}
      <footer>CYCLING COACH <span>·</span> Progreso sostenible, datos reales.</footer>
    </main>
    <nav className="mobile-nav"><button onClick={() => setTab("today")} className={tab === "today" ? "selected" : ""}><Activity/><span>Hoy</span></button><button onClick={() => setTab("calendar")} className={tab === "calendar" ? "selected" : ""}><CalendarDays/><span>Plan</span></button><button onClick={() => setTab("stats")} className={tab === "stats" ? "selected" : ""}><ChartNoAxesCombined/><span>Datos</span></button><button onClick={() => setTab("profile")} className={tab === "profile" ? "selected" : ""}><Menu/><span>Perfil</span></button></nav>
  </div>;
}

export default App;