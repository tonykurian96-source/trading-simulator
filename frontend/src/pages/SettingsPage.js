import React, { useState } from 'react';
import {
  Box, Card, CardContent, Typography, TextField, Button,
  Alert, CircularProgress, Grid, Divider, Dialog,
  DialogTitle, DialogContent, DialogActions
} from '@mui/material';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import { useNavigate } from 'react-router-dom';

export default function SettingsPage() {
  const { user, refreshUser, logout } = useAuth();
  const navigate = useNavigate();
  const [profile, setProfile] = useState({ first_name: user?.first_name || '', last_name: user?.last_name || '' });
  const [passwords, setPasswords] = useState({ current_password: '', new_password: '', confirm: '' });
  const [profileMsg, setProfileMsg] = useState({ type: '', text: '' });
  const [passMsg, setPassMsg] = useState({ type: '', text: '' });
  const [profileLoading, setProfileLoading] = useState(false);
  const [passLoading, setPassLoading] = useState(false);
  const [deleteDialog, setDeleteDialog] = useState(false);
  const [deleteLoading, setDeleteLoading] = useState(false);

  const handleProfileSave = async (e) => {
    e.preventDefault();
    setProfileLoading(true);
    setProfileMsg({ type: '', text: '' });
    try {
      await api.patch('/users/me', profile);
      await refreshUser();
      setProfileMsg({ type: 'success', text: 'Profile updated successfully!' });
    } catch (err) {
      setProfileMsg({ type: 'error', text: err.response?.data?.detail || 'Update failed' });
    } finally { setProfileLoading(false); }
  };

  const handlePasswordChange = async (e) => {
    e.preventDefault();
    if (passwords.new_password !== passwords.confirm) {
      setPassMsg({ type: 'error', text: 'New passwords do not match' }); return;
    }
    setPassLoading(true);
    setPassMsg({ type: '', text: '' });
    try {
      await api.post('/users/me/change-password', {
        current_password: passwords.current_password,
        new_password: passwords.new_password,
      });
      setPassMsg({ type: 'success', text: 'Password changed successfully!' });
      setPasswords({ current_password: '', new_password: '', confirm: '' });
    } catch (err) {
      setPassMsg({ type: 'error', text: err.response?.data?.detail || 'Password change failed' });
    } finally { setPassLoading(false); }
  };

  const handleDeleteAccount = async () => {
    setDeleteLoading(true);
    try {
      await api.delete('/users/me');
      logout();
      navigate('/');
    } catch { setDeleteLoading(false); }
  };

  return (
    <Box>
      <Typography variant="h4" fontWeight={700} sx={{ mb: 3 }}>Settings</Typography>

      <Grid container spacing={3}>
        {/* Profile */}
        <Grid item xs={12} md={6}>
          <Card elevation={2}>
            <CardContent>
              <Typography variant="h6" fontWeight={600} sx={{ mb: 2 }}>Profile Information</Typography>
              <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                Email: <strong>{user?.email}</strong> (cannot be changed)
              </Typography>
              {profileMsg.text && (
                <Alert severity={profileMsg.type} sx={{ mb: 2 }}>{profileMsg.text}</Alert>
              )}
              <Box component="form" onSubmit={handleProfileSave}>
                <TextField fullWidth label="First Name" value={profile.first_name}
                  onChange={e => setProfile({ ...profile, first_name: e.target.value })}
                  sx={{ mb: 2 }} required />
                <TextField fullWidth label="Last Name" value={profile.last_name}
                  onChange={e => setProfile({ ...profile, last_name: e.target.value })}
                  sx={{ mb: 2 }} required />
                <Button type="submit" variant="contained" disabled={profileLoading}>
                  {profileLoading ? <CircularProgress size={20} color="inherit" /> : 'Save Changes'}
                </Button>
              </Box>
            </CardContent>
          </Card>
        </Grid>

        {/* Account Info */}
        <Grid item xs={12} md={6}>
          <Card elevation={2}>
            <CardContent>
              <Typography variant="h6" fontWeight={600} sx={{ mb: 2 }}>Account Information</Typography>
              {[
                ['Full Name', `${user?.first_name} ${user?.last_name}`],
                ['Email', user?.email],
                ['Cash Balance', `₹${user?.cash_balance?.toLocaleString('en-IN', { minimumFractionDigits: 2 })}`],
                ['Member Since', new Date(user?.created_at).toLocaleDateString()],
                ['Status', user?.is_active ? 'Active' : 'Inactive'],
              ].map(([k, v]) => (
                <Box key={k} sx={{ display: 'flex', justifyContent: 'space-between', py: 1.5,
                  borderBottom: '1px solid #f5f5f5' }}>
                  <Typography color="text.secondary">{k}</Typography>
                  <Typography fontWeight={600}>{v}</Typography>
                </Box>
              ))}
            </CardContent>
          </Card>
        </Grid>

        {/* Change Password */}
        <Grid item xs={12} md={6}>
          <Card elevation={2}>
            <CardContent>
              <Typography variant="h6" fontWeight={600} sx={{ mb: 2 }}>Change Password</Typography>
              {passMsg.text && (
                <Alert severity={passMsg.type} sx={{ mb: 2 }}>{passMsg.text}</Alert>
              )}
              <Box component="form" onSubmit={handlePasswordChange}>
                <TextField fullWidth label="Current Password" type="password" required
                  value={passwords.current_password}
                  onChange={e => setPasswords({ ...passwords, current_password: e.target.value })}
                  sx={{ mb: 2 }} />
                <TextField fullWidth label="New Password" type="password" required
                  value={passwords.new_password}
                  onChange={e => setPasswords({ ...passwords, new_password: e.target.value })}
                  sx={{ mb: 2 }} helperText="Min 8 characters" />
                <TextField fullWidth label="Confirm New Password" type="password" required
                  value={passwords.confirm}
                  onChange={e => setPasswords({ ...passwords, confirm: e.target.value })}
                  sx={{ mb: 2 }} />
                <Button type="submit" variant="contained" disabled={passLoading}>
                  {passLoading ? <CircularProgress size={20} color="inherit" /> : 'Change Password'}
                </Button>
              </Box>
            </CardContent>
          </Card>
        </Grid>

        {/* Danger Zone */}
        <Grid item xs={12} md={6}>
          <Card elevation={2} sx={{ border: '1px solid #ffcdd2' }}>
            <CardContent>
              <Typography variant="h6" fontWeight={600} color="error" sx={{ mb: 1 }}>Danger Zone</Typography>
              <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                Once you delete your account, there is no going back. All your data, portfolio, and transactions will be permanently removed.
              </Typography>
              <Button variant="outlined" color="error" onClick={() => setDeleteDialog(true)}>
                Delete Account
              </Button>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      <Dialog open={deleteDialog} onClose={() => setDeleteDialog(false)}>
        <DialogTitle>Delete Account</DialogTitle>
        <DialogContent>
          <Typography>
            Are you sure you want to permanently delete your account? This action cannot be undone.
          </Typography>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDeleteDialog(false)}>Cancel</Button>
          <Button color="error" variant="contained" onClick={handleDeleteAccount} disabled={deleteLoading}>
            {deleteLoading ? <CircularProgress size={20} /> : 'Yes, Delete My Account'}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}
