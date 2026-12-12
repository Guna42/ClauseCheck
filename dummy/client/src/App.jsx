import React, { useState } from 'react';
import { ThemeProvider, createTheme } from '@mui/material/styles';
import CssBaseline from '@mui/material/CssBaseline';
import CapsuleNavbar from './components/CapsuleNavbar';
import SearchPage from './components/SearchPage';
import ResultsPage from './components/ResultsPage';
import DocumentViewer from './components/DocumentViewer';
import UploadPage from './components/UploadPage';

// Courtroom Simulation dark obsidian & violet-blue glass theme
const theme = createTheme({
  palette: {
    mode: 'dark',
    primary: {
      main: '#8b5cf6',
      light: '#a78bfa',
      dark: '#7c3aed',
    },
    secondary: {
      main: '#3b82f6',
    },
    background: {
      default: 'transparent',
      paper: 'rgba(24, 24, 28, 0.85)',
    },
    text: {
      primary: '#ffffff',
      secondary: 'rgba(255, 255, 255, 0.7)',
    },
    divider: 'rgba(139, 92, 246, 0.22)',
  },
  typography: {
    fontFamily: '"Inter", "Roboto", "Helvetica", "Arial", sans-serif',
    h3: {
      fontWeight: 700,
    },
    h5: {
      fontWeight: 600,
    },
    h6: {
      fontWeight: 500,
    },
  },
  shape: {
    borderRadius: 12,
  },
  components: {
    MuiCssBaseline: {
      styleOverrides: {
        body: {
          backgroundColor: 'transparent',
        },
      },
    },
  },
});

function App() {
  const [searchResults, setSearchResults] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedDocument, setSelectedDocument] = useState(null);
  const [showUploadPage, setShowUploadPage] = useState(false);

  const handleSearch = (query, results) => {
    setSearchQuery(query);
    setSearchResults(results);
    setSelectedDocument(null);
  };

  const handleBackToSearch = () => {
    setSearchResults(null);
    setSearchQuery('');
    setSelectedDocument(null);
  };

  const handleViewDocument = (caseItem) => {
    setSelectedDocument(caseItem);
  };

  const handleBackToResults = () => {
    setSelectedDocument(null);
  };

  const handleNavigateToUpload = () => {
    setShowUploadPage(true);
  };

  const handleBackFromUpload = () => {
    setShowUploadPage(false);
  };

  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <CapsuleNavbar active="library" />
      {showUploadPage ? (
        <UploadPage onBack={handleBackFromUpload} />
      ) : selectedDocument ? (
        <DocumentViewer
          caseItem={selectedDocument}
          onBack={handleBackToResults}
        />
      ) : !searchResults ? (
        <SearchPage
          onSearch={handleSearch}
          onNavigateToUpload={handleNavigateToUpload}
        />
      ) : (
        <ResultsPage
          results={searchResults}
          query={searchQuery}
          onBackToSearch={handleBackToSearch}
          onViewDocument={handleViewDocument}
        />
      )}
    </ThemeProvider>
  );
}

export default App;
