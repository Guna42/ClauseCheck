import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import fetch from 'node-fetch';
import { spawn } from 'child_process';
import path from 'path';
import os from 'os';
import { fileURLToPath } from 'url';
import multer from 'multer';
import fs from 'fs';
import pdfParse from 'pdf-parse/lib/pdf-parse.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5001; // Changed to port 5001
const API_TOKEN = process.env.INDIAN_KANOON_API_TOKEN?.trim();

// Middleware
app.use(cors());
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ limit: '50mb', extended: true }));

// Configure multer for file uploads (use OS temp dir for serverless compatibility)
const uploadsDir = path.join(os.tmpdir(), 'clausecheck-uploads');
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}

const upload = multer({
  dest: uploadsDir,
  limits: { fileSize: 50 * 1024 * 1024 } // 50MB limit
});

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', message: 'India Case Search API is running' });
});

// Get full document content
app.get('/api/doc/:docId', async (req, res) => {
  try {
    const { docId } = req.params;

    if (!docId) {
      return res.status(400).json({ error: 'Document ID is required' });
    }

    if (!API_TOKEN) {
      return res.status(500).json({ 
        error: 'API token not configured' 
      });
    }

    const apiUrl = `https://api.indiankanoon.org/doc/${docId}/`;
    console.log(`Fetching document: ${docId}`);

    const response = await fetch(apiUrl, {
      method: 'POST',
      headers: {
        'Accept': 'application/json',
        'Content-Type': 'application/x-www-form-urlencoded',
        'Authorization': `Token ${API_TOKEN}`
      }
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error(`Document API Error ${response.status}:`, errorText);
      throw new Error(`Failed to fetch document: ${response.status}`);
    }

    const data = await response.json();
    console.log('Document fetched successfully:', docId);
    console.log('Document keys:', Object.keys(data));
    res.json(data);

  } catch (error) {
    console.error('Document API Error:', error);
    res.status(500).json({ 
      error: 'Failed to fetch document',
      message: error.message 
    });
  }
});

// Download PDF endpoint
app.get('/api/download/:docId', async (req, res) => {
  try {
    const { docId } = req.params;

    if (!docId) {
      return res.status(400).json({ error: 'Document ID is required' });
    }

    if (!API_TOKEN) {
      return res.status(500).json({ 
        error: 'API token not configured' 
      });
    }

    const apiUrl = `https://api.indiankanoon.org/origdoc/${docId}/`;
    console.log(`Downloading PDF: ${docId}`);

    const response = await fetch(apiUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
        'Authorization': `Token ${API_TOKEN}`
      }
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error(`PDF Download Error ${response.status}:`, errorText);
      throw new Error(`Failed to download PDF: ${response.status}`);
    }

    // Forward the PDF to client
    const contentType = response.headers.get('content-type') || 'application/pdf';
    const contentDisposition = `attachment; filename="case-${docId}.pdf"`;
    
    res.setHeader('Content-Type', contentType);
    res.setHeader('Content-Disposition', contentDisposition);
    
    response.body.pipe(res);

  } catch (error) {
    console.error('Download API Error:', error);
    res.status(500).json({ 
      error: 'Failed to download PDF',
      message: error.message 
    });
  }
});

// Summarize document from Indian Kanoon
app.post('/api/summarize', async (req, res) => {
  try {
    const { docId, documentText } = req.body;

    if (!documentText) {
      return res.status(400).json({ error: 'Document text is required' });
    }

    console.log(`Summarizing document: ${docId || 'uploaded'}`);

  const summary = await callLLMLegalSummarizer({ text: documentText });
    
    res.json({ summary });

  } catch (error) {
    console.error('Summarize API Error:', error);
    res.status(500).json({ 
      error: 'Failed to summarize document',
      message: error.message 
    });
  }
});

// Upload and summarize external PDF
app.post('/api/summarize-upload', upload.single('pdf'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'No PDF file uploaded' });
    }

    console.log(`Processing uploaded file: ${req.file.originalname}`);

    const filePath = req.file.path;
    
    // Run Python summarizer on the uploaded PDF
  const summary = await callLLMLegalSummarizer({ pdfPath: filePath });
    
    // Clean up uploaded file
    fs.unlinkSync(filePath);
    
    res.json({ summary });

  } catch (error) {
    console.error('Upload Summarize Error:', error);
    // Clean up file if it exists
    if (req.file && fs.existsSync(req.file.path)) {
      fs.unlinkSync(req.file.path);
    }
    res.status(500).json({ 
      error: 'Failed to process uploaded document',
      message: error.message 
    });
  }
});

