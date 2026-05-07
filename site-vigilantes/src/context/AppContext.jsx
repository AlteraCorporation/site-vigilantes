// src/context/AppContext.js
import { createContext, useState, useContext } from 'react';

const AppContext = createContext();

export const AppProvider = ({ children }) => {
  const [users, setUsers] = useState([
    { id: 1, name: 'Admin Recrutador', email: 'recrutador@test.com', password: '123', role: 'RECRUTAR' },
    { id: 2, name: 'João Vigilante', email: 'vigilante@test.com', password: '123', role: 'VIGILANTE' }
  ]);
  const [jobs, setJobs] = useState([
    { id: 1, title: 'Vigilante Patrimonial', description: 'Turno Noturno', applicants: [2] }
  ]);
  const [currentUser, setCurrentUser] = useState(null);

  const login = (email, password) => {
    const user = users.find(u => u.email === email && u.password === password);
    if (user) {
      setCurrentUser(user);
      return true;
    }
    return false;
  };

  const addUser = (user) => setUsers([...users, { ...user, id: Date.now() }]);
  
  const addJob = (job) => setJobs([...jobs, { ...job, id: Date.now(), applicants: [] }]);

  const applyToJob = (jobId, userId) => {
    setJobs(jobs.map(job => {
      if (job.id === jobId && !job.applicants.includes(userId)) {
        return { ...job, applicants: [...job.applicants, userId] };
      }
      return job;
    }));
  };

  return (
    <AppContext.Provider value={{ users, jobs, currentUser, setCurrentUser, login, addUser, addJob, applyToJob }}>
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => useContext(AppContext);