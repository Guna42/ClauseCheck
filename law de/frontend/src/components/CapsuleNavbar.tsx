import React from 'react';

interface CapsuleNavbarProps {
  active?: 'home' | 'contracts' | 'courtroom' | 'library';
}

const isLocal =
  typeof window !== 'undefined' &&
  ['localhost', '127.0.0.1'].includes(window.location.hostname) &&
  ['8080', '5175', '5173', '5174', '3000'].includes(window.location.port);

const LINKS = isLocal
  ? {
      home: 'http://localhost:8080',
      contracts: 'http://localhost:5175',
      courtroom: 'http://localhost:5173',
      library: 'http://localhost:3000',
    }
  : {
      home: '/',
      contracts: '/contracts',
      courtroom: '/courtroom',
      library: '/library',
    };

const CapsuleNavbar: React.FC<CapsuleNavbarProps> = ({ active = 'courtroom' }) => {
  return (
    <div className="capsule-nav-wrap">
      <nav className="capsule-nav" aria-label="Workspace navigation">
        <a
          href={LINKS.home}
          className={`capsule-item ${active === 'home' ? 'active' : ''}`}
          aria-label="Home"
          title="Home"
        >
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M3 10.5L12 3l9 7.5" />
            <path d="M5 9.5V20a1 1 0 0 0 1 1h4v-6h4v6h4a1 1 0 0 0 1-1V9.5" />
          </svg>
          <span className="capsule-tooltip">Home</span>
        </a>

        <a
          href={LINKS.contracts}
          className={`capsule-item ${active === 'contracts' ? 'active' : ''}`}
          aria-label="AI Contract Analysis"
          title="AI Contract Analysis"
        >
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
            <polyline points="14 2 14 8 20 8" />
            <line x1="9" y1="15" x2="15" y2="15" />
            <line x1="9" y1="11" x2="11" y2="11" />
          </svg>
          <span className="capsule-tooltip">AI Contract Analysis</span>
        </a>

        <a
          href={LINKS.courtroom}
          className={`capsule-item ${active === 'courtroom' ? 'active' : ''}`}
          aria-label="Courtroom Simulation"
          title="Courtroom Simulation"
        >
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M12 3v18" />
            <path d="M5 7h14" />
            <path d="M5 7l-2 6h4l-2-6z" />
            <path d="M19 7l-2 6h4l-2-6z" />
            <path d="M8 21h8" />
          </svg>
          <span className="capsule-tooltip">Courtroom Simulation</span>
        </a>

        <a
          href={LINKS.library}
          className={`capsule-item ${active === 'library' ? 'active' : ''}`}
          aria-label="Case File Library"
          title="Case File Library"
        >
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M2 4.5A2.5 2.5 0 0 1 4.5 2H11v18H4.5A2.5 2.5 0 0 0 2 22z" />
            <path d="M22 4.5A2.5 2.5 0 0 0 19.5 2H13v18h6.5A2.5 2.5 0 0 1 22 22z" />
          </svg>
          <span className="capsule-tooltip">Case File Library</span>
        </a>
      </nav>
    </div>
  );
};

export default CapsuleNavbar;
