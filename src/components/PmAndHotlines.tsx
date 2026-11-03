import React, { useState } from 'react';
import { Search, MessageSquare, UserCheck, ExternalLink, Headphones } from 'lucide-react';
import { HotlineItem, PmContact } from '../types';

interface PmAndHotlinesProps {
  pmDirectory: PmContact[];
  hotlines: HotlineItem[];
}

export const PmAndHotlines: React.FC<PmAndHotlinesProps> = ({ pmDirectory, hotlines }) => {
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [selectedProduct, setSelectedProduct] = useState<string>('All');

  const products = ['All', ...Array.from(new Set(pmDirectory.map((pm) => pm.product)))];

  const filteredPms = pmDirectory.filter((pm) => {
    const matchesProduct = selectedProduct === 'All' || pm.product === selectedProduct;
    const matchesQuery =
      searchQuery.trim() === '' ||
      pm.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      pm.role.toLowerCase().includes(searchQuery.toLowerCase()) ||
      pm.product.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesProduct && matchesQuery;
  });

  return (
    <section className="content-section" id="pm-hotlines-section">
      <div className="section-header-row">
        <div>
          <span className="section-kicker">PRODUCT INTERLOCKS & ESCALATIONS • GO/NORTHAM-DATABASES/RESOURCES</span>
          <h2>Database Product Managers (PMs) & Product Hotlines</h2>
          <p className="section-desc">
            Direct field hotlines, Google Chat spaces, and Product Management contacts across all
            Google Cloud Database products.
          </p>
        </div>
      </div>

      <div className="hotlines-subsection">
        <div className="section-Subheader">
          <div className="subheader-left">
            <Headphones size={18} />
            <h3>Product Hotlines & Field Chat Channels</h3>
          </div>
        </div>
        <div className="hotlines-grid">
          {hotlines.map((hotline) => (
            <div key={hotline.product} className="hotline-card">
              <div className="hotline-top">
                <span className="hotline-product">{hotline.product}</span>
                <MessageSquare size={16} className="hotline-icon" />
              </div>
              <div className="hotline-group-name">{hotline.group}</div>
              <a
                href={hotline.url}
                target="_blank"
                rel="noopener noreferrer"
                className="hotline-link"
              >
                <span>{hotline.chatLabel}</span>
                <ExternalLink size={13} />
              </a>
            </div>
          ))}
        </div>
      </div>

      <div className="pm-directory-subsection">
        <div className="section-Subheader">
          <div className="subheader-left">
            <UserCheck size={18} />
            <h3>Database Product Management (PM) Directory</h3>
          </div>
        </div>

        <div className="filter-toolbar">
          <div className="search-input-wrapper">
            <Search size={17} className="search-icon" />
            <input
              id="input-search-pms"
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search PM by name, product (AlloyDB, Spanner, Cloud SQL, Oracle) or focus area..."
              aria-label="Search Product Managers"
            />
          </div>
        </div>

        <div className="product-pills-row" role="group" aria-label="PM Product Filter">
          {products.map((prod) => (
            <button
              key={prod}
              id={`pm-filter-${prod.toLowerCase().replace(/[^a-z0-9]/g, '-')}`}
              type="button"
              className={`product-pill ${selectedProduct === prod ? 'active' : ''}`}
              onClick={() => setSelectedProduct(prod)}
            >
              {prod}
            </button>
          ))}
        </div>

        <div className="pm-grid">
          {filteredPms.map((pm) => (
            <div key={`${pm.product}-${pm.name}`} className="pm-card">
              <span className="pm-product-badge">{pm.product}</span>
              <h4>{pm.name}</h4>
              <p className="pm-role">{pm.role}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};
