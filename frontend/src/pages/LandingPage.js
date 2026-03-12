import React from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Box, Container, Typography, Button, Grid, Card, CardContent, AppBar,
  Toolbar, Chip
} from '@mui/material';
import { TrendingUp, Security, BarChart, Newspaper } from '@mui/icons-material';

const FEATURES = [
  { icon: <TrendingUp fontSize="large" color="primary" />, title: 'Real-Time Trading', desc: 'Trade stocks with live market data. Practice buying and selling with real prices.' },
  { icon: <BarChart fontSize="large" color="primary" />, title: 'Portfolio Analytics', desc: 'Track your portfolio performance with detailed charts and statistics.' },
  { icon: <Newspaper fontSize="large" color="primary" />, title: 'Financial News', desc: 'Stay updated with the latest financial news and market developments.' },
  { icon: <Security fontSize="large" color="primary" />, title: 'Risk-Free Learning', desc: 'Start with ₹10,000 virtual cash. Learn trading without any real money risk.' },
];

export default function LandingPage() {
  const navigate = useNavigate();
  return (
    <Box sx={{ minHeight: '100vh', backgroundColor: '#0d1117' }}>
      <AppBar position="static" elevation={0} sx={{ backgroundColor: '#0d1117', borderBottom: '1px solid rgba(255,255,255,0.07)' }}>
        <Toolbar>
          <TrendingUp sx={{ color: '#00c853', mr: 1 }} />
          <Typography variant="h6" fontWeight={800} sx={{ color: '#e6edf3', flexGrow: 1, letterSpacing: '-0.5px' }}>
            Trade Simulator
          </Typography>
          <Button onClick={() => navigate('/login')} sx={{ mr: 1, color: '#8b949e', '&:hover': { color: '#e6edf3', bgcolor: 'rgba(255,255,255,0.05)' } }}>Login</Button>
          <Button variant="contained" onClick={() => navigate('/register')} color="primary">Get Started</Button>
        </Toolbar>
      </AppBar>

      {/* Hero */}
      <Box sx={{ background: 'linear-gradient(135deg, #0d1117 0%, #0a2e0a 50%, #0d1117 100%)', color: 'white', py: 14, borderBottom: '1px solid rgba(0,200,83,0.15)' }}>
        <Container maxWidth="md" sx={{ textAlign: 'center' }}>
          <Chip label="100% Free · No Real Money" sx={{ mb: 3, backgroundColor: 'rgba(0,200,83,0.12)', color: '#00c853', border: '1px solid rgba(0,200,83,0.3)', fontWeight: 600 }} />
          <Typography variant="h2" fontWeight={800} gutterBottom sx={{ fontSize: { xs: '2.5rem', md: '3.5rem' }, color: '#e6edf3', letterSpacing: '-1px' }}>
            Learn to Trade Stocks
          </Typography>
          <Typography variant="h5" sx={{ mb: 5, opacity: 0.7, fontWeight: 300, color: '#e6edf3' }}>
            Practice with ₹10,000 virtual cash. Real market data. Zero risk.
          </Typography>
          <Box sx={{ display: 'flex', gap: 2, justifyContent: 'center', flexWrap: 'wrap' }}>
            <Button variant="contained" size="large" color="primary"
              sx={{ fontWeight: 700, px: 5, py: 1.5, fontSize: '1rem' }}
              onClick={() => navigate('/register')}>
              Start Trading Free
            </Button>
            <Button variant="outlined" size="large"
              sx={{ borderColor: 'rgba(255,255,255,0.2)', color: '#e6edf3', px: 4,
                '&:hover': { borderColor: '#00c853', backgroundColor: 'rgba(0,200,83,0.08)' } }}
              onClick={() => navigate('/login')}>
              Login
            </Button>
          </Box>
        </Container>
      </Box>

      {/* Features */}
      <Container maxWidth="lg" sx={{ py: 10 }}>
        <Typography variant="h4" fontWeight={700} textAlign="center" gutterBottom sx={{ color: '#e6edf3' }}>
          Everything You Need to Learn Trading
        </Typography>
        <Typography variant="subtitle1" textAlign="center" color="text.secondary" sx={{ mb: 6 }}>
          A complete platform to practice and improve your investment skills
        </Typography>
        <Grid container spacing={4}>
          {FEATURES.map((f, i) => (
            <Grid item xs={12} sm={6} md={3} key={i}>
              <Card sx={{ height: '100%', textAlign: 'center', p: 1, bgcolor: '#161b22', border: '1px solid rgba(255,255,255,0.07)' }}>
                <CardContent>
                  <Box sx={{ mb: 2 }}>{f.icon}</Box>
                  <Typography variant="h6" fontWeight={600} gutterBottom sx={{ color: '#e6edf3' }}>{f.title}</Typography>
                  <Typography variant="body2" color="text.secondary">{f.desc}</Typography>
                </CardContent>
              </Card>
            </Grid>
          ))}
        </Grid>
      </Container>

      {/* Stats */}
      <Box sx={{ backgroundColor: 'rgba(0,200,83,0.06)', borderTop: '1px solid rgba(0,200,83,0.15)', borderBottom: '1px solid rgba(0,200,83,0.15)', py: 6 }}>
        <Container maxWidth="lg">
          <Grid container spacing={4} justifyContent="center" textAlign="center">
            {[['₹10,000', 'Starting Balance'], ['Real-Time', 'Market Data'], ['Unlimited', 'Trades'], ['Free', 'Forever']].map(([v, l]) => (
              <Grid item xs={6} md={3} key={l}>
                <Typography variant="h3" fontWeight={800} sx={{ color: '#00c853' }}>{v}</Typography>
                <Typography variant="body1" sx={{ color: '#8b949e' }}>{l}</Typography>
              </Grid>
            ))}
          </Grid>
        </Container>
      </Box>

      {/* CTA */}
      <Container maxWidth="sm" sx={{ py: 10, textAlign: 'center' }}>
        <Typography variant="h4" fontWeight={700} gutterBottom sx={{ color: '#e6edf3' }}>Ready to Start?</Typography>
        <Typography color="text.secondary" sx={{ mb: 4 }}>
          Create your free account and start trading in minutes.
        </Typography>
        <Button variant="contained" size="large" color="primary" onClick={() => navigate('/register')}
          sx={{ px: 6, py: 1.5, fontWeight: 700, fontSize: '1.1rem' }}>
          Create Free Account
        </Button>
      </Container>

      {/* Footer */}
      <Box sx={{ borderTop: '1px solid rgba(255,255,255,0.07)', py: 3, textAlign: 'center' }}>
        <Typography variant="body2" color="text.secondary">
          © 2026 Tony kurian.
        </Typography>
      </Box>
    </Box>
  );
}
