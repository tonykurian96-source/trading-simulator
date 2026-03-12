import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Box, Grid, Card, CardContent, Typography, Button, CircularProgress,
  Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Chip,
  Dialog, DialogContent, DialogActions, TextField, Alert,
  InputAdornment
} from '@mui/material';
import {
  TrendingUp, TrendingDown, AccountBalance, ShowChart, AddCircleOutline,
  CheckCircle, Lock, Sell
} from '@mui/icons-material';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';

function StatCard({ title, value, subtitle, icon, color = 'primary.main', positive }) {
  return (
    <Card elevation={2} sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
      <CardContent sx={{ flexGrow: 1, display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
          <Box>
            <Typography variant="body2" color="text.secondary" gutterBottom>{title}</Typography>
            <Box sx={{ display: 'flex', alignItems: 'baseline', flexWrap: 'wrap', gap: 1 }}>
              <Typography variant="h5" fontWeight={700}
                color={positive === undefined ? 'text.primary' : positive ? 'success.main' : 'error.main'}>
                {value}
              </Typography>
              {subtitle && (
                <Typography variant="caption" fontWeight={600}
                  color={positive ? 'success.main' : 'error.main'}>
                  ({subtitle})
                </Typography>
              )}
            </Box>
          </Box>
          <Box sx={{ color, opacity: 0.8 }}>{icon}</Box>
        </Box>
      </CardContent>
    </Card>
  );
}

export default function DashboardPage() {
  const { user, refreshUser } = useAuth();
  const navigate = useNavigate();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  // Add Cash state
  const [addCashOpen, setAddCashOpen] = useState(false);
  const [payStep, setPayStep] = useState(0); // 0=amount, 1=success
  const [cashAmount, setCashAmount] = useState('');
  const [cashLoading, setCashLoading] = useState(false);
  const [cashError, setCashError] = useState('');

  const fetchDashboard = () => {
    setLoading(true);
    api.get('/dashboard/')
      .then(res => setData(res.data))
      .catch(console.error)
      .finally(() => setLoading(false));
  };

  useEffect(() => { fetchDashboard(); }, []);

  const openDialog = () => {
    setPayStep(0); setCashAmount(''); setCashError('');
    setAddCashOpen(true);
  };

  const handleAddCash = async () => {
    const amount = parseFloat(cashAmount);
    if (!amount || amount <= 0 || amount > 10000) {
      setCashError('Enter an amount between ₹1 and ₹10,000'); return;
    }
    setCashError('');
    setCashLoading(true);
    try {
      await api.post('/users/me/add-cash', { amount });
      await refreshUser();
      fetchDashboard();
      setPayStep(1);
    } catch (err) {
      setCashError(err.response?.data?.detail || 'Failed to add cash. Please try again.');
    } finally {
      setCashLoading(false);
    }
  };

  const PRESETS = [500, 1000, 2500, 5000, 10000];

  const incrementAmount = (step) => {
    const current = parseFloat(cashAmount) || 0;
    const next = Math.min(10000, Math.max(0, current + step));
    setCashAmount(next > 0 ? String(next) : '');
    setCashError('');
  };

  const fmt = (n) => `₹${Number(n || 0).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
  const fmtPct = (n) => `${n >= 0 ? '+' : ''}${Number(n || 0).toFixed(2)}%`;

  if (loading) return <Box sx={{ display: 'flex', justifyContent: 'center', mt: 8 }}><CircularProgress /></Box>;

  const gain = data?.total_gain_loss || 0;
  const gainPct = data?.total_gain_loss_pct || 0;

  return (
    <Box>
      <Box sx={{ mb: 4, display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: 2 }}>
        <Box>
          <Typography variant="h4" fontWeight={700}>
            {data?.recent_transactions?.length > 0 ? 'Welcome back' : 'Welcome'}, {user?.first_name}! 👋
          </Typography>
          <Typography color="text.secondary">Here's your portfolio overview</Typography>
        </Box>
        <Button
          variant="outlined"
          color="primary"
          startIcon={<AddCircleOutline />}
          onClick={openDialog}
          sx={{ borderColor: 'rgba(0,200,83,0.5)', '&:hover': { borderColor: '#00c853', bgcolor: 'rgba(0,200,83,0.08)' } }}
        >
          Add Cash
        </Button>
      </Box>

      <Grid container spacing={3} sx={{ mb: 4, alignItems: 'stretch' }}>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard title="Total Portfolio Value" value={fmt(data?.total_value)}
            icon={<ShowChart fontSize="large" />} />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard title="Cash Balance" value={fmt(data?.cash_balance)}
            icon={<AccountBalance fontSize="large" />} />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard title="Portfolio Value" value={fmt(data?.portfolio_value)}
            icon={<ShowChart fontSize="large" />} />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard title="Total Gain / Loss" value={fmt(gain)}
            subtitle={fmtPct(gainPct)}
            icon={gain >= 0 ? <TrendingUp fontSize="large" /> : <TrendingDown fontSize="large" />}
            positive={gain >= 0} />
        </Grid>
      </Grid>

      <Grid container spacing={3}>
        <Grid item xs={12} md={7}>
          <Card elevation={2}>
            <CardContent>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                <Typography variant="h6" fontWeight={600}>Recent Transactions</Typography>
                <Button size="small" onClick={() => navigate('/transactions')}>View All</Button>
              </Box>
              {data?.recent_transactions?.length > 0 ? (
                <TableContainer>
                  <Table size="small">
                    <TableHead>
                      <TableRow>
                        <TableCell>Symbol</TableCell>
                        <TableCell>Type</TableCell>
                        <TableCell align="right">Shares</TableCell>
                        <TableCell align="right">Price</TableCell>
                        <TableCell align="right">Total</TableCell>
                      </TableRow>
                    </TableHead>
                    <TableBody>
                      {data.recent_transactions.map(t => (
                        <TableRow key={t.id} hover>
                          <TableCell><Typography fontWeight={600}>{t.symbol}</Typography></TableCell>
                          <TableCell>
                            <Chip label={t.side} size="small"
                              color={t.side === 'BUY' ? 'success' : 'error'}
                              sx={{ fontWeight: 700, minWidth: 60 }} />
                          </TableCell>
                          <TableCell align="right">{t.shares}</TableCell>
                          <TableCell align="right">{fmt(t.price)}</TableCell>
                          <TableCell align="right">
                            <Typography fontWeight={700} color={t.side === 'BUY' ? 'success.main' : 'error.main'}>
                              {fmt(t.total_amount)}
                            </Typography>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </TableContainer>
              ) : (
                <Box sx={{ textAlign: 'center', py: 4 }}>
                  <Typography color="text.secondary">No transactions yet</Typography>
                  <Button variant="contained" sx={{ mt: 2 }} onClick={() => navigate('/trade')}>
                    Make Your First Trade
                  </Button>
                </Box>
              )}
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} md={5}>
          <Card elevation={2}>
            <CardContent>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                <Typography variant="h6" fontWeight={600}>Top Holdings</Typography>
                <Button size="small" onClick={() => navigate('/portfolio')}>View All</Button>
              </Box>
              {data?.top_holdings?.length > 0 ? (
                data.top_holdings.map(h => (
                  <Box key={h.symbol} sx={{
                    display: 'flex', justifyContent: 'space-between',
                    alignItems: 'center', py: 1.5, borderBottom: '1px solid rgba(255,255,255,0.06)'
                  }}>
                    <Box>
                      <Typography fontWeight={600}>{h.symbol}</Typography>
                      <Typography variant="caption" color="text.secondary">{h.shares} shares</Typography>
                    </Box>
                    <Box sx={{ textAlign: 'right', display: 'flex', alignItems: 'center', gap: 2 }}>
                      <Box>
                        <Typography fontWeight={600}>₹{h.current_price?.toFixed(2)}</Typography>
                        <Typography variant="caption"
                          color={h.gain_loss >= 0 ? 'success.main' : 'error.main'}>
                          {h.gain_loss >= 0 ? '+' : ''}{h.gain_loss_pct?.toFixed(2)}%
                        </Typography>
                      </Box>
                      <Button 
                        size="small" 
                        variant="soft" 
                        color="error"
                        sx={{ 
                          minWidth: 40, p: 0.5, 
                          bgcolor: 'rgba(255,23,68,0.08)',
                          '&:hover': { bgcolor: 'rgba(255,23,68,0.15)' }
                        }}
                        onClick={() => navigate('/trade', { state: { symbol: h.symbol, side: 'SELL' } })}
                      >
                        <Sell sx={{ fontSize: 18 }} />
                      </Button>
                    </Box>
                  </Box>
                ))
              ) : (
                <Box sx={{ textAlign: 'center', py: 4 }}>
                  <Typography color="text.secondary">No holdings yet</Typography>
                  <Button variant="outlined" sx={{ mt: 2 }} onClick={() => navigate('/trade')}>
                    Start Trading
                  </Button>
                </Box>
              )}
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* === ADD CASH DIALOG === */}
      <Dialog open={addCashOpen} onClose={() => !cashLoading && setAddCashOpen(false)}
        maxWidth="xs" fullWidth
        PaperProps={{ sx: { bgcolor: '#0d1117', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 3, overflow: 'hidden' } }}>

        {/* Header */}
        <Box sx={{ bgcolor: 'rgba(0,200,83,0.08)', borderBottom: '1px solid rgba(0,200,83,0.15)', px: 3, pt: 2.5, pb: 2 }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
            <Box sx={{ bgcolor: '#00c853', borderRadius: '50%', p: 0.7, display: 'flex' }}>
              <Lock sx={{ fontSize: 16, color: '#000' }} />
            </Box>
            <Box>
              <Typography variant="h6" fontWeight={800} sx={{ color: '#e6edf3', lineHeight: 1.2 }}>
                {payStep === 0 ? 'Add Virtual Cash' : 'Cash Added Successfully'}
              </Typography>
              <Typography variant="caption" sx={{ color: '#8b949e' }}>
                {payStep === 0 ? 'Add free virtual cash · Max ₹10,000 per deposit'
                  : 'Cash credited to your account'}
              </Typography>
            </Box>
          </Box>
          {/* Step indicators */}
          <Box sx={{ display: 'flex', gap: 1, mt: 2 }}>
            {['Amount', 'Done'].map((s, i) => (
              <Box key={s} sx={{
                flex: 1, height: 3, borderRadius: 4,
                bgcolor: i <= payStep ? '#00c853' : 'rgba(255,255,255,0.12)',
                transition: 'background 0.4s'
              }} />
            ))}
          </Box>
        </Box>

        <DialogContent sx={{ pt: 2.5 }}>

          {/* STEP 0: Select Amount */}
          {payStep === 0 && (
            <>
              {cashError && <Alert severity="error" sx={{ mb: 2 }}>{cashError}</Alert>}
              <Typography variant="body2" color="text.secondary" sx={{ mb: 1.5 }}>Quick select:</Typography>
              <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap', mb: 2.5 }}>
                {PRESETS.map(p => (
                  <Button key={p} size="small" variant={cashAmount === String(p) ? 'contained' : 'outlined'}
                    color="primary" onClick={() => { setCashAmount(String(p)); setCashError(''); }}
                    sx={{ flex: '1 1 55px', fontSize: '0.78rem', py: 0.7 }}>
                    ₹{p >= 1000 ? `${p / 1000}K` : p}
                  </Button>
                ))}
              </Box>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2 }}>
                <Button variant="outlined" onClick={() => incrementAmount(-500)}
                  disabled={!cashAmount || parseFloat(cashAmount) <= 0}
                  sx={{
                    minWidth: 44, height: 56, fontSize: '1.2rem', fontWeight: 900,
                    color: '#ff1744', borderColor: 'rgba(255,23,68,0.4)',
                    '&:hover': { borderColor: '#ff1744', bgcolor: 'rgba(255,23,68,0.08)' },
                    '&.Mui-disabled': { color: 'rgba(255,23,68,0.2)', borderColor: 'rgba(255,255,255,0.05)' }
                  }}>▼</Button>
                <TextField fullWidth label="Amount" type="number" value={cashAmount}
                  onChange={e => { setCashAmount(e.target.value); setCashError(''); }}
                  InputProps={{ startAdornment: <InputAdornment position="start">₹</InputAdornment> }}
                  inputProps={{ min: 1, max: 10000, step: 100 }}
                  sx={{
                    '& input[type=number]::-webkit-outer-spin-button': { WebkitAppearance: 'none', margin: 0 },
                    '& input[type=number]::-webkit-inner-spin-button': { WebkitAppearance: 'none', margin: 0 },
                    '& input[type=number]': { MozAppearance: 'textfield' },
                  }} />
                <Button variant="outlined" onClick={() => incrementAmount(500)}
                  disabled={parseFloat(cashAmount) >= 10000}
                  sx={{
                    minWidth: 44, height: 56, fontSize: '1.2rem', fontWeight: 900,
                    color: '#00c853', borderColor: 'rgba(0,200,83,0.4)',
                    '&:hover': { borderColor: '#00c853', bgcolor: 'rgba(0,200,83,0.08)' },
                    '&.Mui-disabled': { color: 'rgba(0,200,83,0.2)', borderColor: 'rgba(255,255,255,0.05)' }
                  }}>▲</Button>
              </Box>
              {cashAmount && parseFloat(cashAmount) > 0 && (
                <Box sx={{ p: 1.5, bgcolor: 'rgba(0,200,83,0.06)', borderRadius: 2, border: '1px solid rgba(0,200,83,0.15)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <Typography variant="body2" color="text.secondary">You will receive</Typography>
                  <Typography variant="body2" fontWeight={700} color="primary">
                    ₹{parseFloat(cashAmount).toLocaleString('en-IN', { minimumFractionDigits: 2 })} <span style={{ color: '#00c853', fontWeight: 900 }}>FREE</span>
                  </Typography>
                </Box>
              )}
            </>
          )}



          {/* STEP 1: Success */}
          {payStep === 1 && (
            <Box sx={{ textAlign: 'center', py: 3 }}>
              <CheckCircle sx={{ fontSize: 72, color: '#00c853', mb: 2 }} />
              <Typography variant="h6" fontWeight={800} sx={{ mb: 0.5 }}>Cash Added Successfully!</Typography>
              <Typography color="text.secondary" sx={{ mb: 2 }}>
                <strong style={{ color: '#00c853' }}>
                  ₹{parseFloat(cashAmount).toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                </strong>{' '}virtual cash has been added to your account.
              </Typography>
              <Box sx={{ p: 1.5, bgcolor: 'rgba(0,200,83,0.06)', borderRadius: 2, border: '1px solid rgba(0,200,83,0.15)' }}>
                <Typography variant="caption" color="text.secondary">Transaction ID</Typography>
                <Typography variant="body2" fontWeight={700} sx={{ fontFamily: 'monospace', color: '#8b949e' }}>
                  TXN{Date.now().toString().slice(-10)}
                </Typography>
              </Box>
            </Box>
          )}
        </DialogContent>

        <DialogActions sx={{ px: 3, pb: 2.5, gap: 1 }}>
          {payStep === 0 && (
            <>
              <Button onClick={() => setAddCashOpen(false)} sx={{ color: 'text.secondary' }}>Cancel</Button>
              <Button variant="contained" color="primary" onClick={handleAddCash}
                disabled={!cashAmount || cashLoading} sx={{ flex: 1, py: 1.2, fontWeight: 700 }}>
                {cashLoading ? 'Adding…' : `Add ₹${cashAmount ? parseFloat(cashAmount).toLocaleString('en-IN') : '—'}`}
              </Button>
            </>
          )}
          {payStep === 1 && (
            <Button fullWidth variant="contained" color="primary"
              onClick={() => setAddCashOpen(false)} sx={{ py: 1.2, fontWeight: 700 }}>
              Done
            </Button>
          )}
        </DialogActions>
      </Dialog>
    </Box>
  );
}
