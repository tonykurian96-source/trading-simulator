import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Box, Container, Paper, Typography, TextField, Button, Alert, CircularProgress } from '@mui/material';
import { TrendingUp } from '@mui/icons-material';
import api from '../services/api';

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [sent, setSent] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await api.post('/auth/forgot-password', { email });
      setSent(true);
    } catch {
      setError('Something went wrong. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Box sx={{ minHeight: '100vh', backgroundColor: '#f5f5f5', display: 'flex', alignItems: 'center' }}>
      <Container maxWidth="sm">
        <Box sx={{ textAlign: 'center', mb: 3 }}>
          <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <TrendingUp sx={{ color: 'primary.main', fontSize: 36, mr: 1 }} />
            <Typography variant="h5" fontWeight={700} color="primary">Trading Simulator</Typography>
          </Box>
        </Box>
        <Paper elevation={3} sx={{ p: 4 }}>
          <Typography variant="h5" fontWeight={700} gutterBottom>Reset Password</Typography>
          {sent ? (
            <Alert severity="success" sx={{ mt: 2 }}>
              If that email is registered, a reset link has been sent. Check your inbox.
            </Alert>
          ) : (
            <>
              <Typography color="text.secondary" sx={{ mb: 3 }}>
                Enter your email and we'll send you a reset link.
              </Typography>
              {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}
              <Box component="form" onSubmit={handleSubmit}>
                <TextField fullWidth label="Email Address" type="email" required autoFocus
                  value={email} onChange={e => setEmail(e.target.value)} sx={{ mb: 2 }} />
                <Button fullWidth variant="contained" type="submit" size="large" disabled={loading} sx={{ py: 1.5 }}>
                  {loading ? <CircularProgress size={24} color="inherit" /> : 'Send Reset Link'}
                </Button>
              </Box>
            </>
          )}
          <Box sx={{ mt: 2, textAlign: 'center' }}>
            <Link to="/login" style={{ color: '#1976d2', fontSize: 14 }}>← Back to Login</Link>
          </Box>
        </Paper>
      </Container>
    </Box>
  );
}
