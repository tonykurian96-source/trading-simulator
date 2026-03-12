import React, { useState, useEffect, useCallback } from 'react';
import { useLocation } from 'react-router-dom';
import {
  Box, Grid, Card, CardContent, Typography, TextField, Button,
  MenuItem, Select, FormControl, InputLabel, CircularProgress,
  Alert, Divider, Chip, ToggleButton, ToggleButtonGroup, Dialog,
  DialogTitle, DialogContent, DialogActions, InputAdornment, IconButton
} from '@mui/material';
import { Search, TrendingUp, TrendingDown } from '@mui/icons-material';
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';

const RANGES = ['1D', '1M', '6M', '1Y', '5Y', 'MAX'];

export default function TradePage() {
  const { user, refreshUser } = useAuth();
  const location = useLocation();
  const [search, setSearch] = useState('');
  const [results, setResults] = useState([]);
  const [searching, setSearching] = useState(false);
  const [selected, setSelected] = useState(null);
  const [quote, setQuote] = useState(null);
  const [chart, setChart] = useState([]);
  const [range, setRange] = useState('1M');
  const [loadingQuote, setLoadingQuote] = useState(false);
  const [loadingChart, setLoadingChart] = useState(false);
  const [side, setSide] = useState('BUY');
  const [shares, setShares] = useState(1);
  const [orderType, setOrderType] = useState('MARKET');
  const [duration, setDuration] = useState('DAY');
  const [confirm, setConfirm] = useState(false);
  const [tradeLoading, setTradeLoading] = useState(false);
  const [tradeError, setTradeError] = useState('');
  const [tradeSuccess, setTradeSuccess] = useState('');
  const [holding, setHolding] = useState(null);

  // Handle incoming state from Portfolio (e.g. Sell button)
  useEffect(() => {
    if (location.state?.symbol) {
      setSide(location.state.side || 'BUY');
      selectStock(location.state.symbol);
    }
  }, [location.state]);

  const handleSearch = useCallback(async () => {
    if (!search.trim()) return;
    setSearching(true);
    try {
      const res = await api.get(`/stocks/search?q=${search}`);
      setResults(res.data);
    } catch { setResults([]); }
    finally { setSearching(false); }
  }, [search]);

  const selectStock = async (sym) => {
    setSelected(sym);
    setResults([]);
    setSearch(sym);
    setLoadingQuote(true);
    try {
      const [q, c] = await Promise.all([
        api.get(`/stocks/quote/${sym}`),
        api.get(`/stocks/chart/${sym}?range=${range}`),
      ]);
      setQuote(q.data);
      setChart(c.data);
    } catch (err) {
      setQuote(null);
    } finally { setLoadingQuote(false); }
    fetchHolding(sym);
  };

  const fetchHolding = async (sym) => {
    try {
      const res = await api.get(`/portfolio/holding/${sym}`);
      setHolding(res.data);
    } catch {
      setHolding(null);
    }
  };

  const loadChart = async (r) => {
    setRange(r);
    if (!selected) return;
    setLoadingChart(true);
    try {
      const res = await api.get(`/stocks/chart/${selected}?range=${r}`);
      setChart(res.data);
    } catch { } finally { setLoadingChart(false); }
  };

  const handleTrade = async () => {
    setTradeLoading(true);
    setTradeError('');
    try {
      await api.post('/portfolio/trade', {
        symbol: selected, side, shares: Number(shares),
        order_type: orderType, order_duration: duration,
      });
      const msg = side === 'BUY' 
        ? `Bought ${shares} share(s) of ${selected} for ₹${total.toLocaleString('en-IN')}`
        : `Sold ${shares} share(s) of ${selected}. ₹${total.toLocaleString('en-IN')} added to your account!`;
      setTradeSuccess(msg);
      setConfirm(false);
      await refreshUser();
      await fetchHolding(selected);
    } catch (err) {
      setTradeError(err.response?.data?.detail || 'Trade failed');
    } finally { setTradeLoading(false); }
  };

  const total = quote ? (quote.price * shares).toFixed(2) : 0;
  const priceColor = quote?.change >= 0 ? 'success.main' : 'error.main';

  return (
    <Box>
      <Typography variant="h4" fontWeight={700} sx={{ mb: 3 }}>Trade</Typography>
      {tradeSuccess && <Alert severity="success" sx={{ mb: 2 }} onClose={() => setTradeSuccess('')}>{tradeSuccess}</Alert>}

      <Grid container spacing={3}>
        {/* Search + Chart */}
        <Grid item xs={12} md={8}>
          <Card elevation={2} sx={{ mb: 3 }}>
            <CardContent>
              <Box sx={{ display: 'flex', gap: 1, mb: 2 }}>
                <TextField fullWidth placeholder="Search symbol or company (e.g. AAPL, Tesla)"
                  value={search} onChange={e => setSearch(e.target.value)}
                  onKeyDown={e => e.key === 'Enter' && handleSearch()}
                  InputProps={{ startAdornment: <InputAdornment position="start"><Search /></InputAdornment> }} />
                <Button variant="contained" onClick={handleSearch} disabled={searching}>
                  {searching ? <CircularProgress size={20} /> : 'Search'}
                </Button>
              </Box>
              {results.length > 0 && (
                <Box sx={{ border: '1px solid rgba(255,255,255,0.1)', borderRadius: 1, maxHeight: 220, overflow: 'auto', bgcolor: '#161b22' }}>
                  {results.map(r => (
                    <Box key={r.symbol} onClick={() => selectStock(r.symbol)}
                      sx={{
                        p: 1.5, cursor: 'pointer', display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                        '&:hover': { backgroundColor: 'rgba(0,200,83,0.1)', '& .sym': { color: '#00c853' } },
                        borderBottom: '1px solid rgba(255,255,255,0.06)',
                        transition: 'background 0.15s',
                      }}>
                      <Box>
                        <Typography fontWeight={700} className="sym" sx={{ color: '#e6edf3', transition: 'color 0.15s' }}>{r.symbol}</Typography>
                        <Typography variant="caption" color="text.secondary">{r.name}</Typography>
                      </Box>
                      <Chip label={r.exchange} size="small" variant="outlined" sx={{ color: '#8b949e', borderColor: 'rgba(255,255,255,0.15)' }} />
                    </Box>
                  ))}
                </Box>
              )}
            </CardContent>
          </Card>

          {loadingQuote && <Box sx={{ display: 'flex', justifyContent: 'center', py: 4 }}><CircularProgress /></Box>}

          {quote && !loadingQuote && (
            <Card elevation={2}>
              <CardContent>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 2 }}>
                  <Box>
                    <Typography variant="h5" fontWeight={800}>{quote.symbol}</Typography>
                    <Typography color="text.secondary">{quote.name}</Typography>
                  </Box>
                  <Box sx={{ textAlign: 'right' }}>
                    <Typography variant="h4" fontWeight={700}>₹{quote.price?.toFixed(2)}</Typography>
                    <Typography color={priceColor} sx={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-end', gap: 0.5 }}>
                      {quote.change >= 0 ? <TrendingUp fontSize="small" /> : <TrendingDown fontSize="small" />}
                      {quote.change >= 0 ? '+' : ''}{quote.change?.toFixed(2)} ({quote.change_pct?.toFixed(2)}%)
                    </Typography>
                  </Box>
                </Box>

                <Grid container spacing={2} sx={{ mb: 2 }}>
                  {[
                    ['Open', `₹${quote.open?.toFixed(2)}`],
                    ['High', `₹${quote.high?.toFixed(2)}`],
                    ['Low', `₹${quote.low?.toFixed(2)}`],
                    ['Prev Close', `₹${quote.previous_close?.toFixed(2)}`],
                    ['52W High', `₹${quote.fifty_two_week_high?.toFixed(2)}`],
                    ['52W Low', `₹${quote.fifty_two_week_low?.toFixed(2)}`],
                  ].map(([k, v]) => (
                    <Grid item xs={4} key={k}>
                      <Typography variant="caption" color="text.secondary">{k}</Typography>
                      <Typography variant="body2" fontWeight={600}>{v}</Typography>
                    </Grid>
                  ))}
                </Grid>

                <Box sx={{ display: 'flex', gap: 1, mb: 2, flexWrap: 'wrap' }}>
                  {RANGES.map(r => (
                    <Button key={r} size="small" variant={range === r ? 'contained' : 'outlined'}
                      onClick={() => loadChart(r)} sx={{ minWidth: 48 }}>{r}</Button>
                  ))}
                </Box>

                {loadingChart ? (
                  <Box sx={{ display: 'flex', justifyContent: 'center', height: 200, alignItems: 'center' }}>
                    <CircularProgress />
                  </Box>
                ) : chart.length > 0 ? (
                  <ResponsiveContainer width="100%" height={220}>
                    <AreaChart data={chart}>
                      <defs>
                        <linearGradient id="colorClose" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#00c853" stopOpacity={0.3} />
                          <stop offset="95%" stopColor="#00c853" stopOpacity={0} />
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.07)" />
                      <XAxis dataKey="datetime" tick={{ fontSize: 11, fill: '#8b949e' }}
                        tickFormatter={v => v?.slice(0, 10)} interval="preserveStartEnd" axisLine={{ stroke: 'rgba(255,255,255,0.1)' }} tickLine={false} />
                      <YAxis domain={['auto', 'auto']} tick={{ fontSize: 11, fill: '#8b949e' }}
                        tickFormatter={v => `₹${v}`} width={65} axisLine={false} tickLine={false} />
                      <Tooltip
                        formatter={v => [`₹${Number(v).toFixed(2)}`, 'Price']}
                        labelFormatter={l => l?.slice(0, 10)}
                        contentStyle={{ backgroundColor: '#1c2128', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 8, color: '#e6edf3' }}
                        labelStyle={{ color: '#8b949e', fontWeight: 600 }}
                      />
                      <Area type="monotone" dataKey="close" stroke="#00c853" fill="url(#colorClose)" strokeWidth={2} dot={false} />
                    </AreaChart>
                  </ResponsiveContainer>
                ) : null}
              </CardContent>
            </Card>
          )}
        </Grid>

        {/* Trade Form */}
        <Grid item xs={12} md={4}>
          <Card elevation={2}>
            <CardContent>
              <Typography variant="h6" fontWeight={600} sx={{ mb: 2 }}>Place Order</Typography>
              <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                Cash available: <strong>₹{user?.cash_balance?.toLocaleString('en-IN', { minimumFractionDigits: 2 })}</strong>
              </Typography>

              <ToggleButtonGroup value={side} exclusive onChange={(_, v) => v && setSide(v)} fullWidth sx={{ mb: 2 }}>
                <ToggleButton value="BUY" sx={{ '&.Mui-selected': { backgroundColor: 'success.main', color: 'white' } }}>
                  Buy
                </ToggleButton>
                <ToggleButton value="SELL" sx={{ '&.Mui-selected': { backgroundColor: 'error.main', color: 'white' } }}>
                  Sell
                </ToggleButton>
              </ToggleButtonGroup>

              <TextField fullWidth label="Shares" type="number" value={shares}
                onChange={e => {
                  const val = Number(e.target.value);
                  setShares(val > 0 ? val : '');
                }}
                inputProps={{ 
                  min: 0.000001, 
                  max: side === 'SELL' ? holding?.shares : undefined,
                  step: 'any'
                }} sx={{ 
                  mb: 1,
                  '& input[type=number]::-webkit-outer-spin-button': { WebkitAppearance: 'none', margin: 0 },
                  '& input[type=number]::-webkit-inner-spin-button': { WebkitAppearance: 'none', margin: 0 },
                  '& input[type=number]': { MozAppearance: 'textfield' },
                }} />

              {side === 'SELL' && holding?.shares > 0 && (
                <Box sx={{ display: 'flex', gap: 1, mb: 2 }}>
                  <Button size="small" variant="outlined" sx={{ flex: 1, fontSize: '0.7rem' }}
                    onClick={() => setShares(Math.floor(holding.shares / 2))}>50%</Button>
                  <Button size="small" variant="outlined" sx={{ flex: 1, fontSize: '0.7rem' }}
                    onClick={() => setShares(holding.shares)}>MAX</Button>
                </Box>
              )}

              {holding?.shares > 0 && (
                <Typography variant="caption" sx={{ display: 'block', mb: 2, color: '#00c853', fontWeight: 600 }}>
                  You own {holding.shares} share{holding.shares !== 1 ? 's' : ''}
                </Typography>
              )}

              <FormControl fullWidth sx={{ mb: 2 }}>
                <InputLabel>Order Type</InputLabel>
                <Select value={orderType} label="Order Type" onChange={e => setOrderType(e.target.value)}>
                  <MenuItem value="MARKET">Market Order</MenuItem>
                  <MenuItem value="LIMIT">Limit Order</MenuItem>
                </Select>
              </FormControl>

              <FormControl fullWidth sx={{ mb: 2 }}>
                <InputLabel>Duration</InputLabel>
                <Select value={duration} label="Duration" onChange={e => setDuration(e.target.value)}>
                  <MenuItem value="DAY">Day Only</MenuItem>
                  <MenuItem value="GTC">Good Till Cancelled</MenuItem>
                </Select>
              </FormControl>

              <Divider sx={{ my: 2 }} />

              <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                <Typography>Market Price</Typography>
                <Typography fontWeight={600}>₹{quote?.price?.toFixed(2) || '—'}</Typography>
              </Box>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 2 }}>
                <Typography>Estimated Total</Typography>
                <Typography fontWeight={700} color={side === 'BUY' ? 'error.main' : 'success.main'}>
                  ₹{total}
                </Typography>
              </Box>

              {tradeError && <Alert severity="error" sx={{ mb: 2 }}>{tradeError}</Alert>}

              <Button fullWidth variant="contained" size="large"
                color={side === 'BUY' ? 'success' : 'error'}
                disabled={!quote || !selected}
                onClick={() => { setTradeError(''); setConfirm(true); }}>
                Review {side} Order
              </Button>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Confirm Dialog */}
      <Dialog open={confirm} onClose={() => setConfirm(false)}>
        <DialogTitle>Confirm {side} Order</DialogTitle>
        <DialogContent>
          <Box sx={{ minWidth: 300 }}>
            {[
              ['Symbol', selected], ['Action', side], ['Shares', shares],
              ['Price', `₹${quote?.price?.toFixed(2)}`],
              ['Order Type', orderType], ['Duration', duration],
              ['Total', `₹${total}`],
            ].map(([k, v]) => (
              <Box key={k} sx={{
                display: 'flex', justifyContent: 'space-between', py: 1,
                borderBottom: '1px solid rgba(255,255,255,0.07)'
              }}>
                <Typography color="text.secondary">{k}</Typography>
                <Typography fontWeight={600}>{v}</Typography>
              </Box>
            ))}
          </Box>
        </DialogContent>
        <DialogActions sx={{ p: 2 }}>
          <Button onClick={() => setConfirm(false)}>Cancel</Button>
          <Button variant="contained" color={side === 'BUY' ? 'success' : 'error'}
            onClick={handleTrade} disabled={tradeLoading}>
            {tradeLoading ? <CircularProgress size={20} /> : `Confirm ${side}`}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}
