import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Box, Card, CardContent, Grid, Typography, CircularProgress,
  Table, TableBody, TableCell, TableContainer, TableHead, TableRow,
  Paper, Chip, LinearProgress, Button,
  Dialog, DialogTitle, DialogContent, DialogContentText, DialogActions
} from '@mui/material';
import { TrendingUp, TrendingDown, Sell } from '@mui/icons-material';
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';
import api from '../services/api';

export default function PortfolioPage() {
  const [portfolio, setPortfolio] = useState(null);
  const [loading, setLoading] = useState(true);
  const [sellOrder, setSellOrder] = useState(null); // { symbol, shares, company_name }
  const [selling, setSelling] = useState(false);
  const navigate = useNavigate();

  const fetchPortfolio = () => {
    setLoading(true);
    api.get('/portfolio/')
      .then(res => setPortfolio(res.data))
      .catch(console.error)
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchPortfolio();
  }, []);

  const handleSellAll = async () => {
    setSelling(true);
    try {
      await api.post('/portfolio/trade', {
        symbol: sellOrder.symbol,
        side: 'SELL',
        shares: sellOrder.shares,
        order_type: 'MARKET',
        order_duration: 'DAY'
      });
      setSellOrder(null);
      fetchPortfolio();
    } catch (err) {
      alert(err.response?.data?.detail || 'Sell failed');
    } finally {
      setSelling(false);
    }
  };

  const fmt = (n) => `₹${Number(n || 0).toLocaleString('en-IN', { minimumFractionDigits: 2 })}`;
  const fmtPct = (n) => `${n >= 0 ? '+' : ''}${Number(n || 0).toFixed(2)}%`;

  if (loading) return <Box sx={{ display: 'flex', justifyContent: 'center', mt: 8 }}><CircularProgress /></Box>;

  const gain = portfolio?.total_gain_loss || 0;
  const gainPct = portfolio?.total_gain_loss_pct || 0;
  const total = portfolio?.total_value || 0;
  const portfolioVal = portfolio?.portfolio_value || 0;
  const cash = portfolio?.cash_balance || 0;
  const cashPct = total > 0 ? (cash / total) * 100 : 0;
  const stocksPct = total > 0 ? (portfolioVal / total) * 100 : 0;

  return (
    <Box>
      <Typography variant="h4" fontWeight={700} sx={{ mb: 3 }}>Portfolio</Typography>

      <Grid container spacing={3} sx={{ mb: 3, alignItems: 'stretch' }}>
        {[
          { label: 'Total Value', value: fmt(total) },
          { label: 'Portfolio Value', value: fmt(portfolioVal) },
          { label: 'Cash Balance', value: fmt(cash) },
          { label: 'Total Gain / Loss', value: fmt(gain), extra: fmtPct(gainPct), pos: gain >= 0 },
        ].map(({ label, value, extra, pos }) => (
          <Grid item xs={12} sm={6} md={3} key={label}>
            <Card elevation={2} sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
              <CardContent sx={{ flexGrow: 1, display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
                <Box>
                  <Typography variant="body2" color="text.secondary" gutterBottom>{label}</Typography>
                  <Box sx={{ display: 'flex', alignItems: 'baseline', flexWrap: 'wrap', gap: 1 }}>
                    <Typography variant="h6" fontWeight={700}
                      color={pos === undefined ? 'text.primary' : pos ? 'success.main' : 'error.main'}>
                      {value}
                    </Typography>
                    {extra && (
                      <Typography variant="caption" fontWeight={600}
                        color={pos ? 'success.main' : 'error.main'}>
                        ({extra})
                      </Typography>
                    )}
                  </Box>
                </Box>
              </CardContent>
            </Card>
          </Grid>
        ))}
      </Grid>

      <Grid container spacing={3}>
        <Grid item xs={12} md={8}>
          <Card elevation={2}>
            <CardContent>
              <Typography variant="h6" fontWeight={600} sx={{ mb: 2 }}>Holdings</Typography>
              {portfolio?.holdings?.length > 0 ? (
                <TableContainer>
                  <Table>
                    <TableHead>
                      <TableRow>
                        <TableCell>Symbol</TableCell>
                        <TableCell>Company</TableCell>
                        <TableCell align="right">Shares</TableCell>
                        <TableCell align="right">Avg Cost</TableCell>
                        <TableCell align="right">Current Price</TableCell>
                        <TableCell align="right">Market Value</TableCell>
                        <TableCell align="right">Gain / Loss</TableCell>
                        <TableCell align="right">Actions</TableCell>
                      </TableRow>
                    </TableHead>
                    <TableBody>
                      {portfolio.holdings.map(h => (
                        <TableRow key={h.symbol} hover>
                          <TableCell><Typography fontWeight={700}>{h.symbol}</Typography></TableCell>
                          <TableCell>
                            <Typography variant="body2" noWrap sx={{ maxWidth: 140 }}>{h.company_name}</Typography>
                          </TableCell>
                          <TableCell align="right">{h.shares}</TableCell>
                          <TableCell align="right">₹{h.avg_cost?.toFixed(2)}</TableCell>
                          <TableCell align="right">₹{h.current_price?.toFixed(2)}</TableCell>
                          <TableCell align="right">{fmt(h.market_value)}</TableCell>
                          <TableCell align="right">
                            <Typography color={h.gain_loss >= 0 ? 'success.main' : 'error.main'} variant="body2">
                              {fmt(h.gain_loss)}<br />
                              <small>{fmtPct(h.gain_loss_pct)}</small>
                            </Typography>
                          </TableCell>
                          <TableCell align="right">
                            <Box sx={{ display: 'flex', gap: 1, justifyContent: 'flex-end' }}>
                              <Button size="small" variant="outlined" color="primary"
                                onClick={() => navigate('/trade', { state: { symbol: h.symbol, side: 'SELL' } })}>
                                Sell
                              </Button>
                              <Button size="small" variant="contained" color="error" startIcon={<Sell />}
                                onClick={() => setSellOrder({ symbol: h.symbol, shares: h.shares, company_name: h.company_name })}>
                                Sell All
                              </Button>
                            </Box>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </TableContainer>
              ) : (
                <Box sx={{ textAlign: 'center', py: 6 }}>
                  <Typography color="text.secondary">You don't hold any stocks yet.</Typography>
                </Box>
              )}
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} md={4}>
          <Card elevation={2}>
            <CardContent>
              <Typography variant="h6" fontWeight={600} sx={{ mb: 2 }}>Allocation</Typography>
              <Box sx={{ mb: 2 }}>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 0.5 }}>
                  <Typography variant="body2">Stocks</Typography>
                  <Typography variant="body2" fontWeight={600}>{stocksPct.toFixed(1)}%</Typography>
                </Box>
                <LinearProgress variant="determinate" value={stocksPct} sx={{ height: 8, borderRadius: 4 }} />
              </Box>
              <Box>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 0.5 }}>
                  <Typography variant="body2">Cash</Typography>
                  <Typography variant="body2" fontWeight={600}>{cashPct.toFixed(1)}%</Typography>
                </Box>
                <LinearProgress variant="determinate" value={cashPct} color="success"
                  sx={{ height: 8, borderRadius: 4 }} />
              </Box>
              <Box sx={{ mt: 3 }}>
                {portfolio?.holdings?.map(h => (
                  <Box key={h.symbol} sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                    <Chip label={h.symbol} size="small" variant="outlined" />
                    <Typography variant="body2">
                      {total > 0 ? ((h.market_value / total) * 100).toFixed(1) : 0}%
                    </Typography>
                  </Box>
                ))}
              </Box>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Sell All Confirmation */}
      <Dialog open={Boolean(sellOrder)} onClose={() => !selling && setSellOrder(null)}>
        <DialogTitle>Sell All {sellOrder?.symbol}?</DialogTitle>
        <DialogContent>
          <DialogContentText>
            Are you sure you want to sell all <strong>{sellOrder?.shares}</strong> shares of{' '}
            <strong>{sellOrder?.company_name}</strong>? 
            The proceeds will be automatically added to your cash balance.
          </DialogContentText>
        </DialogContent>
        <DialogActions sx={{ p: 2 }}>
          <Button onClick={() => setSellOrder(null)} disabled={selling}>Cancel</Button>
          <Button variant="contained" color="error" onClick={handleSellAll} disabled={selling} autoFocus>
            {selling ? <CircularProgress size={20} /> : 'Confirm Sell All'}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}
