import React, { useState, useEffect } from 'react';
import {
  Box, Grid, Card, CardContent, CardMedia, CardActions, Typography,
  CircularProgress, IconButton, Button, TextField, Chip,
  Dialog, DialogTitle, DialogContent, DialogActions, List, ListItem,
  ListItemText, Divider, InputAdornment
} from '@mui/material';
import { Favorite, FavoriteBorder, Comment, OpenInNew, Search } from '@mui/icons-material';
import api from '../services/api';

export default function NewsPage() {
  const [articles, setArticles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState('stock market');
  const [likes, setLikes] = useState({});
  const [commentDialog, setCommentDialog] = useState(null);
  const [comments, setComments] = useState([]);
  const [newComment, setNewComment] = useState('');

  const fetchNews = async () => {
    setLoading(true);
    try {
      const res = await api.get(`/news/?q=${encodeURIComponent(query)}`);
      setArticles(res.data);
      // Fetch likes for each article
      res.data.forEach(async (a) => {
        try {
          const l = await api.get(`/news/likes/${a.id}`);
          setLikes(prev => ({ ...prev, [a.id]: l.data }));
        } catch {}
      });
    } catch (err) { console.error(err); }
    finally { setLoading(false); }
  };

  useEffect(() => { fetchNews(); }, []);

  const toggleLike = async (articleId) => {
    try {
      const res = await api.post(`/news/like/${articleId}`);
      setLikes(prev => ({ ...prev, [articleId]: res.data }));
    } catch {}
  };

  const openComments = async (article) => {
    setCommentDialog(article);
    try {
      const res = await api.get(`/news/comments/${article.id}`);
      setComments(res.data);
    } catch { setComments([]); }
  };

  const submitComment = async () => {
    if (!newComment.trim()) return;
    try {
      const res = await api.post(`/news/comment/${commentDialog.id}`, { content: newComment });
      setComments(prev => [res.data, ...prev]);
      setNewComment('');
    } catch {}
  };

  return (
    <Box>
      <Typography variant="h4" fontWeight={700} sx={{ mb: 3 }}>Financial News</Typography>

      <Box sx={{ display: 'flex', gap: 1, mb: 3 }}>
        <TextField fullWidth placeholder="Search news..." value={query}
          onChange={e => setQuery(e.target.value)}
          onKeyDown={e => e.key === 'Enter' && fetchNews()}
          InputProps={{ startAdornment: <InputAdornment position="start"><Search /></InputAdornment> }} />
        <Button variant="contained" onClick={fetchNews}>Search</Button>
      </Box>

      {loading ? (
        <Box sx={{ display: 'flex', justifyContent: 'center', mt: 8 }}><CircularProgress /></Box>
      ) : (
        <Grid container spacing={3}>
          {articles.map(article => (
            <Grid item xs={12} sm={6} md={4} key={article.id}>
              <Card elevation={2} sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
                {article.image_url && (
                  <CardMedia component="img" height={160} image={article.image_url}
                    alt={article.title} sx={{ objectFit: 'cover' }}
                    onError={e => { e.target.style.display = 'none'; }} />
                )}
                <CardContent sx={{ flex: 1 }}>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                    <Chip label={article.source} size="small" variant="outlined" />
                    <Typography variant="caption" color="text.secondary">
                      {new Date(article.published_at).toLocaleDateString()}
                    </Typography>
                  </Box>
                  <Typography variant="subtitle2" fontWeight={600} gutterBottom
                    sx={{ display: '-webkit-box', WebkitLineClamp: 3,
                      WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
                    {article.title}
                  </Typography>
                  <Typography variant="body2" color="text.secondary"
                    sx={{ display: '-webkit-box', WebkitLineClamp: 2,
                      WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
                    {article.description}
                  </Typography>
                </CardContent>
                <CardActions sx={{ justifyContent: 'space-between', px: 2 }}>
                  <Box>
                    <IconButton size="small" onClick={() => toggleLike(article.id)}>
                      {likes[article.id]?.liked
                        ? <Favorite fontSize="small" color="error" />
                        : <FavoriteBorder fontSize="small" />}
                    </IconButton>
                    <Typography variant="caption" sx={{ mr: 1 }}>
                      {likes[article.id]?.like_count || 0}
                    </Typography>
                    <IconButton size="small" onClick={() => openComments(article)}>
                      <Comment fontSize="small" />
                    </IconButton>
                  </Box>
                  <Button size="small" endIcon={<OpenInNew fontSize="small" />}
                    href={article.url} target="_blank" rel="noopener noreferrer">
                    Read
                  </Button>
                </CardActions>
              </Card>
            </Grid>
          ))}
        </Grid>
      )}

      {/* Comments Dialog */}
      <Dialog open={Boolean(commentDialog)} onClose={() => setCommentDialog(null)} maxWidth="sm" fullWidth>
        <DialogTitle>
          <Typography fontWeight={600} noWrap>{commentDialog?.title}</Typography>
        </DialogTitle>
        <DialogContent>
          <Box sx={{ mb: 2 }}>
            <TextField fullWidth multiline rows={2} placeholder="Write a comment..."
              value={newComment} onChange={e => setNewComment(e.target.value)} />
            <Button variant="contained" sx={{ mt: 1 }} onClick={submitComment}
              disabled={!newComment.trim()}>
              Post Comment
            </Button>
          </Box>
          <Divider sx={{ my: 2 }} />
          {comments.length === 0 ? (
            <Typography color="text.secondary" textAlign="center">No comments yet. Be the first!</Typography>
          ) : (
            <List dense>
              {comments.map(c => (
                <ListItem key={c.id} alignItems="flex-start" sx={{ px: 0 }}>
                  <ListItemText
                    primary={<Typography variant="body2" fontWeight={600}>{c.user_name}</Typography>}
                    secondary={<>
                      <Typography variant="body2" sx={{ my: 0.5 }}>{c.content}</Typography>
                      <Typography variant="caption" color="text.secondary">
                        {new Date(c.created_at).toLocaleString()}
                      </Typography>
                    </>} />
                </ListItem>
              ))}
            </List>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setCommentDialog(null)}>Close</Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}
