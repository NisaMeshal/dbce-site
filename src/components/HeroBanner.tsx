import React from 'react';
import {
  ExternalLink,
  ShieldCheck,
  Sparkles,
  Users,
  BookOpen,
  ArrowRight,
  Cpu,
} from 'lucide-react';
import { CharterData, DatabaseProduct } from '../types';
import { ActiveTab } from './Navbar';

interface HeroBannerProps {
  charter: CharterData;
  totalArticles: number;
  selectedProduct: DatabaseProduct;
  onSelectProduct: (product: DatabaseProduct) => void;
  onNavigateTab: (tab: ActiveTab) => void;
}

const PRODUCT_PILLARS: Array<{
  id: DatabaseProduct;
  label: string;
  tagline: string;
  accent: string;
}> = [
  { id: 'AlloyDB', label: 'AlloyDB & Omni', tagline: 'Enterprise PG, ScaNN & AI', accent: 'blue' },
  { id: 'Cloud SQL', label: 'Cloud SQL', tagline: 'PG, MySQL, SQL Server E+', accent: 'indigo' },
  { id: 'Spanner', label: 'Cloud Spanner', tagline: 'Multi-Model, Graph & Omni', accent: 'teal' },
  { id: 'Bigtable', label: 'Cloud Bigtable', tagline: 'Sub-ms NoSQL & In-Memory', accent: 'cyan' },
  { id: 'Firestore', label: 'Firestore', tagline: 'Document DB & Mongo Compat', accent: 'amber' },
  { id: 'Memorystore', label: 'Memorystore', tagline: 'Valkey 9.1 & Redis Cluster', accent: 'red' },
  {
    id: 'DMS & Datastream',
    label: 'DMS & Datastream',
    tagline: 'Gemini Code Conversion & CDC',
    accent: 'green',
  },
  {
    id: 'Oracle@Google Cloud',
    label: 'Oracle@Google Cloud',
    tagline: 'Exadata, Autonomous DB & BMS',
    accent: 'orange',
  },
  {
    id: 'AI & Agentic Databases',
    label: 'AI & Agentic DBs',
    tagline: 'MCP Toolbox, DB Center & Agents',
    accent: 'emerald',
  },
];

export const HeroBanner: React.FC<HeroBannerProps> = ({
  charter,
  totalArticles,
  selectedProduct,
  onSelectProduct,
  onNavigateTab,
}) => {
  return (
    <section className="hero-section" id="hero-section">
      <div className="hero-top-grid">
        <div className="hero-main-card">
          <div className="hero-eyebrow">
            <ShieldCheck size={15} />
            <span>{charter.tagline}</span>
            <span className="eyebrow-divider">•</span>
            <span>us-west1 Cloud Run</span>
          </div>
          <h1>{charter.title}</h1>
          <p className="hero-mission">{charter.mission}</p>

          <div className="quick-links-bar" aria-label="Go Shortlinks">
            {charter.quickLinks.map((item) => (
              <a
                key={item.label}
                href={item.url}
                target="_blank"
                rel="noopener noreferrer"
                className="quick-link-chip"
              >
                <span className="chip-label">{item.label}</span>
                <span className="chip-badge">{item.badge}</span>
                <ExternalLink size={12} />
              </a>
            ))}
          </div>
        </div>

        <div className="hero-stats-panel">
          <div className="stat-card" onClick={() => onNavigateTab('updates')} role="button" tabIndex={0}>
            <div className="stat-icon blue">
              <BookOpen size={20} />
            </div>
            <div>
              <div className="stat-value">{totalArticles}+</div>
              <div className="stat-label">Curated Database Updates from Cloud Updates 📢</div>
            </div>
          </div>

          <div className="stat-card" onClick={() => onNavigateTab('migration')} role="button" tabIndex={0}>
            <div className="stat-icon green">
              <Sparkles size={20} />
            </div>
            <div>
              <div className="stat-value">5 Core Suites</div>
              <div className="stat-label">DMA, Migration Center, SMT, Firestore & Gemini DMS</div>
            </div>
          </div>

          <div className="stat-card" onClick={() => onNavigateTab('pm-hotlines')} role="button" tabIndex={0}>
            <div className="stat-icon amber">
              <Users size={20} />
            </div>
            <div>
              <div className="stat-value">30+ PMs & Hotlines</div>
              <div className="stat-label">Direct Product Management, Black Belt & Hotline Access</div>
            </div>
          </div>
        </div>
      </div>

      <div className="pillars-strip">
        <div className="section-Subheader">
          <div className="subheader-left">
            <Cpu size={16} />
            <h2>9 Database Practice Pillars — Filter Updates & Assets by Product</h2>
          </div>
          {selectedProduct !== 'All' && (
            <button
              id="btn-clear-pillar-filter"
              type="button"
              className="btn-text-clear"
              onClick={() => onSelectProduct('All')}
            >
              Show All Products
            </button>
          )}
        </div>

        <div className="pillars-grid">
          {PRODUCT_PILLARS.map((pillar) => {
            const isSelected = selectedProduct === pillar.id;
            return (
              <button
                key={pillar.id}
                id={`pillar-btn-${pillar.id.toLowerCase().replace(/[^a-z0-9]/g, '-')}`}
                type="button"
                className={`pillar-card accent-${pillar.accent} ${isSelected ? 'selected' : ''}`}
                onClick={() => onSelectProduct(isSelected ? 'All' : pillar.id)}
              >
                <div className="pillar-card-top">
                  <span className="pillar-name">{pillar.label}</span>
                  <ArrowRight size={14} className="pillar-arrow" />
                </div>
                <span className="pillar-tagline">{pillar.tagline}</span>
              </button>
            );
          })}
        </div>
      </div>

      <div className="xfn-section">
        <div className="section-Subheader">
          <h2>Cross-Functional Engagement Model (go/northam-databases)</h2>
        </div>
        <div className="xfn-grid">
          {charter.crossFunctionalTeams.map((team) => (
            <div key={team.name} className="xfn-card">
              <div className="xfn-role-tag">{team.role}</div>
              <h3>{team.name}</h3>
              <p>{team.description}</p>
              <div className="xfn-footer">{team.actionLabel}</div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};
