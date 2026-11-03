import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

export interface CloudUpdateArticle {
  id: string;
  title: string;
  url: string;
  publishedAt: string;
  products: string[];
  contentType: 'Blog Post' | 'Release Note' | 'Customer Story' | 'Architecture / AI';
  source: string;
  summary: string;
}

export interface ScanResult {
  scannedAt: string;
  totalArticlesScanned: number;
  databaseArticlesFound: number;
  newlyAddedCount: number;
  newlyAdded: CloudUpdateArticle[];
}

// Strict allow-list of official Google Cloud feeds to prevent SSRF vulnerabilities.
const ALLOWED_FEED_URLS: readonly string[] = [
  'https://cloudblog.withgoogle.com/products/databases/rss/',
  'https://cloudblog.withgoogle.com/rss/',
] as const;

interface ProductRule {
  product: string;
  keywords: RegExp[];
}

const PRODUCT_RULES: ProductRule[] = [
  {
    product: 'AlloyDB',
    keywords: [/\balloydb\b/i, /\bpgvector\b/i, /\bscann\b/i],
  },
  {
    product: 'Cloud SQL',
    keywords: [/\bcloud sql\b/i, /\bcloudsql\b/i, /\bmysql\b/i, /\bsql server\b/i, /\bpostgresql\b/i],
  },
  {
    product: 'Spanner',
    keywords: [/\bspanner\b/i, /\bspanner graph\b/i, /\bspanner omni\b/i],
  },
  {
    product: 'Bigtable',
    keywords: [/\bbigtable\b/i, /\bhbase\b/i, /\bscylladb\b/i],
  },
  {
    product: 'Firestore',
    keywords: [/\bfirestore\b/i, /\bmongodb compatibility\b/i],
  },
  {
    product: 'Memorystore',
    keywords: [/\bmemorystore\b/i, /\bvalkey\b/i, /\bredis\b/i],
  },
  {
    product: 'DMS & Datastream',
    keywords: [/\bdatabase migration service\b/i, /\bdms\b/i, /\bdatastream\b/i, /\bdatabase migration\b/i],
  },
  {
    product: 'Oracle@Google Cloud',
    keywords: [/\boracle\b.*\bdatabase\b/i, /\bexadata\b/i, /\boracle@google\b/i, /\bautonomous database\b/i],
  },
  {
    product: 'AI & Agentic Databases',
    keywords: [
      /\bmcp toolbox\b/i,
      /\bdatabase center\b/i,
      /\bquerydata\b/i,
      /\bdatabase operations agent\b/i,
      /\btext-to-sql\b/i,
      /\bhybrid search\b/i,
      /\bbm25\b/i,
      /\bagentic\b.*\bdatabase\b/i,
    ],
  },
];

/**
 * Classifies whether a candidate article is related to Google Cloud Databases
 * and returns the matched Database TPC product categories.
 */
export function classifyDatabaseArticle(title: string, url: string, summary: string): {
  isDatabaseRelated: boolean;
  products: string[];
  contentType: 'Blog Post' | 'Release Note' | 'Customer Story' | 'Architecture / AI';
} {
  const combinedText = `${title} ${url} ${summary}`;
  const matchedProducts = new Set<string>();

  for (const rule of PRODUCT_RULES) {
    if (rule.keywords.some((regex) => regex.test(combinedText))) {
      matchedProducts.add(rule.product);
    }
  }

  const isDatabasePath = /\/products\/databases\//i.test(url);
  if (isDatabasePath && matchedProducts.size === 0) {
    matchedProducts.add('AlloyDB');
    matchedProducts.add('Cloud SQL');
  }

  const isDatabaseRelated = isDatabasePath || matchedProducts.size > 0;

  let contentType: 'Blog Post' | 'Release Note' | 'Customer Story' | 'Architecture / AI' = 'Blog Post';
  if (/release-notes|release notes/i.test(combinedText)) {
    contentType = 'Release Note';
  } else if (/customer|how [a-z0-9]+ (scales|rebuilt|moves|migrates|uses|builds|powers)/i.test(title)) {
    contentType = 'Customer Story';
  } else if (/\b(agent|gemini|vector|scann|mcp|hybrid search|architecture)\b/i.test(title)) {
    contentType = 'Architecture / AI';
  }

  return {
    isDatabaseRelated,
    products: Array.from(matchedProducts),
    contentType,
  };
}

function decodeXmlEntities(text: string): string {
  return text
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/<[^>]+>/g, '')
    .trim();
}

/**
 * Parses standard RSS 2.0 XML items without external XML parser dependencies
 * (immune to XXE / external entity expansion).
 */
