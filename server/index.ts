import express, { Request, Response, NextFunction } from 'express';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import path from 'node:path';
import fs from 'node:fs';
import {
  CloudUpdateArticle,
  classifyDatabaseArticle,
  loadJsonFile,
  scanDailyDatabaseArticles,
} from './scanner.js';

const app = express();
app.disable('x-powered-by');

// 1. Strict HTTP Method Allow-List (GET and POST only)
app.use((req: Request, res: Response, next: NextFunction) => {
  const allowedMethods = ['GET', 'POST', 'HEAD'];
  if (!allowedMethods.includes(req.method)) {
    res.status(405).json({ error: 'Method Not Allowed' });
    return;
  }
  next();
});

// 2. Strict Security Headers & Content Security Policy (CSP)
app.use(
  helmet({
    contentSecurityPolicy: {
      useDefaults: true,
      directives: {
        defaultSrc: ["'self'"],
        scriptSrc: ["'self'"],
        styleSrc: ["'self'", "'unsafe-inline'", 'https://fonts.googleapis.com'],
        fontSrc: ["'self'", 'https://fonts.gstatic.com'],
        imgSrc: ["'self'", 'data:', 'https://www.gstatic.com'],
        connectSrc: ["'self'"],
        objectSrc: ["'none'"],
        frameAncestors: ["'none'"],
        baseUri: ["'self'"],
        formAction: ["'self'"],
      },
    },
    frameguard: { action: 'deny' },
    noSniff: true,
    referrerPolicy: { policy: 'strict-origin-when-cross-origin' },
  })
);

// Additional explicit Permissions-Policy header
app.use((_req: Request, res: Response, next: NextFunction) => {
  res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=(), payment=()');
  res.setHeader('X-Frame-Options', 'DENY');
  res.setHeader('X-Content-Type-Options', 'nosniff');
  next();
});

app.use(express.json({ limit: '32kb' }));

// 3. Rate Limiting for all API routes
const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 250,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'Too many requests, please try again later.' },
});

app.use('/api/', apiLimiter);

// TODO(security): In Cloud Run production, authentication and Googler-only authorization
// are enforced at the infrastructure perimeter via Cloud Run IAM (`domain:google.com` with
// `roles/run.invoker`) and Identity-Aware Proxy (IAP), managed declaratively in `terraform/iam.tf`.
// Stateless read/scan endpoints do not use browser session cookies or local password storage.

// Load initial curated datasets
const cloudUpdatesStore: CloudUpdateArticle[] = loadJsonFile<CloudUpdateArticle[]>('cloudUpdates.json');
const practiceDataStore = loadJsonFile<Record<string, unknown>>('practiceData.json');
const tpcCommunityStore = loadJsonFile<Record<string, unknown>>('tpcCommunity.json');

let lastScanTimestamp = '2026-11-02T18:00:00Z';

const ALLOWED_PRODUCTS: readonly string[] = [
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
] as const;

const ALLOWED_CONTENT_TYPES: readonly string[] = [
  'All',
  'Blog Post',
  'Release Note',
  'Customer Story',
  'Architecture / AI',
] as const;

// Healthcheck endpoint for Cloud Run
app.get('/healthz', (_req: Request, res: Response) => {
  res.status(200).json({
    status: 'ok',
    service: 'dbce-tpc-platform',
    region: process.env.CLOUD_RUN_REGION || 'us-west1',
    lastScanTimestamp,
  });
});

