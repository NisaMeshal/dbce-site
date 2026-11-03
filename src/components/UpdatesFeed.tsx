import React from 'react';
import {
  Search,
  ExternalLink,
  Calendar,
  Tag,
  Sparkles,
  Filter,
  CheckCircle2,
} from 'lucide-react';
import {
  CloudUpdateArticle,
  ContentType,
  DatabaseProduct,
  ScanResult,
} from '../types';

interface UpdatesFeedProps {
  articles: CloudUpdateArticle[];
  selectedProduct: DatabaseProduct;
  onSelectProduct: (product: DatabaseProduct) => void;
  selectedContentType: ContentType;
  onSelectContentType: (type: ContentType) => void;
  searchQuery: string;
  onSearchChange: (q: string) => void;
  lastScanResult: ScanResult | null;
}

const ALL_PRODUCTS: DatabaseProduct[] = [
  'All',
  'AlloyDB',
  'Cloud SQL',
  'Spanner',
  'Bigtable',
  'Firestore',
  'Memorystore',
  'DMS & Datastream',
  'Oracle@Google Cloud',
  'AI & Agentic Databases',
];

const CONTENT_TYPES: ContentType[] = [
  'All',
  'Blog Post',
  'Architecture / AI',
  'Customer Story',
  'Release Note',
];

export const UpdatesFeed: React.FC<UpdatesFeedProps> = ({
  articles,
  selectedProduct,
  onSelectProduct,
  selectedContentType,
  onSelectContentType,
  searchQuery,
  onSearchChange,
  lastScanResult,
}) => {
  return (
    <section className="content-section" id="updates-feed-section">
      <div className="section-header-row">
        <div>
          <span className="section-kicker">LIVE STREAM • CLOUD UPDATES 📢 & DAILY RSS SCANNER</span>
          <h2>Google Cloud Database Blog & Release Feed</h2>
          <p className="section-desc">
            Automatically harvested from <strong>Cloud Updates 📢</strong> (spaces/AAAA0P660jI) and
            the daily Google Cloud Blog database article classifier.
          </p>
        </div>
      </div>

      {lastScanResult && (
        <div className="scan-status-banner" role="status">
          <CheckCircle2 size={18} />
          <div>
            <strong>Daily Database Scanner Complete:</strong> Scanned{' '}
            {lastScanResult.totalArticlesScanned} articles, classified{' '}
            {lastScanResult.databaseArticlesFound} database articles, and added{' '}
            {lastScanResult.newlyAddedCount} new post(s) at{' '}
            {new Date(lastScanResult.scannedAt).toLocaleTimeString()}.
          </div>
        </div>
      )}

      <div className="filter-toolbar">
        <div className="search-input-wrapper">
          <Search size={17} className="search-icon" />
          <input
            id="input-search-updates"
            type="search"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Search AlloyDB ScaNN, Spanner Graph, Blue-Green, DMS, Valkey, MCP..."
            aria-label="Search database updates"
          />
        </div>

        <div className="type-filter-group" role="group" aria-label="Content Type Filter">
          <Filter size={15} className="filter-label-icon" />
          {CONTENT_TYPES.map((type) => (
            <button
              key={type}
              id={`filter-type-${type.toLowerCase().replace(/[^a-z0-9]/g, '-')}`}
              type="button"
              className={`chip-btn ${selectedContentType === type ? 'active' : ''}`}
              onClick={() => onSelectContentType(type)}
            >
              {type}
            </button>
          ))}
        </div>
      </div>

      <div className="product-pills-row" role="group" aria-label="Database Product Filter">
        {ALL_PRODUCTS.map((product) => (
          <button
            key={product}
            id={`filter-product-${product.toLowerCase().replace(/[^a-z0-9]/g, '-')}`}
            type="button"
            className={`product-pill ${selectedProduct === product ? 'active' : ''}`}
            onClick={() => onSelectProduct(product)}
          >
            {product}
          </button>
        ))}
      </div>

      <div className="results-meta-bar">
        <span>
          Showing <strong>{articles.length}</strong> database update(s)
          {selectedProduct !== 'All' ? ` for ${selectedProduct}` : ''}
        </span>
      </div>

      {articles.length === 0 ? (
        <div className="empty-state-box">
          <p>No database articles matched your current filters.</p>
          <button
            id="btn-reset-update-filters"
            type="button"
            className="btn-secondary"
            onClick={() => {
              onSelectProduct('All');
              onSelectContentType('All');
              onSearchChange('');
            }}
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="updates-grid">
          {articles.map((article) => {
            const pubDate = new Date(article.publishedAt).toLocaleDateString('en-US', {
              year: 'numeric',
              month: 'short',
              day: 'numeric',
            });

            return (
              <article key={article.id} className="update-card">
                <div className="update-card-header">
                  <span className={`content-type-badge type-${article.contentType.toLowerCase().replace(/[^a-z]/g, '')}`}>
                    {article.contentType === 'Architecture / AI' && <Sparkles size={12} />}
                    {article.contentType}
                  </span>
                  <span className="update-date">
                    <Calendar size={12} />
                    {pubDate}
                  </span>
                </div>

                <h3 className="update-title">
                  <a href={article.url} target="_blank" rel="noopener noreferrer">
                    {article.title}
                  </a>
                </h3>

                <p className="update-summary">{article.summary}</p>

                <div className="update-card-footer">
                  <div className="update-tags">
                    {article.products.map((prod) => (
                      <span
                        key={prod}
                        className="prod-tag"
                        onClick={() => onSelectProduct(prod as DatabaseProduct)}
                        role="button"
                        tabIndex={0}
                      >
                        <Tag size={11} />
                        {prod}
                      </span>
                    ))}
                  </div>

                  <a
                    href={article.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="read-more-link"
                  >
                    <span>Read Post</span>
                    <ExternalLink size={13} />
                  </a>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
};
