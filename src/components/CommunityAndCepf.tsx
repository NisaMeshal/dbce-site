import React from 'react';
import {
  Award,
  GraduationCap,
  Users,
  CheckCircle2,
  ExternalLink,
  Layers,
  Star,
} from 'lucide-react';
import { CepfFramework, TpcCommunityData } from '../types';

interface CommunityAndCepfProps {
  community: TpcCommunityData;
  cepf: CepfFramework;
}

export const CommunityAndCepf: React.FC<CommunityAndCepfProps> = ({ community, cepf }) => {
  return (
    <section className="content-section" id="community-cepf-section">
      <div className="section-header-row">
        <div>
          <span className="section-kicker">DATA MANAGEMENT TPC • GO/TPCS & GO/LEVELUP-CE</span>
          <h2>TPC Specializations, Leadership & CEPF L200–L400 Proficiency</h2>
          <p className="section-desc">
            Connect with Global and Regional Data Management TPC Co-Captains, Q3 &apos;26 Expert
            Contributors, and track your Professional Cloud Database Engineer (PCDBE) and CEPF
            L200–L400 accreditation milestones.
          </p>
        </div>
      </div>

      <div className="contributors-spotlight">
        <div className="section-Subheader">
          <div className="subheader-left">
            <Star size={18} />
            <h3>Q3 &apos;26 Data TPC Expert Contributors Spotlight</h3>
          </div>
        </div>
        <div className="contributors-grid">
          {community.expertContributors.map((contributor) => (
            <div key={contributor.ldap} className="contributor-card">
              <div className="contributor-top">
                <span className="award-pill">
                  <Award size={13} />
                  {contributor.award}
                </span>
                <a
                  href={`https://teams.googleplex.com/${contributor.ldap}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="ldap-badge"
                >
                  @{contributor.ldap}
                </a>
              </div>
              <h4>{contributor.name}</h4>
              <p>{contributor.impact}</p>
            </div>
          ))}
        </div>
      </div>

      <div className="cepf-subsection">
        <div className="section-Subheader">
          <div className="subheader-left">
            <GraduationCap size={18} />
            <h3>Certifications (PCDBE) & CEPF L200–L400 Progression</h3>
          </div>
        </div>

        <div className="pcdbe-banner-card">
          <div>
            <span className="pcdbe-tag">REQUIRED PRACTICE CERTIFICATION</span>
            <h4>{cepf.pcdbe.name}</h4>
            <p>
              <strong>Format:</strong> {cepf.pcdbe.duration} • <strong>Delivery:</strong>{' '}
              {cepf.pcdbe.delivery}
            </p>
          </div>
          <div className="pcdbe-links">
            {cepf.pcdbe.links.map((link) => (
              <a
                key={link.label}
                href={link.url}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-secondary"
              >
                <span>{link.label}</span>
                <ExternalLink size={13} />
              </a>
            ))}
          </div>
        </div>

        <div className="cepf-levels-grid">
          {cepf.levels.map((lvl) => (
            <div key={lvl.level} className="cepf-level-card">
              <div className="cepf-level-badge">{lvl.level}</div>
              <h4>{lvl.title}</h4>
              <ul>
                {lvl.requirements.map((req) => (
                  <li key={req}>
                    <CheckCircle2 size={14} className="check-icon" />
                    <span>{req}</span>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>

      <div className="specializations-subsection">
        <div className="section-Subheader">
          <div className="subheader-left">
            <Layers size={18} />
            <h3>7 Data Management TPC Specialization Tracks</h3>
          </div>
        </div>
        <div className="specializations-grid">
          {community.specializations.map((spec) => (
            <div key={spec.name} className="spec-card">
              <h4>{spec.name}</h4>
              <p>{spec.focus}</p>
              <div className="spec-products">
                {spec.products.map((p) => (
                  <span key={p} className="spec-product-chip">
                    {p}
                  </span>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="leadership-subsection">
        <div className="section-Subheader">
          <div className="subheader-left">
            <Users size={18} />
            <h3>Global & Regional Data Management TPC Co-Captains</h3>
          </div>
        </div>
        <div className="leadership-grid">
          {community.leadership.map((leader) => (
            <div key={leader.ldap} className="leader-card">
              <div className="leader-top">
                <span className="leader-region">{leader.region}</span>
                <a
                  href={`https://teams.googleplex.com/${leader.ldap}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="ldap-badge"
                >
                  @{leader.ldap}
                </a>
              </div>
              <h4>{leader.name}</h4>
              <p>{leader.role}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};
