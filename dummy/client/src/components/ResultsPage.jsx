import React from 'react';
import {
  Container,
  Paper,
  Typography,
  Box,
  Button,
  Card,
  CardContent,
  CardActions,
  Chip,
  Divider,
  Alert,
} from '@mui/material';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import OpenInNewIcon from '@mui/icons-material/OpenInNew';
import DescriptionIcon from '@mui/icons-material/Description';
import GavelIcon from '@mui/icons-material/Gavel';
import VisibilityIcon from '@mui/icons-material/Visibility';

const ResultsPage = ({ results, query, onBackToSearch, onViewDocument }) => {
  const { count, results: cases } = results;

  const handleViewJudgment = (url) => {
    window.open(url, '_blank', 'noopener,noreferrer');
  };

  return (
    <Box sx={{ minHeight: 'calc(100vh - 84px)', py: 3, backgroundColor: 'transparent' }}>
      <Container maxWidth="lg">
        {/* Header */}
        <Paper
          elevation={0}
          sx={{
            p: 3.5,
            mb: 4,
            borderRadius: 3.5,
            background: 'linear-gradient(135deg, rgba(30, 30, 34, 0.78) 0%, rgba(20, 20, 24, 0.92) 100%)',
            backdropFilter: 'blur(40px)',
            border: '1.5px solid rgba(139, 92, 246, 0.28)',
            boxShadow: '0 20px 60px rgba(0, 0, 0, 0.55), 0 0 30px rgba(139, 92, 246, 0.14)',
            color: 'white'
          }}
        >
          <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
            <Button
              startIcon={<ArrowBackIcon />}
              onClick={onBackToSearch}
              sx={{
                color: '#ddd6fe',
                textTransform: 'none',
                fontSize: '0.95rem',
                borderRadius: 2,
                '&:hover': {
                  backgroundColor: 'rgba(139, 92, 246, 0.16)',
                  color: '#ffffff'
                }
              }}
            >
              New Search
            </Button>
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
              }}
            >
              <GavelIcon sx={{ fontSize: 30, color: '#ffffff' }} />
            </Box>
            <Box>
              <Typography variant="h5" sx={{ fontWeight: 700 }}>
                Search Results
              </Typography>
              <Typography variant="body1" sx={{ color: 'rgba(255, 255, 255, 0.7)' }}>
                Query: &quot;{query}&quot;
              </Typography>
            </Box>
          </Box>

          <Box sx={{ mt: 2 }}>
            <Chip
              label={`${count} ${count === 1 ? 'result' : 'results'} found`}
              sx={{
                backgroundColor: 'rgba(139, 92, 246, 0.2)',
                border: '1px solid rgba(139, 92, 246, 0.4)',
                color: '#e9d5ff',
                fontWeight: 600
              }}
            />
          </Box>
        </Paper>

        {/* Results */}
        {count === 0 ? (
          <Paper
            elevation={0}
            sx={{
              p: 6,
              textAlign: 'center',
              borderRadius: 3.5,
              background: 'linear-gradient(135deg, rgba(30, 30, 34, 0.75) 0%, rgba(20, 20, 24, 0.9) 100%)',
              border: '1.5px solid rgba(139, 92, 246, 0.25)',
            }}
          >
            <DescriptionIcon sx={{ fontSize: 80, color: 'rgba(255,255,255,0.45)', mb: 2 }} />
            <Typography variant="h5" color="text.primary" gutterBottom>
              No cases found
            </Typography>
            <Typography variant="body1" color="text.secondary" sx={{ mb: 3 }}>
              Try different keywords or a broader search term
            </Typography>
            <Button
              variant="contained"
              onClick={onBackToSearch}
              sx={{
                textTransform: 'none',
                background: 'linear-gradient(135deg, #9333ea 0%, #3b82f6 100%)',
              }}
            >
              Try Another Search
            </Button>
          </Paper>
        ) : (
          <Box className="fade-in">
            {cases.map((caseItem, index) => (
              <Card
                key={caseItem.id}
                elevation={0}
                sx={{
                  mb: 3,
                  borderRadius: 3.5,
                  background: 'linear-gradient(135deg, rgba(30, 30, 34, 0.75) 0%, rgba(20, 20, 24, 0.9) 100%)',
                  backdropFilter: 'blur(40px)',
                  border: '1.5px solid rgba(139, 92, 246, 0.22)',
                  boxShadow: '0 18px 50px rgba(0, 0, 0, 0.45)',
                  transition: 'all 0.25s ease',
                  overflow: 'hidden',
                  '&:hover': {
                    transform: 'translateY(-4px)',
                    boxShadow: '0 24px 60px rgba(0, 0, 0, 0.6), 0 0 30px rgba(139, 92, 246, 0.2)',
                    borderColor: 'rgba(139, 92, 246, 0.55)',
                  },
                  animation: `fadeIn 0.5s ease-in-out ${index * 0.06}s both`,
                }}
              >
                <CardContent sx={{ pb: 1.5 }}>
                  <Box sx={{ display: 'flex', alignItems: 'flex-start', gap: 2 }}>
                    <DescriptionIcon sx={{ color: '#a78bfa', mt: 0.5, fontSize: 28 }} />
                    <Box sx={{ flex: 1 }}>
                      <Typography
                        variant="h6"
                        sx={{
                          mb: 1.5,
                          color: '#ffffff',
                          fontWeight: 600,
                          lineHeight: 1.4
                        }}
                      >
                        {caseItem.title}
                      </Typography>

                      <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1, mb: 1 }}>
                        {caseItem.court && (
                          <Chip
                            label={caseItem.court}
                            size="small"
                            sx={{
                              backgroundColor: 'rgba(139, 92, 246, 0.16)',
                              border: '1px solid rgba(139, 92, 246, 0.4)',
                              color: '#e9d5ff'
                            }}
                          />
                        )}
                        {caseItem.date && (
                          <Chip
                            label={caseItem.date}
                            size="small"
                            variant="outlined"
                            sx={{ borderColor: 'rgba(255,255,255,0.2)', color: 'rgba(255,255,255,0.78)' }}
                          />
                        )}
                        {caseItem.cite && (
                          <Chip
                            label={caseItem.cite}
                            size="small"
                            variant="outlined"
                            sx={{ borderColor: 'rgba(255,255,255,0.2)', color: 'rgba(255,255,255,0.78)' }}
                          />
                        )}
                        {caseItem.author && (
                          <Chip
                            label={`Judge: ${caseItem.author}`}
                            size="small"
                            variant="outlined"
                            sx={{ borderColor: 'rgba(255,255,255,0.2)', color: 'rgba(255,255,255,0.78)' }}
                          />
                        )}
                      </Box>
                    </Box>
                  </Box>
                </CardContent>

                <Divider sx={{ borderColor: 'rgba(139, 92, 246, 0.18)' }} />

                <CardActions sx={{ p: 2.25, gap: 1.5, justifyContent: 'flex-end', flexWrap: 'wrap' }}>
                  <Button
                    variant="contained"
                    size="large"
                    startIcon={<VisibilityIcon />}
                    onClick={() => onViewDocument(caseItem)}
                    sx={{
                      textTransform: 'none',
                      px: 3.5,
                      py: 1.1,
                      fontWeight: 600,
                      borderRadius: 2.5,
                      background: 'linear-gradient(135deg, #9333ea 0%, #3b82f6 100%)',
                      boxShadow: '0 6px 20px rgba(139, 92, 246, 0.35)',
                      transition: 'all 0.25s',
                      '&:hover': {
                        transform: 'translateY(-1px)',
                        background: 'linear-gradient(135deg, #7e22ce 0%, #2563eb 100%)',
                        boxShadow: '0 8px 24px rgba(139, 92, 246, 0.45)',
                      }
                    }}
                  >
                    Read Judgment
                  </Button>

                  <Button
                    variant="outlined"
                    size="large"
                    startIcon={<OpenInNewIcon />}
                    onClick={() => handleViewJudgment(caseItem.url)}
                    sx={{
                      textTransform: 'none',
                      px: 3,
                      py: 1.1,
                      borderRadius: 2.5,
                      borderColor: 'rgba(139, 92, 246, 0.45)',
                      color: '#e9d5ff',
                      fontWeight: 600,
                      '&:hover': {
                        borderColor: '#a855f7',
                        backgroundColor: 'rgba(139, 92, 246, 0.16)',
                        color: '#ffffff',
                      }
                    }}
                  >
                    View Original
                  </Button>
                </CardActions>
              </Card>
            ))}

            <Alert
              severity="info"
              sx={{
                mt: 4,
                borderRadius: 2.5,
                backgroundColor: 'rgba(59, 130, 246, 0.12)',
                border: '1px solid rgba(59, 130, 246, 0.3)',
                color: '#dbeafe',
              }}
            >
              <Typography variant="body2">
                <strong>Note:</strong> PDF downloads are only available for cases where court copies exist.
                If the Download button is not visible, the court copy may not be available for that judgment.
              </Typography>
            </Alert>
          </Box>
        )}
      </Container>
    </Box>
  );
};

export default ResultsPage;
