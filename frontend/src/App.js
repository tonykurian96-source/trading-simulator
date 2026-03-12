import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { ThemeProvider, createTheme, CssBaseline, GlobalStyles } from '@mui/material';
import { AuthProvider, useAuth } from './context/AuthContext';
import Layout from './components/layout/Layout';
import LandingPage from './pages/LandingPage';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import ForgotPasswordPage from './pages/ForgotPasswordPage';
import ResetPasswordPage from './pages/ResetPasswordPage';
import DashboardPage from './pages/DashboardPage';
import PortfolioPage from './pages/PortfolioPage';
import TradePage from './pages/TradePage';
import NewsPage from './pages/NewsPage';
import TransactionsPage from './pages/TransactionsPage';
import SettingsPage from './pages/SettingsPage';

const theme = createTheme({
  palette: {
    mode: 'dark',
    primary: { main: '#00c853', light: '#69f0ae', dark: '#009624', contrastText: '#000' },
    secondary: { main: '#2196f3', light: '#6ec6ff', dark: '#0069c0', contrastText: '#fff' },
    error: { main: '#ff1744' },
    success: { main: '#00e676', contrastText: '#000' },
    warning: { main: '#ffd600' },
    background: {
      default: '#0d1117',
      paper: '#161b22',
    },
    text: {
      primary: '#e6edf3',
      secondary: '#8b949e',
    },
    divider: 'rgba(255,255,255,0.08)',
  },
  typography: {
    fontFamily: '"Inter", "Roboto", Arial, sans-serif',
    h4: { fontWeight: 700, letterSpacing: '-0.5px' },
    h5: { fontWeight: 700 },
    h6: { fontWeight: 600 },
  },
  components: {
    MuiButton: {
      styleOverrides: {
        root: { textTransform: 'none', borderRadius: 8, fontWeight: 600 },
        containedPrimary: { color: '#000', '&:hover': { backgroundColor: '#69f0ae' } },
      },
    },
    MuiPaper: {
      styleOverrides: {
        root: { borderRadius: 12, backgroundImage: 'none', border: '1px solid rgba(255,255,255,0.07)' },
      },
    },
    MuiCard: {
      styleOverrides: {
        root: {
          borderRadius: 12,
          backgroundImage: 'none',
          backgroundColor: '#161b22',
          border: '1px solid rgba(255,255,255,0.07)',
          boxShadow: '0 4px 24px rgba(0,0,0,0.4)',
        },
      },
    },
    MuiTableCell: {
      styleOverrides: {
        root: { borderBottom: '1px solid rgba(255,255,255,0.06)' },
        head: { color: '#8b949e', fontSize: '0.75rem', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.08em' },
      },
    },
    MuiChip: {
      styleOverrides: { root: { fontWeight: 700, fontSize: '0.75rem' } },
    },
    MuiDrawer: {
      styleOverrides: {
        paper: { backgroundColor: '#0d1117', borderRight: '1px solid rgba(255,255,255,0.07)' },
      },
    },
    MuiAppBar: {
      styleOverrides: {
        root: { backgroundColor: '#0d1117', borderBottom: '1px solid rgba(255,255,255,0.07)', boxShadow: 'none' },
      },
    },
    MuiLinearProgress: {
      styleOverrides: {
        root: { backgroundColor: 'rgba(255,255,255,0.08)', borderRadius: 4 },
      },
    },
    MuiMenu: {
      styleOverrides: {
        paper: {
          backgroundColor: '#1c2128',
          border: '1px solid rgba(255,255,255,0.1)',
          borderRadius: 8,
          boxShadow: '0 8px 32px rgba(0,0,0,0.6)',
        },
      },
    },
    MuiMenuItem: {
      styleOverrides: {
        root: {
          color: '#e6edf3',
          fontSize: '0.9rem',
          '&:hover': {
            backgroundColor: 'rgba(0,200,83,0.1)',
            color: '#00c853',
          },
          '&.Mui-selected': {
            backgroundColor: 'rgba(0,200,83,0.15)',
            color: '#00c853',
            '&:hover': { backgroundColor: 'rgba(0,200,83,0.2)' },
          },
        },
      },
    },
    MuiOutlinedInput: {
      styleOverrides: {
        root: {
          color: '#e6edf3',
          '& .MuiOutlinedInput-notchedOutline': { borderColor: 'rgba(255,255,255,0.15)' },
          '&:hover .MuiOutlinedInput-notchedOutline': { borderColor: 'rgba(255,255,255,0.3)' },
          '&.Mui-focused .MuiOutlinedInput-notchedOutline': { borderColor: '#00c853' },
        },
      },
    },
    MuiInputLabel: {
      styleOverrides: {
        root: {
          color: '#8b949e',
          '&.Mui-focused': { color: '#00c853' },
        },
      },
    },
    MuiSelect: {
      styleOverrides: {
        icon: { color: '#8b949e' },
      },
    },
  },
});

function PrivateRoute({ children }) {
  const { user, loading } = useAuth();
  if (loading) return null;
  return user ? children : <Navigate to="/login" replace />;
}

function PublicRoute({ children }) {
  const { user, loading } = useAuth();
  if (loading) return null;
  return user ? <Navigate to="/dashboard" replace /> : children;
}

export default function App() {
  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <GlobalStyles styles={{
        '*::-webkit-scrollbar': { width: '6px', height: '6px' },
        '*::-webkit-scrollbar-track': { background: '#0d1117' },
        '*::-webkit-scrollbar-thumb': {
          background: 'rgba(0, 200, 83, 0.4)',
          borderRadius: '4px',
        },
        '*::-webkit-scrollbar-thumb:hover': {
          background: 'rgba(0, 200, 83, 0.7)',
        },
        '*': { scrollbarWidth: 'thin', scrollbarColor: 'rgba(0,200,83,0.4) #0d1117' },
      }} />
      <AuthProvider>
        <BrowserRouter>
          <Routes>
            <Route path="/" element={<LandingPage />} />
            <Route path="/login" element={<PublicRoute><LoginPage /></PublicRoute>} />
            <Route path="/register" element={<PublicRoute><RegisterPage /></PublicRoute>} />
            <Route path="/forgot-password" element={<ForgotPasswordPage />} />
            <Route path="/reset-password" element={<ResetPasswordPage />} />
            <Route element={<PrivateRoute><Layout /></PrivateRoute>}>
              <Route path="/dashboard" element={<DashboardPage />} />
              <Route path="/portfolio" element={<PortfolioPage />} />
              <Route path="/trade" element={<TradePage />} />
              <Route path="/news" element={<NewsPage />} />
              <Route path="/transactions" element={<TransactionsPage />} />
              <Route path="/settings" element={<SettingsPage />} />
            </Route>
          </Routes>
        </BrowserRouter>
      </AuthProvider>
    </ThemeProvider>
  );
}