// Helper function to call Python summarizer with document text

function resolvePythonExecutable() {
  const venvWin = path.join(__dirname, '../../.venv/Scripts/python.exe');
  if (fs.existsSync(venvWin)) {
    return venvWin;
  }
  const venvPosix = path.join(__dirname, '../../.venv/bin/python');
  if (fs.existsSync(venvPosix)) {
    return venvPosix;
  }
  return 'python';
}

function cleanDocumentHtml(rawText) {
  if (!rawText) return '';
  let text = String(rawText)
    .replace(/<script[^>]*>[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style[^>]*>[\s\S]*?<\/style>/gi, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&mdash;/g, '—')
    .replace(/&ndash;/g, '–')
    .replace(/[ \t\r\f\v]+/g, ' ')
    .replace(/\n\s*\n+/g, '\n\n')
    .trim();
  return text.length > 6000 ? text.slice(0, 6000) : text;
}

async function summarizeWithGroqNode({ text, pdfPath }) {
  const groqKey = process.env.GROQ_API_KEY?.trim();
  if (!groqKey) return null;

  let rawText = text || '';
  if (pdfPath) {
    const buffer = fs.readFileSync(pdfPath);
    const parsed = await pdfParse(buffer);
    rawText = parsed.text || '';
  }

  const cleaned = cleanDocumentHtml(rawText);
  if (!cleaned) {
    throw new Error('No readable text found in document.');
  }

  const prompt = `You are a legal assistant. Analyze the following legal document and generate a structured summary in this format:

LEGAL CASE SUMMARY
============================================================

**CASE INFORMATION:**
- Case Name: [Extract if possible]
- Case Number: [Extract if possible]
- Court: [Extract if possible]
- Date Filed: [Extract if possible]
- Current Status: [Extract if possible]

**PARTIES:**
- Persons Involved: [Extract if possible]
- Organizations Involved: [Extract if possible]
- Plaintiff's Counsel: [Extract if possible]
- Defendant's Counsel: [Extract if possible]

**CASE TYPE:**
- Legal Area: [Extract if possible]
- Specific Claims: [Extract if possible]

**SUMMARY OF FACTS:**
[Extract if possible]

**EVIDENCE:**
- Documentary Evidence: [Extract if possible]
- Witness Testimony: [Extract if possible]
- Physical Evidence: [Extract if possible]
- Expert Testimony: [Extract if possible]

**LEGAL ARGUMENTS:**
- Plaintiff's Arguments: [Extract if possible]
- Defendant's Arguments: [Extract if possible]

**KEY ISSUES:**
[Extract if possible]

**PROCEDURAL HISTORY:**
[Extract if possible]

**VERDICT / DECISION:**
[Extract if possible]

**IMPORTANT DATES:**
[Extract if possible]

**NOTABLE POINTS:**
[Extract if possible]

Document:
${cleaned}
`;

  const model = process.env.GROQ_MODEL_NAME?.trim() || 'openai/gpt-oss-120b';
  const payload = {
    model,
    messages: [{ role: 'user', content: prompt }],
    temperature: 0.2,
    max_completion_tokens: 3000,
  };
  if (model.includes('gpt-oss')) {
    payload.reasoning_effort = 'low';
    payload.include_reasoning = false;
  }

  const resp = await fetch('https://api.groq.com/openai/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${groqKey}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(payload),
  });

  if (!resp.ok) {
    const errBody = await resp.text();
    throw new Error(`Groq API error (${resp.status}): ${errBody}`);
  }

  const data = await resp.json();
  const content = data?.choices?.[0]?.message?.content?.trim();
  if (!content) {
    throw new Error('Groq API returned an empty summary.');
  }
  return content;
}

