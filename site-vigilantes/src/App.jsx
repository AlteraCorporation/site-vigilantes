// src/App.js
import { useState } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, Link, useNavigate } from 'react-router-dom';
import { AppProvider, useApp } from './context/AppContext';
import { Briefcase, LogOut, Users } from 'lucide-react';

// --- COMPONENTE: LOGIN ---
const Login = () => {
  const { login } = useApp();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const navigate = useNavigate();

  const handleSubmit = (e) => {
    e.preventDefault();
    if (login(email, password)) {
      navigate('/dashboard');
    } else {
      alert('Credenciais inválidas!');
    }
  };

  return (
    <div style={styles.container}>
      <form onSubmit={handleSubmit} style={styles.card}>
        <h2>Login Sistema Vigilância</h2>
        <input type="email" placeholder="Email" onChange={e => setEmail(e.target.value)} style={styles.input} required />
        <input type="password" placeholder="Senha" onChange={e => setPassword(e.target.value)} style={styles.input} required />
        <button type="submit" style={styles.button}>Entrar</button>
      </form>
    </div>
  );
};

// --- COMPONENTE: DASHBOARD RECRUTADOR ---
const RecrutadorDashboard = () => {
  const { jobs, addJob, users, } = useApp();
  const [newJob, setNewJob] = useState({ title: '', description: '' });

  const handleCreateJob = (e) => {
    e.preventDefault();
    addJob(newJob);
    setNewJob({ title: '', description: '' });
  };

  return (
    <div style={styles.dashboard}>
      <h1>Painel do Recrutador</h1>
      
      <section style={styles.section}>
        <h3><Briefcase size={20}/> Publicar Nova Vaga</h3>
        <form onSubmit={handleCreateJob} style={styles.form}>
          <input value={newJob.title} onChange={e => setNewJob({...newJob, title: e.target.value})} placeholder="Título da Vaga" style={styles.input} />
          <textarea value={newJob.description} onChange={e => setNewJob({...newJob, description: e.target.value})} placeholder="Descrição" style={styles.input} />
          <button type="submit" style={styles.button}>Publicar Vaga</button>
        </form>
      </section>

      <section style={styles.section}>
        <h3><Users size={20}/> Candidatos Inscritos</h3>
        {jobs.map(job => (
          <div key={job.id} style={styles.jobCard}>
            <h4>{job.title} ({job.applicants.length} inscritos)</h4>
            {job.applicants.map(appId => {
              const user = users.find(u => u.id === appId);
              return <p key={appId} style={styles.applicantText}>• {user?.name} (Vigilante)</p>;
            })}
          </div>
        ))}
      </section>
    </div>
  );
};

// --- COMPONENTE: DASHBOARD VIGILANTE ---
const VigilanteDashboard = () => {
  const { jobs, applyToJob } = useApp();

  return (
    <div style={styles.dashboard}>
      <h1>Vagas Disponíveis</h1>
      {jobs.map(job => (
        <div key={job.id} style={styles.jobCard}>
          <h3>{job.title}</h3>
          <p>{job.description}</p>
          <button 
            onClick={() => applyToJob(job.id, 2)} // Hardcoded id 2 para teste
            style={styles.buttonSecondary}
          >
            Candidatar-se
          </button>
        </div>
      ))}
    </div>
  );
};

// --- COMPONENTE: CADASTRO DE USUÁRIOS ---
const RegisterUser = ({ role }) => {
  const { addUser } = useApp();
  const [form, setForm] = useState({ name: '', email: '', password: '', role: role });
  const navigate = useNavigate();

  const handleSubmit = (e) => {
    e.preventDefault();
    addUser(form);
    alert(`${role} cadastrado com sucesso!`);
    navigate('/login');
  };

  return (
    <div style={styles.container}>
      <form onSubmit={handleSubmit} style={styles.card}>
        <h2>Cadastro de {role === 'RECRUTAR' ? 'Recrutador' : 'Vigilante'}</h2>
        <input placeholder="Nome" onChange={e => setForm({...form, name: e.target.value})} style={styles.input} required />
        <input placeholder="Email" onChange={e => setForm({...form, email: e.target.value})} style={styles.input} required />
        <input type="password" placeholder="Senha" onChange={e => setForm({...form, password: e.target.value})} style={styles.input} required />
        <button type="submit" style={styles.button}>Cadastrar</button>
      </form>
    </div>
  );
};

