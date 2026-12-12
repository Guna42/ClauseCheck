import React, { useState } from 'react';
import {
  Container,
  Paper,
  TextField,
  Button,
  Typography,
  Box,
  CircularProgress,
  Alert,
} from '@mui/material';
import SearchIcon from '@mui/icons-material/Search';
import GavelIcon from '@mui/icons-material/Gavel';
import CloudUploadIcon from '@mui/icons-material/CloudUpload';
import axios from 'axios';

const SearchPage = ({ onSearch, onNavigateToUpload }) => {
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSearch = async (e) => {
    e.preventDefault();

    if (!query.trim()) {
      setError('Please enter a search query');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const response = await axios.get(`${import.meta.env.BASE_URL}api/search`, {
        params: { query: query.trim() }
      });

      onSearch(query, response.data);
    } catch (err) {
      console.error('Search error:', err);
      setError(
        err.response?.data?.error ||
        'Failed to search cases. Please check your API configuration.'
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <Box
      sx={{
        minHeight: 'calc(100vh - 84px)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 3,
        background: 'transparent',
        position: 'relative',
      }}
    >
      <Container maxWidth="md">
        <Box className="fade-in" sx={{ textAlign: 'center' }}>
          {/* Logo/Icon matching Courtroom Simulation */}
          <Box
            sx={{
              width: 112,
              height: 112,
              borderRadius: '50%',
              background: 'linear-gradient(135deg, rgba(139, 92, 246, 0.2) 0%, rgba(59, 130, 246, 0.2) 100%)',
              backdropFilter: 'blur(40px)',
              border: '3px solid rgba(255, 255, 255, 0.3)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              margin: '0 auto 24px',
              boxShadow: '0 25px 80px rgba(139, 92, 246, 0.4), inset 0 2px 0 rgba(255, 255, 255, 0.2)',
            }}
          >
            <GavelIcon
              sx={{
                fontSize: 58,
                color: '#ffffff'
              }}
            />
          </Box>

          {/* Title */}
          <Typography
            variant="h3"
            component="h1"
            gutterBottom
            sx={{
              color: '#ffffff',
              fontWeight: 800,
              mb: 1,
              letterSpacing: '-0.02em',
              textShadow: '0 0 30px rgba(139, 92, 246, 0.35)'
            }}
          >
            India Case Search Portal
          </Typography>

          <Typography
            variant="h6"
            sx={{
              mb: 5,
              color: 'rgba(255, 255, 255, 0.7)',
              fontWeight: 400,
            }}
          >
            Search Indian court judgments across all jurisdictions
          </Typography>

          {/* Search Box */}
          <Paper
            elevation={0}
            sx={{
              p: 4,
              borderRadius: 4,
              background: 'linear-gradient(135deg, rgba(30, 30, 30, 0.75) 0%, rgba(20, 20, 20, 0.9) 100%)',
              backdropFilter: 'blur(40px) saturate(180%)',
              border: '1.5px solid rgba(139, 92, 246, 0.25)',
              boxShadow: '0 25px 70px -15px rgba(0, 0, 0, 0.6), 0 0 30px rgba(139, 92, 246, 0.14)',
            }}
          >
            <form onSubmit={handleSearch}>
              <TextField
                fullWidth
                variant="outlined"
                placeholder="Enter case name, citation, keywords, or legal topic..."
                value={query}
                onChange={(e) => {
                  setQuery(e.target.value);
                  setError('');
                }}
                disabled={loading}
                sx={{
                  mb: 3,
                  '& .MuiOutlinedInput-root': {
                    fontSize: '1.05rem',
                    color: '#ffffff',
                    backgroundColor: 'rgba(17, 24, 39, 0.7)',
                    borderRadius: 2.5,
                    '& fieldset': {
                      borderColor: 'rgba(139, 92, 246, 0.35)',
                      borderWidth: '2px',
                    },
                    '&:hover fieldset': {
                      borderColor: 'rgba(139, 92, 246, 0.6)',
                    },
                    '&.Mui-focused fieldset': {
                      borderColor: '#8b5cf6',
                    },
                  },
                  '& input::placeholder': {
                    color: 'rgba(255, 255, 255, 0.4)',
                  }
                }}
                InputProps={{
                  startAdornment: (
                    <SearchIcon sx={{ color: '#a78bfa', mr: 1.5 }} />
                  ),
                }}
              />

              <Button
                type="submit"
                variant="contained"
                size="large"
                fullWidth
                disabled={loading}
                startIcon={loading ? <CircularProgress size={20} color="inherit" /> : <SearchIcon />}
                sx={{
                  py: 1.8,
                  fontSize: '1.1rem',
                  fontWeight: 600,
                  textTransform: 'none',
                  borderRadius: 2.5,
                  background: 'linear-gradient(135deg, #9333ea 0%, #3b82f6 100%)',
                  boxShadow: '0 8px 28px rgba(139, 92, 246, 0.38)',
                  transition: 'all 0.25s',
                  '&:hover': {
                    transform: 'translateY(-2px)',
                    background: 'linear-gradient(135deg, #7e22ce 0%, #2563eb 100%)',
                    boxShadow: '0 12px 35px rgba(139, 92, 246, 0.5)',
                  }
                }}
              >
                {loading ? 'Searching...' : 'Search Cases'}
              </Button>
            </form>

            {error && (
              <Alert
                severity="error"
                sx={{ mt: 3 }}
                onClose={() => setError('')}
              >
                {error}
              </Alert>
            )}

            {/* Examples */}
            <Box sx={{ mt: 4, textAlign: 'left' }}>
              <Typography
                variant="body2"
                sx={{ mb: 1.25, fontWeight: 500, color: 'rgba(255, 255, 255, 0.65)' }}
              >
                Example searches:
              </Typography>
              <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
                {[
                  'fundamental rights',
                  'cyber crime',
                  'land dispute',
                  'consumer protection'
                ].map((example) => (
                  <Button
                    key={example}
                    size="small"
                    variant="outlined"
                    onClick={() => setQuery(example)}
                    sx={{
                      textTransform: 'none',
                      borderRadius: 5,
                      fontSize: '0.85rem',
                      borderColor: 'rgba(139, 92, 246, 0.4)',
                      color: '#ddd6fe',
                      fontWeight: 500,
                      transition: 'all 0.2s',
                      '&:hover': {
                        borderColor: '#8b5cf6',
                        backgroundColor: 'rgba(139, 92, 246, 0.16)',
                        color: '#ffffff',
                      }
                    }}
                  >
                    {example}
                  </Button>
                ))}
              </Box>
            </Box>
          </Paper>

          {/* Upload Document Button */}
          <Box sx={{ mt: 3.5 }}>
            <Button
              variant="outlined"
              startIcon={<CloudUploadIcon />}
              onClick={onNavigateToUpload}
              fullWidth
              sx={{
                py: 1.8,
                fontSize: '1.05rem',
                fontWeight: 600,
                textTransform: 'none',
                borderRadius: 3,
                borderWidth: 1.5,
                borderColor: 'rgba(139, 92, 246, 0.45)',
                color: '#e9d5ff',
                background: 'rgba(30, 30, 34, 0.72)',
                backdropFilter: 'blur(20px)',
                transition: 'all 0.25s',
                '&:hover': {
                  borderWidth: 1.5,
                  borderColor: '#a855f7',
                  background: 'rgba(139, 92, 246, 0.18)',
                  color: '#ffffff',
                  transform: 'translateY(-2px)',
                  boxShadow: '0 8px 24px rgba(139, 92, 246, 0.28)'
                }
              }}
            >
              Upload &amp; Summarize Your Own Document
            </Button>
          </Box>

          {/* Footer note */}
          <Typography
            variant="body2"
            sx={{
              mt: 4,
              color: 'rgba(255, 255, 255, 0.55)',
              fontWeight: 500,
            }}
          >
            Powered by Indian Kanoon API &amp; Groq AI
          </Typography>
        </Box>
      </Container>
    </Box>
  );
};

export default SearchPage;
