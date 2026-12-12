import React, { useState, useEffect } from 'react';
import {
  Container,
  Paper,
  Typography,
  Box,
  Button,
  CircularProgress,
  Alert,
  Divider,
  Chip,
} from '@mui/material';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import OpenInNewIcon from '@mui/icons-material/OpenInNew';
import GavelIcon from '@mui/icons-material/Gavel';
import AutoAwesomeIcon from '@mui/icons-material/AutoAwesome';
import axios from 'axios';

const DocumentViewer = ({ caseItem, onBack }) => {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [documentData, setDocumentData] = useState(null);
  const [summarizing, setSummarizing] = useState(false);
  const [summary, setSummary] = useState('');

  useEffect(() => {
    fetchDocument();
  }, [caseItem.docId]);

  const fetchDocument = async () => {
    try {
      setLoading(true);
      setError('');

      const response = await axios.get(`${import.meta.env.BASE_URL}api/doc/${caseItem.docId}`);
      setDocumentData(response.data);
    } catch (err) {
      console.error('Failed to fetch document:', err);
      setError('Failed to load document content. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleViewOriginal = () => {
    window.open(caseItem.url, '_blank', 'noopener,noreferrer');
  };

  const handleSummarize = async () => {
    try {
      setSummarizing(true);
      setSummary('');

      const documentText = documentData?.doc?.doc || documentData?.doc?.content || documentData?.doc || documentData?.content || documentData?.text || '';

      if (!documentText) {
        setError('No document text available to summarize');
        return;
      }

      const maxChunkSize = 1024 * 1024;
      let textToSend = documentText;

      if (documentText.length > maxChunkSize) {
        textToSend = documentText.slice(0, maxChunkSize);
      }

      const response = await axios.post(`${import.meta.env.BASE_URL}api/summarize`, {
        docId: caseItem.docId,
        documentText: textToSend
      }, {
        maxBodyLength: Infinity,
        maxContentLength: Infinity
      });

      setSummary(response.data.summary);
    } catch (err) {
      console.error('Summarize error:', err);
      setError('Failed to summarize document. Please try again.');
    } finally {
      setSummarizing(false);
    }
  };

  if (loading) {
    return (
      <Box
        sx={{
          minHeight: 'calc(100vh - 84px)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          backgroundColor: 'transparent',
        }}
      >
        <Box sx={{ textAlign: 'center' }}>
          <CircularProgress size={60} sx={{ color: '#8b5cf6' }} />
          <Typography variant="h6" sx={{ mt: 3, color: 'rgba(255, 255, 255, 0.7)' }}>
            Loading document...
          </Typography>
        </Box>
      </Box>
    );
  }

  if (error) {
    return (
      <Box sx={{ minHeight: 'calc(100vh - 84px)', py: 4, backgroundColor: 'transparent' }}>
        <Container maxWidth="lg">
          <Button
            startIcon={<ArrowBackIcon />}
            onClick={onBack}
            sx={{ mb: 3, color: '#ddd6fe' }}
          >
            Back to Results
          </Button>
          <Alert severity="error" sx={{ mb: 3 }}>
            {error}
          </Alert>
          <Button
            variant="contained"
            onClick={fetchDocument}
            sx={{ background: 'linear-gradient(135deg, #9333ea 0%, #3b82f6 100%)' }}
          >
            Retry
          </Button>
        </Container>
      </Box>
    );
  }

  return (
    <Box sx={{ minHeight: 'calc(100vh - 84px)', py: 3, backgroundColor: 'transparent' }}>
      <Container maxWidth="lg">
        {/* Header with Actions */}
        <Paper
          elevation={0}
          sx={{
            p: 3.5,
            mb: 3,
            borderRadius: 3.5,
            background: 'linear-gradient(135deg, rgba(30, 30, 34, 0.78) 0%, rgba(20, 20, 24, 0.92) 100%)',
            backdropFilter: 'blur(40px)',
            border: '1.5px solid rgba(139, 92, 246, 0.28)',
            boxShadow: '0 20px 60px rgba(0, 0, 0, 0.55), 0 0 30px rgba(139, 92, 246, 0.14)',
            color: 'white'
          }}
        >
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 2.5, flexWrap: 'wrap', gap: 2 }}>
            <Button
              startIcon={<ArrowBackIcon />}
              onClick={onBack}
              sx={{
                color: '#ddd6fe',
                textTransform: 'none',
                borderRadius: 2,
                '&:hover': {
                  backgroundColor: 'rgba(139, 92, 246, 0.16)',
                  color: '#ffffff'
                }
              }}
            >
              Back to Results
            </Button>

            <Box sx={{ display: 'flex', gap: 1.5, flexWrap: 'wrap' }}>
              <Button
                variant="contained"
                size="large"
                startIcon={summarizing ? <CircularProgress size={20} color="inherit" /> : <AutoAwesomeIcon />}
                onClick={handleSummarize}
                disabled={summarizing}
                sx={{
                  background: 'linear-gradient(135deg, #9333ea 0%, #3b82f6 100%)',
                  color: 'white',
                  textTransform: 'none',
                  px: 3.5,
                  py: 1.25,
                  borderRadius: 2.5,
                  fontWeight: 600,
                  boxShadow: '0 6px 24px rgba(139, 92, 246, 0.4)',
                  '&:hover': {
                    background: 'linear-gradient(135deg, #7e22ce 0%, #2563eb 100%)',
                    boxShadow: '0 8px 28px rgba(139, 92, 246, 0.55)',
                  },
                  '&:disabled': {
                    background: 'rgba(139, 92, 246, 0.25)',
                    color: 'rgba(255, 255, 255, 0.65)'
                  }
                }}
              >
                {summarizing ? 'Analyzing with AI...' : 'Summarize with AI'}
              </Button>
              <Button
                variant="outlined"
                size="large"
                startIcon={<OpenInNewIcon />}
                onClick={handleViewOriginal}
                sx={{
                  borderColor: 'rgba(139, 92, 246, 0.45)',
                  color: '#e9d5ff',
                  textTransform: 'none',
                  px: 3,
                  py: 1.25,
                  borderRadius: 2.5,
                  fontWeight: 600,
                  '&:hover': {
                    borderColor: '#a855f7',
                    backgroundColor: 'rgba(139, 92, 246, 0.16)',
                    color: '#ffffff',
                  }
                }}
              >
                View on Indian Kanoon
              </Button>
            </Box>
          </Box>

          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
            <Box
              sx={{
                width: 52,
                height: 52,
                borderRadius: 2.5,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                background: 'linear-gradient(135deg, rgba(139, 92, 246, 0.3) 0%, rgba(59, 130, 246, 0.3) 100%)',
                border: '1px solid rgba(139, 92, 246, 0.45)',
                flexShrink: 0
              }}
            >
              <GavelIcon sx={{ fontSize: 30 }} />
            </Box>
            <Box sx={{ flex: 1 }}>
              <Typography variant="h5" sx={{ fontWeight: 700, mb: 1 }}>
                {caseItem.title}
              </Typography>
              <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
                {caseItem.court && (
                  <Chip
                    label={caseItem.court}
                    size="small"
                    sx={{ backgroundColor: 'rgba(139, 92, 246, 0.2)', border: '1px solid rgba(139, 92, 246, 0.4)', color: '#e9d5ff' }}
                  />
                )}
                {caseItem.date && (
                  <Chip
                    label={caseItem.date}
                    size="small"
                    sx={{ backgroundColor: 'rgba(255,255,255,0.08)', color: 'rgba(255,255,255,0.85)' }}
                  />
                )}
                {caseItem.cite && (
                  <Chip
                    label={caseItem.cite}
                    size="small"
                    sx={{ backgroundColor: 'rgba(255,255,255,0.08)', color: 'rgba(255,255,255,0.85)' }}
                  />
                )}
              </Box>
            </Box>
          </Box>
        </Paper>

        {/* Document Content */}
        <Paper
          elevation={0}
          sx={{
            p: 4,
            borderRadius: 3.5,
            background: 'linear-gradient(135deg, rgba(30, 30, 34, 0.75) 0%, rgba(20, 20, 24, 0.9) 100%)',
            backdropFilter: 'blur(40px)',
            border: '1.5px solid rgba(139, 92, 246, 0.22)',
            boxShadow: '0 25px 70px -15px rgba(0, 0, 0, 0.55)',
          }}
        >
          {(documentData?.doc || documentData) && (
            <Box sx={{ mb: 3 }}>
              {(documentData?.doc?.author || documentData?.author) && (
                <Typography variant="body1" color="text.secondary" gutterBottom>
                  <strong>Judge:</strong> {documentData?.doc?.author || documentData?.author}
                </Typography>
              )}
              {(documentData?.doc?.bench || documentData?.bench) && (
                <Typography variant="body1" color="text.secondary" gutterBottom>
                  <strong>Bench:</strong> {documentData?.doc?.bench || documentData?.bench}
                </Typography>
              )}
            </Box>
          )}

          <Divider sx={{ mb: 4, borderColor: 'rgba(139, 92, 246, 0.2)' }} />

          {/* Summary Section */}
          {summary && (
            <>
              <Box className="fade-in" sx={{ mb: 4 }}>
                <Paper
                  elevation={0}
                  sx={{
                    p: 3.5,
                    background: 'linear-gradient(135deg, rgba(139, 92, 246, 0.22) 0%, rgba(59, 130, 246, 0.18) 100%)',
                    border: '1.5px solid rgba(139, 92, 246, 0.45)',
                    color: 'white',
                    borderRadius: 3,
                    boxShadow: '0 12px 35px rgba(139, 92, 246, 0.2)',
                  }}
                >
                  <Box sx={{ display: 'flex', alignItems: 'center', mb: 2.5 }}>
                    <AutoAwesomeIcon sx={{ fontSize: 28, mr: 1.5, color: '#c4b5fd' }} />
                    <Typography variant="h5" sx={{ fontWeight: 700 }}>
                      AI-Generated Summary
                    </Typography>
                  </Box>
                  <Box
                    sx={{
                      backgroundColor: 'rgba(17, 24, 39, 0.85)',
                      border: '1px solid rgba(139, 92, 246, 0.28)',
                      borderRadius: 2.5,
                      p: 3,
                      maxHeight: '500px',
                      overflow: 'auto',
                    }}
                  >
                    <Typography
                      variant="body1"
                      sx={{
                        whiteSpace: 'pre-wrap',
                        lineHeight: 1.85,
                        color: 'rgba(255, 255, 255, 0.92)',
                        fontSize: '1rem'
                      }}
                    >
                      {summary}
                    </Typography>
                  </Box>
                </Paper>
              </Box>
              <Divider sx={{ my: 4, borderColor: 'rgba(139, 92, 246, 0.2)' }} />
            </>
          )}

          {summarizing && (
            <Box sx={{ textAlign: 'center', my: 4 }}>
              <CircularProgress sx={{ color: '#8b5cf6' }} />
              <Typography variant="body1" sx={{ mt: 2, color: 'rgba(255, 255, 255, 0.7)' }}>
                Generating AI summary... This may take a moment.
              </Typography>
            </Box>
          )}

          {/* Judgment Text */}
          <Box
            sx={{
              color: 'rgba(255, 255, 255, 0.88)',
              '& a': { color: '#c4b5fd' },
              '& p': { mb: 2, lineHeight: 1.85, textAlign: 'justify' },
              '& h1, & h2, & h3': { mt: 3, mb: 2, color: '#e9d5ff' },
              '& blockquote': {
                borderLeft: '4px solid #8b5cf6',
                pl: 2,
                ml: 2,
                py: 0.5,
                backgroundColor: 'rgba(139, 92, 246, 0.08)',
                fontStyle: 'italic',
                color: 'rgba(255, 255, 255, 0.78)'
              },
              '& pre': {
                backgroundColor: 'rgba(17, 24, 39, 0.75)',
                border: '1px solid rgba(139, 92, 246, 0.22)',
                color: 'rgba(255, 255, 255, 0.88)',
                p: 2,
                borderRadius: 1.5,
                overflow: 'auto'
              }
            }}
            dangerouslySetInnerHTML={{
              __html: documentData?.doc?.doc || documentData?.doc?.content || documentData?.doc || documentData?.content || documentData?.text || '<p>No content available</p>'
            }}
          />
        </Paper>
      </Container>
    </Box>
  );
};

export default DocumentViewer;