// GET /api/updates - Filtered & searched database updates from Cloud Updates 📢 + Daily Scanner
app.get('/api/updates', (req: Request, res: Response) => {
  const rawProduct = typeof req.query.product === 'string' ? req.query.product.trim() : 'All';
  const rawType = typeof req.query.contentType === 'string' ? req.query.contentType.trim() : 'All';
  const rawSearch = typeof req.query.q === 'string' ? req.query.q.trim().slice(0, 120) : '';

  const productFilter = ALLOWED_PRODUCTS.includes(rawProduct) ? rawProduct : 'All';
  const typeFilter = ALLOWED_CONTENT_TYPES.includes(rawType) ? rawType : 'All';

  const filtered = cloudUpdatesStore.filter((article) => {
    const matchesProduct =
      productFilter === 'All' || article.products.some((p) => p === productFilter);
    const matchesType = typeFilter === 'All' || article.contentType === typeFilter;
    const matchesSearch =
      rawSearch.length === 0 ||
      article.title.toLowerCase().includes(rawSearch.toLowerCase()) ||
      article.summary.toLowerCase().includes(rawSearch.toLowerCase()) ||
      article.products.some((p) => p.toLowerCase().includes(rawSearch.toLowerCase()));

    return matchesProduct && matchesType && matchesSearch;
  });

  res.setHeader('Cache-Control', 'no-store');
  res.status(200).json({
    totalCount: cloudUpdatesStore.length,
    filteredCount: filtered.length,
    lastScanTimestamp,
    products: ALLOWED_PRODUCTS,
    articles: filtered,
  });
});

// GET /api/practice - Returns go/northam-databases & TPC practice data
app.get('/api/practice', (_req: Request, res: Response) => {
  res.setHeader('Cache-Control', 'no-store');
  res.status(200).json({
    practice: practiceDataStore,
    community: tpcCommunityStore,
    lastScanTimestamp,
  });
});

// POST /api/scan-daily - Scans today's Google Cloud articles, classifies database relevance, and posts to feed
app.post('/api/scan-daily', async (_req: Request, res: Response) => {
  try {
    const result = await scanDailyDatabaseArticles(cloudUpdatesStore);
    lastScanTimestamp = result.scannedAt;
    res.setHeader('Cache-Control', 'no-store');
    res.status(200).json(result);
  } catch {
    res.status(500).json({ error: 'Unable to complete daily article scan.' });
  }
});

// POST /api/classify-article - Interactive classifier to test/submit an article candidate
app.post('/api/classify-article', (req: Request, res: Response) => {
  const title = typeof req.body?.title === 'string' ? req.body.title.trim().slice(0, 200) : '';
  const url = typeof req.body?.url === 'string' ? req.body.url.trim().slice(0, 300) : '';
  const summary = typeof req.body?.summary === 'string' ? req.body.summary.trim().slice(0, 500) : '';
  const publish = Boolean(req.body?.publish);

  if (!title || !url.startsWith('https://cloud.google.com/')) {
    res.status(400).json({
      error: 'Please provide a valid title and an official https://cloud.google.com/ URL.',
    });
    return;
  }

  const classification = classifyDatabaseArticle(title, url, summary);

  let publishedArticle: CloudUpdateArticle | null = null;
  if (publish && classification.isDatabaseRelated) {
    const exists = cloudUpdatesStore.some(
      (a) => a.url.replace(/\/$/, '').toLowerCase() === url.replace(/\/$/, '').toLowerCase()
    );
    if (!exists) {
      publishedArticle = {
        id: `manual-${Date.now()}`,
        title,
        url,
        publishedAt: new Date().toISOString(),
        products: classification.products,
        contentType: classification.contentType,
        source: 'Practice Contributor Submission',
        summary:
          summary ||
          `Verified database update classified under ${classification.products.join(', ')}.`,
      };
      cloudUpdatesStore.unshift(publishedArticle);
    }
  }

  res.status(200).json({
    classification,
    publishedArticle,
  });
});

// Serve compiled React SPA in production
const staticCandidates = [
  path.resolve(process.cwd(), 'dist', 'public'),
  path.resolve(process.cwd(), 'public'),
];

const staticDir = staticCandidates.find((dir) => fs.existsSync(dir));
if (staticDir) {
  app.use(express.static(staticDir));
  app.get('*', (_req: Request, res: Response) => {
    res.sendFile(path.join(staticDir, 'index.html'));
  });
}

const PORT = Number(process.env.PORT) || 8080;
// Bind to 127.0.0.1 during local testing to satisfy mandatory-secure-web-skills;
// In Cloud Run (where K_SERVICE is set by the runtime), bind to the container interface.
const HOST = process.env.HOST || (process.env.K_SERVICE ? '0.0.0.0' : '127.0.0.1');

app.listen(PORT, HOST, () => {
  console.log(`Database TPC Enablement Server listening on http://${HOST}:${PORT}`);
});
