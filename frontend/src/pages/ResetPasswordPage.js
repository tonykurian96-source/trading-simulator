import React, { useState } from 'react';
import { useNavigate, useSearchParams, Link } from 'react-router-dom';
import { Box, Container, Paper, Typography, TextField, Button, Alert, CircularProgress } from '@mui/material';
import api from '../services/api';

export default function ResetPasswordPage() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const token = searchParams.get('token');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (password !== confirm) { setError('Passwords do not match'); return; }
    setLoading(true);
    try {
      await api.post('/auth/reset-password', { token, new_password: password });
      setSuccess(true);
      setTimeout(() => navigate('/login'), 2000);
    } catch (err) {
      setError(err.response?.data?.detail || 'Reset failed. The link may have expired.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Box sx={{ minHeight: '100vh', backgroundColor: '#f5f5f5', display: 'flex', alignItems: 'center' }}>
      <Container maxWidth="sm">
        <Paper elevation={3} sx={{ p: 4 }}>
          <Typography variant="h5" fontWeight={700} gutterBottom>Set New Password</Typography>
          {success ? (
            <Alert severity="success">Password reset! Redirecting to login...</Alert>
          ) : (
            <>
              {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}
              <Box component="form" onSubmit={handleSubmit}>
                <TextField fullWidth label="New Password" type="password" required
                  value={password} onChange={e => setPassword(e.target.value)} sx={{ mb: 2 }} autoFocus />
                <TextField fullWidth label="Confirm Password" type="password" required
                  value={confirm} onChange={e => setConfirm(e.target.value)} sx={{ mb: 2 }} />
                <Button fullWidth variant="contained" type="submit" size="large" disabled={loading} sx={{ py: 1.5 }}>
                  {loading ? <CircularProgress size={24} color="inherit" /> : 'Reset Password'}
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
