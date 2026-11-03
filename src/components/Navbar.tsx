import React from 'react';
import {
  Database,
  RefreshCw,
  ExternalLink,
  Sun,
  Moon,
  PlusCircle,
  BookOpen,
  Compass,
  Award,
  Users,
  Layers,
} from 'lucide-react';

export type ActiveTab =
  | 'overview'
  | 'updates'
  | 'migration'
  | 'assets'
  | 'pm-hotlines'
  | 'community';

interface NavbarProps {
  activeTab: ActiveTab;
  onSelectTab: (tab: ActiveTab) => void;
  onTriggerDailyScan: () => void;
  onOpenSubmitModal: () => void;
  isScanning: boolean;
  lastScanTimestamp: string;
  theme: 'light' | 'dark';
  onToggleTheme: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  activeTab,
  onSelectTab,
  onTriggerDailyScan,
  onOpenSubmitModal,
  isScanning,
  lastScanTimestamp,
  theme,
  onToggleTheme,
}) => {
  const navItems: Array<{ id: ActiveTab; label: string; icon: React.ReactNode }> = [
    { id: 'overview', label: 'Practice Hub', icon: <Layers size={16} /> },
    { id: 'updates', label: 'Cloud Updates 📢', icon: <BookOpen size={16} /> },
    { id: 'migration', label: 'Migration & Tools', icon: <Compass size={16} /> },
    { id: 'assets', label: 'Golden Decks & Demos', icon: <Database size={16} /> },
    { id: 'pm-hotlines', label: 'PMs & Hotlines', icon: <Users size={16} /> },
    { id: 'community', label: 'TPC & CEPF L200-L400', icon: <Award size={16} /> },
  ];

  const formattedScanDate = lastScanTimestamp
    ? new Date(lastScanTimestamp).toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      })
    : 'Today';

  return (
    <header className="top-navbar" id="top-navbar">
      <div className="navbar-container">
        <div className="brand-group" onClick={() => onSelectTab('overview')} role="button" tabIndex={0}>
          <div className="brand-logo">
            <Database size={22} />
          </div>
          <div className="brand-text">
            <div className="brand-title-row">
              <span className="brand-name">Google Cloud Database TPC</span>
              <span className="brand-badge">go/northam-databases</span>
            </div>
            <span className="brand-subtitle">
              Data Management Technical Practice Community • Googler Only
            </span>
          </div>
        </div>

        <nav className="nav-tabs" aria-label="Primary Navigation">
          {navItems.map((item) => (
            <button
              key={item.id}
              id={`nav-tab-${item.id}`}
              type="button"
              className={`nav-tab-btn ${activeTab === item.id ? 'active' : ''}`}
              onClick={() => onSelectTab(item.id)}
            >
              {item.icon}
              <span>{item.label}</span>
            </button>
          ))}
        </nav>

        <div className="navbar-actions">
          <button
            id="btn-scan-daily"
            type="button"
            className="btn-secondary scan-btn"
            onClick={onTriggerDailyScan}
            disabled={isScanning}
            title={`Last scanned: ${formattedScanDate}`}
          >
            <RefreshCw size={15} className={isScanning ? 'spin-icon' : ''} />
            <span>{isScanning ? 'Scanning...' : "Scan Today's Articles"}</span>
          </button>

          <button
            id="btn-open-classifier"
            type="button"
            className="btn-primary"
            onClick={onOpenSubmitModal}
          >
            <PlusCircle size={15} />
            <span>Test / Add Article</span>
          </button>

          <a
            id="link-gchat-space"
            href="https://chat.google.com/app/chat/AAAA0P660jI"
            target="_blank"
            rel="noopener noreferrer"
            className="icon-link-btn"
            title="Open Cloud Updates 📢 in Google Chat"
          >
            <ExternalLink size={16} />
          </a>

          <button
            id="btn-theme-toggle"
            type="button"
            className="icon-link-btn"
            onClick={onToggleTheme}
            aria-label="Toggle color theme"
            title="Toggle Light / Dark Mode"
          >
            {theme === 'light' ? <Moon size={16} /> : <Sun size={16} />}
          </button>
        </div>
      </div>
    </header>
  );
};