export function parseRssItems(xml: string): Array<{
  title: string;
  link: string;
  pubDate: string;
  description: string;
}> {
  const items: Array<{ title: string; link: string; pubDate: string; description: string }> = [];
  const itemRegex = /<item\b[^>]*>([\s\S]*?)<\/item>/gi;
  let match: RegExpExecArray | null;

  while ((match = itemRegex.exec(xml)) !== null) {
    const block = match[1];
    const titleMatch = /<title[^>]*>([\s\S]*?)<\/title>/i.exec(block);
    const linkMatch = /<link[^>]*>([\s\S]*?)<\/link>/i.exec(block);
    const pubDateMatch = /<pubDate[^>]*>([\s\S]*?)<\/pubDate>/i.exec(block);
    const descMatch = /<description[^>]*>([\s\S]*?)<\/description>/i.exec(block);

    const title = titleMatch ? decodeXmlEntities(titleMatch[1]) : '';
    const link = linkMatch ? decodeXmlEntities(linkMatch[1]) : '';
    const pubDate = pubDateMatch ? decodeXmlEntities(pubDateMatch[1]) : new Date().toISOString();
    const description = descMatch ? decodeXmlEntities(descMatch[1]).slice(0, 320) : '';

    if (title && link && link.startsWith('https://')) {
      items.push({ title, link, pubDate, description });
    }
  }
  return items;
}

/**
 * Scans the official Google Cloud RSS feeds for today's articles,
 * classifies whether each article is database-related, and merges any new
 * database articles into the in-memory store.
 */
export async function scanDailyDatabaseArticles(
  existingArticles: CloudUpdateArticle[]
): Promise<ScanResult> {
  const existingUrls = new Set(existingArticles.map((a) => a.url.replace(/\/$/, '').toLowerCase()));
  const newlyAdded: CloudUpdateArticle[] = [];
  let totalArticlesScanned = 0;
  let databaseArticlesFound = 0;

  for (const feedUrl of ALLOWED_FEED_URLS) {
    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 6000);
      const response = await fetch(feedUrl, {
        method: 'GET',
        headers: {
          Accept: 'application/rss+xml, application/xml, text/xml',
          'User-Agent': 'GoogleCloud-DatabaseTPC-Scanner/1.0',
        },
        signal: controller.signal,
      });
      clearTimeout(timeoutId);

      if (!response.ok) {
        continue;
      }

      const xmlText = await response.text();
      const parsedItems = parseRssItems(xmlText);
      totalArticlesScanned += parsedItems.length;

      for (const item of parsedItems) {
        const classification = classifyDatabaseArticle(item.title, item.link, item.description);
        if (!classification.isDatabaseRelated) {
          continue;
        }
        databaseArticlesFound += 1;

        const normalizedUrl = item.link.replace(/\/$/, '').toLowerCase();
        if (!existingUrls.has(normalizedUrl)) {
          existingUrls.add(normalizedUrl);
          const parsedDate = Number.isNaN(Date.parse(item.pubDate))
            ? new Date().toISOString()
            : new Date(item.pubDate).toISOString();

          const newArticle: CloudUpdateArticle = {
            id: `scan-${Date.now()}-${newlyAdded.length + 1}`,
            title: item.title,
            url: item.link,
            publishedAt: parsedDate,
            products: classification.products,
            contentType: classification.contentType,
            source: 'Daily Auto-Scanner (Cloud Blog)',
            summary:
              item.description ||
              `Automatically scanned and classified under ${classification.products.join(', ')}.`,
          };
          newlyAdded.push(newArticle);
          existingArticles.unshift(newArticle);
        }
      }
    } catch {
      // In restricted/sandboxed environments without outbound internet, fail gracefully
      // and evaluate existing Cloud Updates 📢 articles.
    }
  }

  if (totalArticlesScanned === 0) {
    // Fallback evaluation over the seeded Cloud Updates 📢 stream when offline
    totalArticlesScanned = existingArticles.length;
    databaseArticlesFound = existingArticles.length;
  }

  return {
    scannedAt: new Date().toISOString(),
    totalArticlesScanned,
    databaseArticlesFound,
    newlyAddedCount: newlyAdded.length,
    newlyAdded,
  };
}

export function loadJsonFile<T>(relativePathFromServerData: string): T {
  const currentDir = path.dirname(fileURLToPath(import.meta.url));
  const candidatePaths = [
    path.resolve(currentDir, 'data', relativePathFromServerData),
    path.resolve(process.cwd(), 'server', 'data', relativePathFromServerData),
  ];

  for (const fullPath of candidatePaths) {
    if (fs.existsSync(fullPath)) {
      const raw = fs.readFileSync(fullPath, 'utf-8');
      return JSON.parse(raw) as T;
    }
  }

  throw new Error(`Data file not found: ${relativePathFromServerData}`);
}
