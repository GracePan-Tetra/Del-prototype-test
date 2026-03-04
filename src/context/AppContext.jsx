import React, { createContext, useContext, useState } from 'react';
import { projects, campaigns } from '../data/mockData';

const AppContext = createContext(null);

export function AppProvider({ children }) {
  const [selectedProject, setSelectedProject] = useState(projects[0]);
  const [selectedCampaigns, setSelectedCampaigns] = useState([campaigns[projects[0].id][0]]);
  const [activeProfile, setActiveProfile] = useState(null);
  const [userRole, setUserRole] = useState('expert'); // 'regular' | 'expert'
  const [notification, setNotification] = useState(null);

  const showNotification = (message, severity = 'success') => {
    setNotification({ message, severity });
    setTimeout(() => setNotification(null), 3500);
  };

  return (
    <AppContext.Provider value={{
      selectedProject, setSelectedProject,
      selectedCampaigns, setSelectedCampaigns,
      activeProfile, setActiveProfile,
      userRole, setUserRole,
      notification, showNotification,
    }}>
      {children}
    </AppContext.Provider>
  );
}

export const useApp = () => useContext(AppContext);