// --- COMPONENTE: LAYOUT PRINCIPAL (ROUTER) ---
const Layout = ({ children }) => {
  const { currentUser, setCurrentUser } = useApp();
  const navigate = useNavigate();

  const logout = () => {
    setCurrentUser(null);
    navigate('/login');
    window.location.reload();
  };

  if (!currentUser) return children;

  return (
    <div style={{ display: 'flex' }}>
      <nav style={styles.sidebar}>
        <h3>Menu</h3>
        <p>Olá, <b>{currentUser.name}</b></p>
        <hr />
        {currentUser.role === 'RECRUTAR' && <Link to="/dashboard" style={styles.navLink}>Dashboard</Link>}
        {currentUser.role === 'VIGILANTE' && <Link to="/vagas" style={styles.navLink}>Ver Vagas</Link>}
        <button onClick={logout} style={styles.logoutBtn}><LogOut size={16}/> Sair</button>
      </nav>
      <main style={{ flex: 1, padding: '20px', backgroundColor: '#f4f4f4', minHeight: '100vh' }}>
        {children}
          <div style={{ marginTop: '20px' }}>
             <Link to="/register-recrutador" style={{marginRight: '10px'}}>Novo Recrutador</Link>
             <Link to="/register-vigilante">Novo Vigilante</Link>
          </div>
      </main>
    </div>
  );
};

// --- APP MAIN ---
export default function App() {
  return (
    <AppProvider>
      <Router>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/register-recrutador" element={<RegisterUser role="RECRUTAR" />} />
          <Route path="/register-vigilante" element={<RegisterUser role="VIGILANTE" />} />
          
          <Route path="/dashboard" element={
            <Layout> <RecrutadorDashboard /></Layout>
          } />
          
          <Route path="/vagas" element={
            <Layout> <VigilanteDashboard /></Layout>
          } />

          <Route path="*" element={<Navigate to="/login" />} />
        </Routes>
      </Router>
    </AppProvider>
  );
}

// --- ESTILOS (CSS-in-JS para facilidade) ---
const styles = {
  container: { display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh', backgroundColor: '#e9ecef' },
  card: { padding: '40px', backgroundColor: '#fff', borderRadius: '8px', boxShadow: '0 4px 6px rgba(0,0,0,0.1)', width: '350px', textAlign: 'center' },
  dashboard: { maxWidth: '800px', margin: '0 auto' },
  section: { backgroundColor: '#fff', padding: '20px', borderRadius: '8px', marginBottom: '20px', boxShadow: '0 2px 4px rgba(0,0,0,0.05)' },
  form: { display: 'flex', flexDirection: 'column', gap: '10px' },
  input: { padding: '12px', borderRadius: '4px', border: '1px solid #ddd', fontSize: '16px' },
  button: { padding: '12px', backgroundColor: '#007bff', color: '#fff', border: 'none', borderRadius: '4px', cursor: 'pointer', fontWeight: 'bold' },
  buttonSecondary: { padding: '8px 16px', backgroundColor: '#28a745', color: '#fff', border: 'none', borderRadius: '4=', cursor: 'pointer' },
  jobCard: { padding: '15px', borderBottom: '1px solid #eee', borderLeft: '4px solid #007bff', marginBottom: '10px', backgroundColor: '#fff' },
  applicantText: { fontSize: '14px', color: '#555', margin: '5px 0' },
  sidebar: { width: '250px', height: '100vh', backgroundColor: '#343a40', color: '#fff', padding: '20px', display: 'flex', flexDirection: 'column' },
  navLink: { color: '#fff', textDecoration: 'none', padding: '10px 0', display: 'block' },
  logoutBtn: { marginTop: 'auto', backgroundColor: 'transparent', color: '#ff6b6b', border: '1px solid #ff6b6b', padding: '8px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '5px' }
};