import React, { useState } from 'react';
import { Outlet, useNavigate, useLocation } from 'react-router-dom';
import {
  Box, Drawer, AppBar, Toolbar, Typography, List, ListItem,
  ListItemButton, ListItemIcon, ListItemText, IconButton,
  Avatar, Menu, MenuItem, Divider, useMediaQuery, useTheme
} from '@mui/material';
import {
  Dashboard, AccountBalanceWallet, TrendingUp, Newspaper,
  Receipt, Settings, Menu as MenuIcon, Logout, Person
} from '@mui/icons-material';
import { useAuth } from '../../context/AuthContext';

const DRAWER_WIDTH = 240;

const NAV_ITEMS = [
  { label: 'Dashboard', icon: <Dashboard />, path: '/dashboard' },
  { label: 'Portfolio', icon: <AccountBalanceWallet />, path: '/portfolio' },
  { label: 'Trade', icon: <TrendingUp />, path: '/trade' },
  { label: 'News', icon: <Newspaper />, path: '/news' },
  { label: 'Transactions', icon: <Receipt />, path: '/transactions' },
  { label: 'Settings', icon: <Settings />, path: '/settings' },
];

export default function Layout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));
  const [mobileOpen, setMobileOpen] = useState(false);
  const [anchorEl, setAnchorEl] = useState(null);

  const handleNavClick = (path) => {
    navigate(path);
    if (isMobile) setMobileOpen(false);
  };

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const drawerContent = (
    <Box sx={{ height: '100%', display: 'flex', flexDirection: 'column', bgcolor: '#0d1117' }}>
      <Toolbar sx={{ px: 2 }}>
        <TrendingUp sx={{ color: '#00c853', mr: 1, fontSize: 28 }} />
        <Typography variant="h6" fontWeight={800} sx={{ color: '#e6edf3', letterSpacing: '-0.5px' }}>
          Trade Simulator
        </Typography>
      </Toolbar>
      <Divider sx={{ borderColor: 'rgba(255,255,255,0.07)' }} />
      <List sx={{ flex: 1, px: 1.5, pt: 1.5 }}>
        {NAV_ITEMS.map(item => {
          const active = location.pathname === item.path;
          return (
            <ListItem key={item.path} disablePadding sx={{ mb: 0.5 }}>
              <ListItemButton
                onClick={() => handleNavClick(item.path)}
                selected={active}
                sx={{
                  borderRadius: 2,
                  color: active ? '#00c853' : '#8b949e',
                  '&.Mui-selected': {
                    backgroundColor: 'rgba(0, 200, 83, 0.1)',
                    color: '#00c853',
                    '& .MuiListItemIcon-root': { color: '#00c853' },
                    '&:hover': { backgroundColor: 'rgba(0, 200, 83, 0.15)' },
                    borderLeft: '3px solid #00c853',
                  },
                  '&:hover': {
                    backgroundColor: 'rgba(255,255,255,0.05)',
                    color: '#e6edf3',
                    '& .MuiListItemIcon-root': { color: '#e6edf3' },
                  },
                  borderLeft: '3px solid transparent',
                }}
              >
                <ListItemIcon sx={{ minWidth: 40, color: 'inherit' }}>{item.icon}</ListItemIcon>
                <ListItemText
                  primary={item.label}
                  primaryTypographyProps={{ fontWeight: active ? 700 : 400, fontSize: '0.9rem' }}
                />
              </ListItemButton>
            </ListItem>
          );
        })}
      </List>
      <Divider sx={{ borderColor: 'rgba(255,255,255,0.07)' }} />
      <Box sx={{ p: 2 }}>
        <Typography variant="caption" sx={{ color: '#8b949e', display: 'block', mb: 0.5 }}>
          Cash Balance
        </Typography>
        <Typography variant="body2" fontWeight={700} sx={{ color: '#00c853', fontFeatureSettings: '"tnum"' }}>
          ₹{user?.cash_balance?.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
        </Typography>
      </Box>
      <Box sx={{ px: 2, pb: 1.5 }}>
        <Typography variant="caption" sx={{ color: 'rgba(139,148,158,0.5)', fontSize: '0.68rem' }}>
          © {new Date().getFullYear()} Tony Kurian
        </Typography>
      </Box>
    </Box>
  );

  return (
    <Box sx={{ display: 'flex', minHeight: '100vh' }}>
      <AppBar position="fixed" sx={{ zIndex: theme.zIndex.drawer + 1, bgcolor: '#0d1117', borderBottom: '1px solid rgba(255,255,255,0.07)', boxShadow: 'none' }}>
        <Toolbar>
          {isMobile && (
            <IconButton color="inherit" edge="start" onClick={() => setMobileOpen(!mobileOpen)} sx={{ mr: 2 }}>
              <MenuIcon />
            </IconButton>
          )}
          {isMobile && (
            <Box sx={{ display: 'flex', alignItems: 'center', mr: 1 }}>
              <TrendingUp sx={{ color: '#00c853', mr: 0.5, fontSize: 22 }} />
            </Box>
          )}
          <Typography variant="h6" fontWeight={800} sx={{ flexGrow: 1, color: '#e6edf3', letterSpacing: '-0.5px' }}>
            {isMobile ? 'Trade Simulator' : 'Trade Simulator'}
          </Typography>
          <IconButton onClick={e => setAnchorEl(e.currentTarget)} color="inherit">
            <Avatar sx={{ width: 34, height: 34, bgcolor: 'rgba(0,200,83,0.15)', color: '#00c853', fontSize: 14, fontWeight: 700, border: '2px solid #00c853' }}>
              {user?.first_name?.[0]}{user?.last_name?.[0]}
            </Avatar>
          </IconButton>
          <Menu anchorEl={anchorEl} open={Boolean(anchorEl)} onClose={() => setAnchorEl(null)}
            PaperProps={{ sx: { bgcolor: '#161b22', border: '1px solid rgba(255,255,255,0.1)', minWidth: 180 } }}>
            <MenuItem disabled>
              <Typography variant="body2" sx={{ color: '#8b949e' }}>
                {user?.first_name} {user?.last_name}
              </Typography>
            </MenuItem>
            <Divider sx={{ borderColor: 'rgba(255,255,255,0.07)' }} />
            <MenuItem onClick={() => { navigate('/settings'); setAnchorEl(null); }} sx={{ '&:hover': { bgcolor: 'rgba(255,255,255,0.05)' } }}>
              <Person fontSize="small" sx={{ mr: 1, color: '#8b949e' }} /> Profile
            </MenuItem>
            <MenuItem onClick={handleLogout} sx={{ color: '#ff1744', '&:hover': { bgcolor: 'rgba(255,23,68,0.08)' } }}>
              <Logout fontSize="small" sx={{ mr: 1 }} /> Logout
            </MenuItem>
          </Menu>
        </Toolbar>
      </AppBar>

      {isMobile ? (
        <Drawer variant="temporary" open={mobileOpen} onClose={() => setMobileOpen(false)}
          ModalProps={{ keepMounted: true }}
          sx={{ '& .MuiDrawer-paper': { width: DRAWER_WIDTH } }}>
          {drawerContent}
        </Drawer>
      ) : (
        <Drawer variant="permanent"
          sx={{ width: DRAWER_WIDTH, flexShrink: 0,
            '& .MuiDrawer-paper': { width: DRAWER_WIDTH, boxSizing: 'border-box' } }}>
          {drawerContent}
        </Drawer>
      )}

      <Box component="main" sx={{ flexGrow: 1, p: 3, mt: 8, backgroundColor: 'background.default', minHeight: '100vh' }}>
        <Outlet />
      </Box>
    </Box>
  );
}
