import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import {
  Box, Container, Paper, Typography, TextField, Button,
  Alert, CircularProgress, Divider
} from '@mui/material';
import { TrendingUp } from '@mui/icons-material';
import { useAuth } from '../context/AuthContext';

const fieldSx = {
  '& .MuiOutlinedInput-root': {
    '& fieldset': { borderColor: 'rgba(255,255,255,0.12)' },
    '&:hover fieldset': { borderColor: 'rgba(0,200,83,0.4)' },
    '&.Mui-focused fieldset': { borderColor: '#00c853' },
  },
};

export default function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: '', password: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await login(form.email, form.password);
      navigate('/dashboard');
    } catch (err) {
      setError(err.response?.data?.detail || 'Login failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Box sx={{ minHeight: '100vh', backgroundColor: '#0d1117', display: 'flex', alignItems: 'center' }}>
      <Container maxWidth="sm">
        <Box sx={{ textAlign: 'center', mb: 3 }}>
          <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', mb: 1 }}>
            <TrendingUp sx={{ color: '#00c853', fontSize: 36, mr: 1 }} />
            <Typography variant="h5" fontWeight={800} sx={{ color: '#e6edf3', letterSpacing: '-0.5px' }}>Trade Simulator</Typography>
          </Box>
        </Box>
        <Paper elevation={3} sx={{ p: 4 }}>
          <Typography variant="h5" fontWeight={700} gutterBottom>Welcome back</Typography>
          <Typography color="text.secondary" sx={{ mb: 3 }}>Sign in to your account</Typography>
          {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}
          <Box component="form" onSubmit={handleSubmit}>
            <TextField fullWidth label="Email Address" type="email" required
              value={form.email} onChange={e => setForm({ ...form, email: e.target.value })}
              sx={{ ...fieldSx, mb: 2 }} autoFocus />

            <TextField fullWidth label="Password" type="password" required
              value={form.password} onChange={e => setForm({ ...form, password: e.target.value })}
              sx={{ ...fieldSx, mb: 2 }} />

            <Button fullWidth variant="contained" type="submit" size="large"
              disabled={loading} sx={{ mb: 2, py: 1.5 }}>
              {loading ? <CircularProgress size={24} color="inherit" /> : 'Sign In'}
            </Button>
          </Box>
          <Divider sx={{ my: 2 }} />
          <Typography textAlign="center" variant="body2">
            Don't have an account?{' '}
            <Link to="/register" style={{ color: '#1976d2', fontWeight: 600 }}>Sign up free</Link>
          </Typography>
        </Paper>
      </Container>
    </Box>
  );
}
