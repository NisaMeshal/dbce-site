import React, { useEffect, useMemo, useState } from 'react';
import { Navbar, ActiveTab } from './components/Navbar';
import { HeroBanner } from './components/HeroBanner';
import { UpdatesFeed } from './components/UpdatesFeed';
import { MigrationHub } from './components/MigrationHub';
import { AssetsVault } from './components/AssetsVault';
import { PmAndHotlines } from './components/PmAndHotlines';
import { CommunityAndCepf } from './components/CommunityAndCepf';
import { ArticleClassifierModal } from './components/ArticleClassifierModal';
import {
  CloudUpdateArticle,
  ContentType,
  DatabaseProduct,
  PracticeData,
  ScanResult,
  TpcCommunityData,
} from './types';

import initialUpdates from '../server/data/cloudUpdates.json';
import initialPractice from '../server/data/practiceData.json';
import initialCommunity from '../server/data/tpcCommunity.json';

export const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState<ActiveTab>('overview');
  const [theme, setTheme] = useState<'light' | 'dark'>('light');

  const [articles, setArticles] = useState<CloudUpdateArticle[]>(
    initialUpdates as CloudUpdateArticle[]
  );
  const [practiceData] = useState<PracticeData>(initialPractice as PracticeData);
  const [communityData] = useState<TpcCommunityData>(initialCommunity as TpcCommunityData);

  const [selectedProduct, setSelectedProduct] = useState<DatabaseProduct>('All');
  const [selectedContentType, setSelectedContentType] = useState<ContentType>('All');
  const [searchQuery, setSearchQuery] = useState<string>('');

  const [isScanning, setIsScanning] = useState<boolean>(false);
  const [lastScanTimestamp, setLastScanTimestamp] = useState<string>(new Date().toISOString());
  const [lastScanResult, setLastScanResult] = useState<ScanResult | null>(null);
  const [isClassifierModalOpen, setIsClassifierModalOpen] = useState<boolean>(false);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
  }, [theme]);

  // Fetch live updates from backend BFF on mount
  useEffect(() => {
    const fetchUpdates = async () => {
      try {
        const res = await fetch('/api/updates');
        if (res.ok) {
          const data = await res.json();
          if (Array.isArray(data.articles)) {
            setArticles(data.articles);
          }
          if (data.lastScanTimestamp) {
            setLastScanTimestamp(data.lastScanTimestamp);
          }
        }
      } catch {
        // Fallback to bundled initial dataset if running static preview
      }
    };
    fetchUpdates();
  }, []);

  const handleTriggerDailyScan = async () => {
    setIsScanning(true);
    try {
      const res = await fetch('/api/scan-daily', { method: 'POST' });
      if (res.ok) {
        const scanData: ScanResult = await res.json();
        setLastScanResult(scanData);
        setLastScanTimestamp(scanData.scannedAt);
        if (scanData.newlyAddedCount > 0) {
          setArticles((prev) => [...scanData.newlyAdded, ...prev]);
        }
      } else {
        // Offline / static fallback simulation
        const fallbackResult: ScanResult = {
          scannedAt: new Date().toISOString(),
          totalArticlesScanned: articles.length,
          databaseArticlesFound: articles.length,
          newlyAddedCount: 0,
          newlyAdded: [],
        };
        setLastScanResult(fallbackResult);
        setLastScanTimestamp(fallbackResult.scannedAt);
      }
    } catch {
      const fallbackResult: ScanResult = {
        scannedAt: new Date().toISOString(),
        totalArticlesScanned: articles.length,
        databaseArticlesFound: articles.length,
        newlyAddedCount: 0,
        newlyAdded: [],
      };
      setLastScanResult(fallbackResult);
      setLastScanTimestamp(fallbackResult.scannedAt);
    } finally {
      setIsScanning(false);
    }
  };

  const filteredArticles = useMemo(() => {
    return articles.filter((article) => {
      const matchesProduct =
        selectedProduct === 'All' || article.products.includes(selectedProduct);
      const matchesType =
        selectedContentType === 'All' || article.contentType === selectedContentType;
      const q = searchQuery.trim().toLowerCase();
      const matchesSearch =
        q === '' ||
        article.title.toLowerCase().includes(q) ||
        article.summary.toLowerCase().includes(q) ||
        article.products.some((p) => p.toLowerCase().includes(q));
      return matchesProduct && matchesType && matchesSearch;
    });
  }, [articles, selectedProduct, selectedContentType, searchQuery]);

  const handleSelectPillarFromHero = (product: DatabaseProduct) => {
    setSelectedProduct(product);
    if (activeTab !== 'overview' && activeTab !== 'updates') {
      setActiveTab('updates');
    }
  };

  return (
    <div className="app-shell">
      <Navbar
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        onTriggerDailyScan={handleTriggerDailyScan}
        onOpenSubmitModal={() => setIsClassifierModalOpen(true)}
        isScanning={isScanning}
        lastScanTimestamp={lastScanTimestamp}
        theme={theme}
        onToggleTheme={() => setTheme((prev) => (prev === 'light' ? 'dark' : 'light'))}
      />

      <main className="main-container">
        {activeTab === 'overview' && (
          <>
            <HeroBanner
              charter={practiceData.charter}
              totalArticles={articles.length}
              selectedProduct={selectedProduct}
              onSelectProduct={handleSelectPillarFromHero}
              onNavigateTab={setActiveTab}
            />
            <UpdatesFeed
              articles={filteredArticles}
              selectedProduct={selectedProduct}
              onSelectProduct={setSelectedProduct}
              selectedContentType={selectedContentType}
              onSelectContentType={setSelectedContentType}
              searchQuery={searchQuery}
              onSearchChange={setSearchQuery}
              lastScanResult={lastScanResult}
            />
            <MigrationHub
              tools={practiceData.migrationTools}
              partners={practiceData.partners}
            />
            <AssetsVault assets={practiceData.goldenAssets} />
            <PmAndHotlines
              pmDirectory={practiceData.pmDirectory}
              hotlines={practiceData.hotlines}
            />
            <CommunityAndCepf
              community={communityData}
              cepf={practiceData.cepfFramework}
            />
          </>
        )}

        {activeTab === 'updates' && (
          <UpdatesFeed
            articles={filteredArticles}
            selectedProduct={selectedProduct}
            onSelectProduct={setSelectedProduct}
            selectedContentType={selectedContentType}
            onSelectContentType={setSelectedContentType}
            searchQuery={searchQuery}
            onSearchChange={setSearchQuery}
            lastScanResult={lastScanResult}
          />
        )}

        {activeTab === 'migration' && (
          <MigrationHub
            tools={practiceData.migrationTools}
            partners={practiceData.partners}
          />
        )}

        {activeTab === 'assets' && <AssetsVault assets={practiceData.goldenAssets} />}

        {activeTab === 'pm-hotlines' && (
          <PmAndHotlines
            pmDirectory={practiceData.pmDirectory}
            hotlines={practiceData.hotlines}
          />
        )}

        {activeTab === 'community' && (
          <CommunityAndCepf
            community={communityData}
            cepf={practiceData.cepfFramework}
          />
        )}
      </main>

      <footer className="site-footer">
        <div className="footer-inner">
          <div>
            <strong>Google Cloud Database TPC & NorthAm Cloud Databases</strong> •{' '}
            <span>For Technical Sellers. By Technical Sellers.</span>
          </div>
          <div className="footer-meta">
            <span>GCP Project: demogcct-dataspecialist-279411 (us-west1)</span>
            <span>•</span>
            <span>Access: Googlers Only (domain:google.com)</span>
          </div>
        </div>
      </footer>

      <ArticleClassifierModal
        isOpen={isClassifierModalOpen}
        onClose={() => setIsClassifierModalOpen(false)}
        onArticlePublished={(newArticle) => {
          setArticles((prev) => [newArticle, ...prev]);
        }}
      />
    </div>
  );
};
