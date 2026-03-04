import React from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { ThemeProvider, CssBaseline } from '@mui/material';
import theme from './theme';
import { AppProvider } from './context/AppContext';
import MainLayout from './components/Layout/MainLayout';
import PipelineView from './pages/PipelineView';
import Dashboard from './pages/Dashboard';
import ProfileDefinition from './pages/ProfileDefinition';
import LibraryReview from './pages/LibraryReview';
import SARInvestigation from './pages/SARInvestigation';
import HitList from './pages/HitList';

export default function App() {
  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <AppProvider>
        <BrowserRouter>
          <MainLayout>
            <Routes>
              <Route path="/" element={<PipelineView />} />
              <Route path="/dashboard" element={<Dashboard />} />
              <Route path="/profile" element={<ProfileDefinition />} />
              <Route path="/library" element={<LibraryReview />} />
              <Route path="/sar" element={<SARInvestigation />} />
              <Route path="/hits" element={<HitList />} />
            </Routes>
          </MainLayout>
        </BrowserRouter>
      </AppProvider>
    </ThemeProvider>
  );
}