async function callLLMLegalSummarizer({ text, pdfPath }) {
  if (process.env.GROQ_API_KEY?.trim() || process.env.VERCEL) {
    return await summarizeWithGroqNode({ text, pdfPath });
  }

  return new Promise((resolve, reject) => {
    const pythonScript = path.join(__dirname, '../lib/llm_legal_summarizer.py');
    const libDir = path.join(__dirname, '../lib');
    const pythonCmd = resolvePythonExecutable();
    let args = [pythonScript];
    let useStdin = false;
    if (pdfPath) {
      args.push(pdfPath);
    } else {
      useStdin = true;
    }
    const python = spawn(pythonCmd, args, {
      cwd: libDir,
      env: {
        ...process.env,
        PYTHONPATH: libDir,
        PYTHONIOENCODING: 'utf-8',
        PYTHONUTF8: '1'
      }
    });
    let output = '';
    let errorOutput = '';
    python.stdout.on('data', (data) => {
      output += data.toString('utf8');
    });
    python.stderr.on('data', (data) => {
      errorOutput += data.toString('utf8');
      console.log('Python stderr:', data.toString('utf8'));
    });
    python.on('close', (code) => {
      if (code !== 0) {
        reject(new Error(`Python script failed: ${errorOutput}`));
      } else {
        resolve(output.trim());
      }
    });
    python.on('error', (err) => {
      reject(new Error(`Failed to start Python: ${err.message}`));
    });
    if (useStdin && text) {
      python.stdin.on('error', (err) => {
        console.warn('Python stdin write warning:', err.message);
      });
      python.stdin.write(text, 'utf8');
      python.stdin.end();
    }
  });
}


// Search endpoint
app.get('/api/search', async (req, res) => {
  try {
    const { query, pagenum = 0 } = req.query;

    if (!query) {
      return res.status(400).json({ error: 'Search query is required' });
    }

    if (!API_TOKEN) {
      return res.status(500).json({ 
        error: 'API token not configured. Please set INDIAN_KANOON_API_TOKEN in .env file' 
      });
    }

    // Construct Indian Kanoon API URL
    const apiUrl = `https://api.indiankanoon.org/search/`;

    console.log(`Searching for: ${query}`);

    // Call Indian Kanoon API with POST method
    const response = await fetch(apiUrl, {
      method: 'POST',
      headers: {
        'Accept': 'application/json',
        'Content-Type': 'application/x-www-form-urlencoded',
        'Authorization': `Token ${API_TOKEN}`
      },
      body: `formInput=${encodeURIComponent(query)}&pagenum=${pagenum}`
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error(`API Error ${response.status}:`, errorText);
      
      if (response.status === 403 || response.status === 401) {
        return res.status(403).json({ 
          error: 'Authentication failed. Please check your API token is valid and active.',
          details: 'Visit https://indiankanoon.org/account/ to verify your token'
        });
      }
      throw new Error(`API returned status ${response.status}: ${errorText}`);
    }

    const data = await response.json();

    // Parse and format the results
    const formattedResults = parseSearchResults(data);

    res.json({
      query,
      pagenum: parseInt(pagenum),
      count: formattedResults.length,
      results: formattedResults
    });

  } catch (error) {
    console.error('Search API Error:', error);
    res.status(500).json({ 
      error: 'Failed to fetch search results',
      message: error.message 
    });
  }
});

// Helper function to parse Indian Kanoon API response
function parseSearchResults(data) {
  if (!data || !data.docs) {
    return [];
  }

  return data.docs.map((doc, index) => {
    const docId = doc.tid || doc.docid;
    const title = doc.title || doc.headline || 'Untitled Case';
    const url = `https://indiankanoon.org/doc/${docId}/`;
    
    // Check if PDF/court copy is available
    // Indian Kanoon provides court copies at /doc/<docid>/download/ or via origdoc API
    const hasPdf = doc.has_court_copy || false;
    const pdfUrl = hasPdf ? `https://api.indiankanoon.org/origdoc/${docId}/` : null;

    return {
      id: index,
      docId: docId,
      title: cleanTitle(title),
      url: url,
      pdf: pdfUrl,
      author: doc.author || null,
      court: doc.court || null,
      date: doc.date || null,
      cite: doc.cite || null
    };
  });
}

// Helper to clean HTML entities and extra whitespace from titles
function cleanTitle(title) {
  return title
    .replace(/<[^>]*>/g, '') // Remove HTML tags
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/\s+/g, ' ')
    .trim();
}

// Start server locally (Vercel imports the exported Express app)
if (!process.env.VERCEL) {
  app.listen(PORT, () => {
    console.log(`🚀 India Case Search API running on http://localhost:${PORT}`);
    console.log(`API Token configured: ${API_TOKEN ? 'Yes ✓' : 'No ✗'}`);
  });
}

export default app;
