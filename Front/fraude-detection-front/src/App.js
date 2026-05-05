import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { ThemeProvider, createTheme, CssBaseline } from '@mui/material';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

import { AuthProvider } from './context/AuthContext';

import Login from './pages/login/Login';

// Admin
import AdminLayout from './components/layout/AdminLayout';
import AdminDashboard from './pages/admin/dashboard/AdminDashboard';
import AdminComptes from './pages/admin/comptes/AdminComptes';
import AdminMatieres from './pages/admin/matieres/AdminMatieres';

// Enseignant
import EnseignantLayout from './components/layout/EnseignantLayout';
import UploadExam from './pages/enseignant/upload/UploadExam';
import Analyse from './pages/enseignant/analyse/Analyse';
import Rapport from './pages/enseignant/rapport/Rapport';
import ListeNoire from './pages/enseignant/listeNoire/ListeNoire';
import Profil from './pages/enseignant/profil/Profil';


import AdminEtudiants from './pages/admin/etudiant/AdminEtudiants.jsx'

import './App.css';

const theme = createTheme({
  typography: {
    fontFamily: '"Inter", "Roboto", "Helvetica", "Arial", sans-serif',
    button: { textTransform: 'none' },
  },
  palette: {
    background: { default: '#F8F9FB' },
    primary: { main: '#111827' },
    secondary: { main: '#4F46E5' },
  },
  shape: { borderRadius: 8 },
  components: {
    MuiCssBaseline: {
      styleOverrides: {
        '*': { boxSizing: 'border-box' },
        body: { backgroundColor: '#F8F9FB', margin: 0 },
        '::-webkit-scrollbar': { width: '6px', height: '6px' },
        '::-webkit-scrollbar-track': { background: '#F1F5F9' },
        '::-webkit-scrollbar-thumb': { background: '#CBD5E1', borderRadius: '3px' },
        '::-webkit-scrollbar-thumb:hover': { background: '#94A3B8' },
      },
    },
    MuiButton: {
      styleOverrides: { root: { fontWeight: 600 } },
    },
  },
});

function App() {
  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <Router>
        <AuthProvider>
          <Routes>
            {/* Public */}
            <Route path="/login" element={<Login />} />

            {/* Admin */}
            <Route path="/admin" element={<AdminLayout />}>
              <Route index element={<Navigate to="dashboard" replace />} />
              <Route path="dashboard" element={<AdminDashboard />} />
              <Route path="comptes" element={<AdminComptes />} />
              <Route path="matieres" element={<AdminMatieres />} />
              <Route path="Etudiant" element={<AdminEtudiants/> } />
            </Route>

            {/* Enseignant */}
            <Route path="/enseignant" element={<EnseignantLayout />}>
              <Route index element={<Navigate to="upload" replace />} />
              <Route path="upload" element={<UploadExam />} />
              <Route path="analyse" element={<Analyse />} />
              <Route path="rapport" element={<Rapport />} />
              <Route path="liste-noire" element={<ListeNoire />} />
              <Route path="profil" element={<Profil />} />
            </Route>

            {/* Fallback */}
            <Route path="*" element={<Navigate to="/login" replace />} />
          </Routes>
          <ToastContainer 
            position="bottom-right"
            autoClose={3000}
            hideProgressBar={false}
            newestOnTop
            closeOnClick
            rtl={false}
            pauseOnFocusLoss
            draggable
            pauseOnHover
            theme="colored"
          />
        </AuthProvider>
      </Router>
    </ThemeProvider>
  );
}

export default App;
