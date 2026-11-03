import React, { useState } from 'react';
import { ExternalLink, Presentation, Terminal, FileText, Layers } from 'lucide-react';
import { GoldenAsset } from '../types';

interface AssetsVaultProps {
  assets: GoldenAsset[];
}

export const AssetsVault: React.FC<AssetsVaultProps> = ({ assets }) => {
  const [selectedProduct, setSelectedProduct] = useState<string>('All');

  const productOptions = [
    'All',
    ...Array.from(new Set(assets.map((a) => a.product))),
  ];

  const filteredAssets =
    selectedProduct === 'All'
      ? assets
      : assets.filter((a) => a.product === selectedProduct || a.product === 'All Databases');

  const getAssetIcon = (type: string) => {
    if (type.includes('Demo')) return <Terminal size={18} />;
    if (type.includes('Deck')) return <Presentation size={18} />;
    if (type.includes('Battlecard')) return <FileText size={18} />;
    return <Layers size={18} />;
  };

  return (
    <section className="content-section" id="assets-vault-section">
      <div className="section-header-row">
        <div>
          <span className="section-kicker">REUSABLE FIELD COLLATERAL • GO/NORTHAM-DB-CE-ASSETS & GO/DEMOS</span>
          <h2>Golden Decks, Demos & Technical Assets Vault</h2>
          <p className="section-desc">
            Customer-ready L100–L300 pitch decks, live demo environments (go/demos), IDC TCO
            studies, and competitive battlecards curated by the Database TPC.
          </p>
        </div>
      </div>

      <div className="product-pills-row" role="group" aria-label="Asset Product Filter">
        {productOptions.map((prod) => (
          <button
            key={prod}
            id={`asset-filter-${prod.toLowerCase().replace(/[^a-z0-9]/g, '-')}`}
            type="button"
            className={`product-pill ${selectedProduct === prod ? 'active' : ''}`}
            onClick={() => setSelectedProduct(prod)}
          >
            {prod}
          </button>
        ))}
      </div>

      <div className="assets-grid">
        {filteredAssets.map((asset) => (
          <div key={asset.id} className="asset-card">
            <div className="asset-card-top">
              <div className="asset-icon-box">{getAssetIcon(asset.type)}</div>
              <div className="asset-badges">
                <span className="asset-level-badge">{asset.level}</span>
                <span className="asset-type-badge">{asset.type}</span>
              </div>
            </div>

            <h3>{asset.title}</h3>
            <p className="asset-desc">{asset.description}</p>

            <div className="asset-card-bottom">
              <div className="asset-meta">
                <span className="asset-product-tag">{asset.product}</span>
                <span className="asset-owner">Owner: {asset.owner}</span>
              </div>
              <a
                href={asset.url}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-secondary asset-open-btn"
              >
                <span>Open Asset</span>
                <ExternalLink size={13} />
              </a>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
};
