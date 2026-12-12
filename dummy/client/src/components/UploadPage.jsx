import React, { useState } from 'react';
import {
  Container,
  Paper,
  Typography,
  Box,
  Button,
  CircularProgress,
  Alert,
  LinearProgress,
} from '@mui/material';
import CloudUploadIcon from '@mui/icons-material/CloudUpload';
import DescriptionIcon from '@mui/icons-material/Description';
import SummarizeIcon from '@mui/icons-material/Summarize';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import axios from 'axios';

const UploadPage = ({ onBack }) => {
  const [selectedFile, setSelectedFile] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [summary, setSummary] = useState('');
  const [error, setError] = useState('');

  const handleFileSelect = (event) => {
    const file = event.target.files[0];
    if (file) {
      if (file.type !== 'application/pdf') {
        setError('Please select a PDF file');
        return;
      }
      if (file.size > 50 * 1024 * 1024) {
        setError('File size must be less than 50MB');
        return;
      }
      setSelectedFile(file);
      setError('');
      setSummary('');
    }
  };

  const handleUpload = async () => {
    if (!selectedFile) {
      setError('Please select a PDF file');
      return;
    }

    try {
      setUploading(true);
      setError('');
      setSummary('');

      const formData = new FormData();
      formData.append('pdf', selectedFile);

      const response = await axios.post(`${import.meta.env.BASE_URL}api/summarize-upload`, formData, {
        headers: {
          'Content-Type': 'multipart/form-data'
        },
        timeout: 300000
      });

      setSummary(response.data.summary);
    } catch (err) {
      console.error('Upload error:', err);
      setError(err.response?.data?.error || 'Failed to process document. Please try again.');
    } finally {
      setUploading(false);
    }
  };

  return (
    <Box sx={{ minHeight: 'calc(100vh - 84px)', py: 3, backgroundColor: 'transparent' }}>
      <Container maxWidth="md">
        {onBack && (
          <Button
            startIcon={<ArrowBackIcon />}
            onClick={onBack}
            sx={{ mb: 3, textTransform: 'none', color: '#ddd6fe' }}
          >
            Back to Search
          </Button>
        )}

        {/* Header */}
        <Box sx={{ textAlign: 'center', mb: 4 }}>
          <Box
            sx={{
              width: 90,
              height: 90,
              borderRadius: '50%',
              background: 'linear-gradient(135deg, rgba(139, 92, 246, 0.2) 0%, rgba(59, 130, 246, 0.2) 100%)',
              border: '2px solid rgba(255, 255, 255, 0.28)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              margin: '0 auto 18px',
              boxShadow: '0 20px 60px rgba(139, 92, 246, 0.35)',
            }}
          >
            <SummarizeIcon sx={{ fontSize: 44, color: '#ffffff' }} />
          </Box>
          <Typography variant="h4" sx={{ fontWeight: 800, mb: 1, color: '#ffffff' }}>
            Legal Document Summarizer
          </Typography>
          <Typography variant="body1" sx={{ color: 'rgba(255, 255, 255, 0.7)' }}>
            Upload your legal PDF documents for AI-powered summarization
          </Typography>
        </Box>

        {/* Upload Card */}
        <Paper
          elevation={0}
          sx={{
            p: 4,
            borderRadius: 3.5,
            mb: 3,
            background: 'linear-gradient(135deg, rgba(30, 30, 34, 0.75) 0%, rgba(20, 20, 24, 0.9) 100%)',
            backdropFilter: 'blur(40px)',
            border: '1.5px solid rgba(139, 92, 246, 0.25)',
            boxShadow: '0 25px 70px -15px rgba(0, 0, 0, 0.6)',
          }}
        >
          <Typography variant="h6" sx={{ mb: 3, fontWeight: 600, color: '#ffffff' }}>
            Upload PDF Document
          </Typography>

          <Box
            sx={{
              border: '2px dashed',
              borderColor: selectedFile ? '#8b5cf6' : 'rgba(139, 92, 246, 0.35)',
              borderRadius: 3,
              p: 4,
              textAlign: 'center',
              mb: 3,
              backgroundColor: selectedFile ? 'rgba(139, 92, 246, 0.12)' : 'rgba(17, 24, 39, 0.45)',
              cursor: 'pointer',
              transition: 'all 0.25s',
              '&:hover': {
                borderColor: '#a855f7',
                backgroundColor: 'rgba(139, 92, 246, 0.1)'
              }
            }}
            onClick={() => document.getElementById('file-input').click()}
          >
            <input
              id="file-input"
              type="file"
              accept="application/pdf"
              onChange={handleFileSelect}
              style={{ display: 'none' }}
            />

            {selectedFile ? (
              <Box>
                <DescriptionIcon sx={{ fontSize: 56, color: '#a78bfa', mb: 1.5 }} />
                <Typography variant="body1" sx={{ fontWeight: 600, color: '#ffffff' }}>
                  {selectedFile.name}
                </Typography>
                <Typography variant="body2" sx={{ color: 'rgba(255, 255, 255, 0.65)' }}>
                  {(selectedFile.size / 1024 / 1024).toFixed(2)} MB
                </Typography>
              </Box>
            ) : (
              <Box>
                <CloudUploadIcon sx={{ fontSize: 56, color: '#a78bfa', mb: 1.5 }} />
                <Typography variant="body1" sx={{ mb: 1, color: 'rgba(255, 255, 255, 0.88)' }}>
                  Click to upload or drag and drop
                </Typography>
                <Typography variant="body2" sx={{ color: 'rgba(255, 255, 255, 0.55)' }}>
                  PDF files only (Max 50MB)
                </Typography>
              </Box>
            )}
          </Box>

          {error && (
            <Alert severity="error" sx={{ mb: 3 }} onClose={() => setError('')}>
              {error}
            </Alert>
          )}

          <Button
            variant="contained"
            size="large"
            fullWidth
            disabled={!selectedFile || uploading}
            onClick={handleUpload}
            startIcon={uploading ? <CircularProgress size={20} color="inherit" /> : <SummarizeIcon />}
            sx={{
              py: 1.6,
              textTransform: 'none',
              fontSize: '1.05rem',
              fontWeight: 600,
              borderRadius: 2.5,
              background: 'linear-gradient(135deg, #9333ea 0%, #3b82f6 100%)',
              boxShadow: '0 8px 25px rgba(139, 92, 246, 0.35)',
              '&:hover': {
                background: 'linear-gradient(135deg, #7e22ce 0%, #2563eb 100%)',
              }
            }}
          >
            {uploading ? 'Processing Document...' : 'Generate Summary'}
          </Button>

          {uploading && (
            <Box sx={{ mt: 2 }}>
              <LinearProgress sx={{ borderRadius: 1 }} />
              <Typography variant="body2" sx={{ mt: 1, textAlign: 'center', color: 'rgba(255, 255, 255, 0.65)' }}>
                This may take a moment depending on document length...
              </Typography>
            </Box>
          )}
        </Paper>

        {/* Summary Display */}
        {summary && (
          <Paper
            elevation={0}
            sx={{
              p: 4,
              borderRadius: 3.5,
              background: 'linear-gradient(135deg, rgba(30, 30, 34, 0.78) 0%, rgba(20, 20, 24, 0.92) 100%)',
              border: '1.5px solid rgba(139, 92, 246, 0.35)',
              boxShadow: '0 20px 60px rgba(0, 0, 0, 0.55)',
            }}
          >
            <Typography variant="h6" sx={{ mb: 2.5, fontWeight: 700, color: '#e9d5ff' }}>
              Document Summary
            </Typography>
            <Box
              sx={{
                backgroundColor: 'rgba(17, 24, 39, 0.8)',
                p: 3,
                borderRadius: 2,
                borderLeft: '4px solid #8b5cf6',
                border: '1px solid rgba(139, 92, 246, 0.25)'
              }}
            >
              <Typography
                variant="body1"
                sx={{
                  whiteSpace: 'pre-wrap',
                  lineHeight: 1.8,
                  color: 'rgba(255, 255, 255, 0.92)'
                }}
              >
                {summary}
              </Typography>
            </Box>
          </Paper>
        )}

        {/* Info Card */}
        <Alert
          severity="info"
          sx={{
            mt: 3,
            borderRadius: 2.5,
            backgroundColor: 'rgba(59, 130, 246, 0.12)',
            border: '1px solid rgba(59, 130, 246, 0.3)',
            color: '#dbeafe',
          }}
        >
          <Typography variant="body2">
            <strong>Supported formats:</strong> PDF documents with selectable text
            <br />
            <strong>Note:</strong> Scanned PDFs (images) are not currently supported
          </Typography>
        </Alert>
      </Container>
    </Box>
  );
};

export default UploadPage;
