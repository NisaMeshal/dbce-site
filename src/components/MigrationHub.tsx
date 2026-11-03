import React, { useState } from 'react';
import {
  Compass,
  ArrowRight,
  CheckCircle,
  ExternalLink,
  AlertTriangle,
  Building2,
} from 'lucide-react';
import { MigrationTool, PartnerItem } from '../types';

interface MigrationHubProps {
  tools: MigrationTool[];
  partners: PartnerItem[];
}

const SOURCE_ENGINES = [
  'All Sources',
  'Oracle',
  'SQL Server',
  'PostgreSQL',
  'MySQL',
  'MongoDB',
  'Cassandra',
] as const;

export const MigrationHub: React.FC<MigrationHubProps> = ({ tools, partners }) => {
  const [selectedSource, setSelectedSource] = useState<string>('All Sources');

  const filteredTools =
    selectedSource === 'All Sources'
      ? tools
      : tools.filter((t) =>
          t.supportedSources.some((s) => s.toLowerCase() === selectedSource.toLowerCase())
        );

  return (
    <section className="content-section" id="migration-hub-section">
      <div className="section-header-row">
        <div>
          <span className="section-kicker">ASSESSMENT & MIGRATION TOOLING • GO/NORTHAM-DATABASES/TOOLS</span>
          <h2>Interactive Database Migration Path Finder</h2>
          <p className="section-desc">
            Select your customer&apos;s source database engine to identify the recommended Google Cloud
            assessment suite, migration tool, and certified partner workshops.
          </p>
        </div>
      </div>

      <div className="source-selector-box">
        <div className="source-selector-label">
          <Compass size={18} />
          <span>Select Customer Source Database Engine:</span>
        </div>
        <div className="source-buttons-row" role="group" aria-label="Source Database Selector">
          {SOURCE_ENGINES.map((engine) => (
            <button
              key={engine}
              id={`source-engine-${engine.toLowerCase().replace(/[^a-z0-9]/g, '-')}`}
              type="button"
              className={`product-pill ${selectedSource === engine ? 'active' : ''}`}
              onClick={() => setSelectedSource(engine)}
            >
              {engine}
            </button>
          ))}
        </div>
      </div>

      <div className="migration-tools-grid">
        {filteredTools.map((tool) => (
          <div key={tool.id} className="migration-tool-card">
            <div className="tool-card-top">
              <span className="tool-category-badge">{tool.category}</span>
              <a
                href={tool.link}
                target="_blank"
                rel="noopener noreferrer"
                className="tool-ext-link"
              >
                <span>Open Tool</span>
                <ExternalLink size={13} />
              </a>
            </div>

            <h3>{tool.name}</h3>
            <p className="tool-when-to-use">{tool.whenToUse}</p>

            <div className="pathway-strip">
              <div className="pathway-group">
                <span className="pathway-caption">Sources</span>
                <div className="pathway-pills">
                  {tool.supportedSources.map((src) => (
                    <span key={src} className="pathway-pill source">
                      {src}
                    </span>
                  ))}
                </div>
              </div>
              <ArrowRight size={16} className="pathway-arrow" />
              <div className="pathway-group">
                <span className="pathway-caption">Target GCP Databases</span>
                <div className="pathway-pills">
                  {tool.supportedTargets.map((tgt) => (
                    <span key={tgt} className="pathway-pill target">
                      {tgt}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            <ul className="tool-highlights">
              {tool.highlights.map((item) => (
                <li key={item}>
                  <CheckCircle size={14} className="check-icon" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>

      <div className="blocker-callout-card">
        <div className="blocker-left">
          <AlertTriangle size={22} />
          <div>
            <h3>Encountering a Technical Deal Blocker (TDB) or Cloud Blocker?</h3>
            <p>
              Partner with our Product Management and Black Belt teams to triage and track roadmap
              gaps blocking Stage 2 technical wins.
            </p>
          </div>
        </div>
        <div className="blocker-actions">
          <a
            href="http://go/cb-training"
            target="_blank"
            rel="noopener noreferrer"
            className="btn-secondary"
          >
            <span>go/cb-training</span>
            <ExternalLink size={14} />
          </a>
          <a
            href="http://go/Cloud-Blockers-Dashboards"
            target="_blank"
            rel="noopener noreferrer"
            className="btn-primary"
          >
            <span>go/Cloud-Blockers-Dashboards</span>
            <ExternalLink size={14} />
          </a>
        </div>
      </div>

      <div className="partners-subsection">
        <div className="section-Subheader">
          <div className="subheader-left">
            <Building2 size={18} />
            <h2>Validated Database Migration & Workshop Partners</h2>
          </div>
        </div>
        <div className="partners-grid">
          {partners.map((partner) => (
            <div key={partner.name} className="partner-card">
              <div className="partner-header">
                <h3>{partner.name}</h3>
              </div>
              <p className="partner-specialties">{partner.specialties}</p>
              <div className="partner-workshops">
                {partner.workshops.map((ws) => (
                  <span key={ws} className="workshop-badge">
                    {ws}
                  </span>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};
