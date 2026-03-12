import React, { useState, useEffect } from 'react';
import {
  Box, Card, CardContent, Typography, CircularProgress,
  Table, TableBody, TableCell, TableContainer, TableHead,
  TableRow, Chip, TablePagination, TextField, InputAdornment,
  ToggleButton, ToggleButtonGroup
} from '@mui/material';
import { Search } from '@mui/icons-material';
import api from '../services/api';

export default function TransactionsPage() {
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('ALL');
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);

  useEffect(() => {
    api.get('/portfolio/transactions?limit=200')
      .then(res => setTransactions(res.data))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  const filtered = transactions.filter(t => {
    const matchSearch = t.symbol.toLowerCase().includes(search.toLowerCase()) ||
      t.company_name.toLowerCase().includes(search.toLowerCase());
    const matchFilter = filter === 'ALL' || t.side === filter;
    return matchSearch && matchFilter;
  });

  const paginated = filtered.slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage);
  const fmt = (n) => `₹${Number(n).toLocaleString('en-IN', { minimumFractionDigits: 2 })}`;

  const totalBought = transactions.filter(t => t.side === 'BUY').reduce((s, t) => s + t.total_amount, 0);
  const totalSold = transactions.filter(t => t.side === 'SELL').reduce((s, t) => s + t.total_amount, 0);

  return (
    <Box>
      <Typography variant="h4" fontWeight={700} sx={{ mb: 3 }}>Transactions</Typography>

      <Box sx={{ display: 'flex', gap: 2, mb: 3, flexWrap: 'wrap' }}>
        {[
          { label: 'Total Transactions', value: transactions.length },
          { label: 'Total Bought', value: fmt(totalBought) },
          { label: 'Total Sold', value: fmt(totalSold) },
        ].map(({ label, value }) => (
          <Card key={label} elevation={2} sx={{ flex: '1 1 180px' }}>
            <CardContent sx={{ py: 2 }}>
              <Typography variant="body2" color="text.secondary">{label}</Typography>
              <Typography variant="h6" fontWeight={700}>{value}</Typography>
            </CardContent>
          </Card>
        ))}
      </Box>

      <Card elevation={2}>
        <CardContent>
          <Box sx={{ display: 'flex', gap: 2, mb: 2, flexWrap: 'wrap', alignItems: 'center' }}>
            <TextField placeholder="Search symbol or company..." value={search}
              onChange={e => { setSearch(e.target.value); setPage(0); }}
              size="small" sx={{ flex: 1, minWidth: 200 }}
              InputProps={{ startAdornment: <InputAdornment position="start"><Search fontSize="small" /></InputAdornment> }} />
            <ToggleButtonGroup value={filter} exclusive size="small"
              onChange={(_, v) => { if (v) { setFilter(v); setPage(0); } }}>
              <ToggleButton value="ALL">All</ToggleButton>
              <ToggleButton value="BUY">Buy</ToggleButton>
              <ToggleButton value="SELL">Sell</ToggleButton>
            </ToggleButtonGroup>
          </Box>

          {loading ? (
            <Box sx={{ display: 'flex', justifyContent: 'center', py: 4 }}><CircularProgress /></Box>
          ) : (
            <>
              <TableContainer>
                <Table>
                  <TableHead>
                    <TableRow>
                      <TableCell>Date</TableCell>
                      <TableCell>Symbol</TableCell>
                      <TableCell>Company</TableCell>
                      <TableCell>Type</TableCell>
                      <TableCell>Order</TableCell>
                      <TableCell align="right">Shares</TableCell>
                      <TableCell align="right">Price</TableCell>
                      <TableCell align="right">Total</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {paginated.length === 0 ? (
                      <TableRow>
                        <TableCell colSpan={8} align="center">
                          <Typography color="text.secondary" sx={{ py: 3 }}>No transactions found</Typography>
                        </TableCell>
                      </TableRow>
                    ) : paginated.map(t => (
                      <TableRow key={t.id} hover>
                        <TableCell>
                          <Typography variant="body2">
                            {new Date(t.executed_at).toLocaleDateString()}
                          </Typography>
                          <Typography variant="caption" color="text.secondary">
                            {new Date(t.executed_at).toLocaleTimeString()}
                          </Typography>
                        </TableCell>
                        <TableCell><Typography fontWeight={700}>{t.symbol}</Typography></TableCell>
                        <TableCell>
                          <Typography variant="body2" noWrap sx={{ maxWidth: 140 }}>{t.company_name}</Typography>
                        </TableCell>
                        <TableCell>
                          <Chip label={t.side} size="small"
                            color={t.side === 'BUY' ? 'success' : 'error'} />
                        </TableCell>
                        <TableCell>
                          <Chip label={t.order_type} size="small" variant="outlined" />
                        </TableCell>
                        <TableCell align="right">{t.shares}</TableCell>
                        <TableCell align="right">{fmt(t.price)}</TableCell>
                        <TableCell align="right">
                          <Typography fontWeight={600}
                            color={t.side === 'BUY' ? 'error.main' : 'success.main'}>
                            {t.side === 'BUY' ? '-' : '+'}{fmt(t.total_amount)}
                          </Typography>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </TableContainer>
              <TablePagination
                component="div" count={filtered.length} page={page}
                onPageChange={(_, p) => setPage(p)} rowsPerPage={rowsPerPage}
                onRowsPerPageChange={e => { setRowsPerPage(parseInt(e.target.value)); setPage(0); }}
                rowsPerPageOptions={[5, 10, 25, 50]} />
            </>
          )}
        </CardContent>
      </Card>
    </Box>
  );
}
