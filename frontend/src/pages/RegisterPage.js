import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import {
  Box, Container, Paper, Typography, TextField, Button,
  Alert, CircularProgress, Grid, Divider
} from '@mui/material';
import { TrendingUp, CheckCircle } from '@mui/icons-material';
import api from '../services/api';

const fieldSx = {
  '& .MuiOutlinedInput-root': {
    '& fieldset': { borderColor: 'rgba(255,255,255,0.12)' },
    '&:hover fieldset': { borderColor: 'rgba(0,200,83,0.4)' },
    '&.Mui-focused fieldset': { borderColor: '#00c853' },
  },
};

export default function RegisterPage() {
  const navigate = useNavigate();
  const [form, setForm] = useState({ first_name: '', last_name: '', email: '', password: '', confirm_password: '' });
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (form.password !== form.confirm_password) {
      setError('Passwords do not match');
      return;
    }

    if (form.password.length < 8) {
      setError('Password must be at least 8 characters long');
      return;
    }

    setLoading(true);
    try {
      const { confirm_password, ...payload } = form;
      const res = await api.post('/auth/register', payload);
      if (res.data.access_token) {
        localStorage.setItem('token', res.data.access_token);
        window.location.href = '/dashboard';
      } else {
        setSuccess(true);
      }
    } catch (err) {
      const detail = err.response?.data?.detail;
      if (typeof detail === 'string') {
        setError(detail);
      } else if (Array.isArray(detail)) {
        setError(detail[0]?.msg || 'Validation failed. Please check your input.');
      } else {
        setError('Registration failed. Please try again.');
      }
    } finally {
      setLoading(false);
    }
  };

  if (success) {
    return (
      <Box sx={{ minHeight: '100vh', backgroundColor: '#0d1117', display: 'flex', alignItems: 'center' }}>
        <Container maxWidth="sm">
          <Paper elevation={3} sx={{ p: 5, textAlign: 'center' }}>
            <CheckCircle sx={{ fontSize: 72, color: 'success.main', mb: 2 }} />
            <Typography variant="h5" fontWeight={700} gutterBottom>Registration Successful!</Typography>
            <Typography color="text.secondary" sx={{ mb: 3 }}>
              Your account has been created successfully.
            </Typography>
            <Button variant="contained" onClick={() => navigate('/login')}>Go to Login</Button>
          </Paper>
        </Container>
      </Box>
    );
  }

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
          <Typography variant="h5" fontWeight={700} gutterBottom>Create account</Typography>
          <Typography color="text.secondary" sx={{ mb: 3 }}>
            Start with ₹10,000 virtual cash — free forever
          </Typography>
          {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}
          <Box component="form" onSubmit={handleSubmit}>
            <Grid container spacing={2}>
              <Grid item xs={6}>
                <TextField fullWidth label="First Name" required autoFocus
                  value={form.first_name} onChange={e => setForm({ ...form, first_name: e.target.value })}
                  sx={fieldSx} />
              </Grid>
              <Grid item xs={6}>
                <TextField fullWidth label="Last Name" required
                  value={form.last_name} onChange={e => setForm({ ...form, last_name: e.target.value })}
                  sx={fieldSx} />
              </Grid>
            </Grid>
            <TextField fullWidth label="Email Address" type="email" required
              value={form.email} onChange={e => setForm({ ...form, email: e.target.value })}
              sx={{ ...fieldSx, mt: 2 }} />

            <Grid container spacing={2} sx={{ mt: 0.5 }}>
              <Grid item xs={6}>
                <TextField fullWidth label="Password" type="password" required
                  value={form.password} onChange={e => setForm({ ...form, password: e.target.value })}
                  sx={fieldSx} />
              </Grid>
              <Grid item xs={6}>
                <TextField fullWidth label="Confirm Password" type="password" required
                  value={form.confirm_password} onChange={e => setForm({ ...form, confirm_password: e.target.value })}
                  sx={fieldSx} />
              </Grid>
            </Grid>

            <Button fullWidth variant="contained" type="submit" size="large"
              disabled={loading} sx={{ mt: 2, mb: 2, py: 1.5 }}>
              {loading ? <CircularProgress size={24} color="inherit" /> : 'Create Account'}
            </Button>
          </Box>
          <Divider sx={{ my: 2 }} />
          <Typography textAlign="center" variant="body2">
            Already have an account?{' '}
            <Link to="/login" style={{ color: '#1976d2', fontWeight: 600 }}>Sign in</Link>
          </Typography>
        </Paper>
      </Container>
    </Box>
  );
}
