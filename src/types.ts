export type DatabaseProduct =
  | 'All'
  | 'AlloyDB'
  | 'Cloud SQL'
  | 'Spanner'
  | 'Bigtable'
  | 'Firestore'
  | 'Memorystore'
  | 'DMS & Datastream'
  | 'Oracle@Google Cloud'
  | 'AI & Agentic Databases';

export type ContentType =
  | 'All'
  | 'Blog Post'
  | 'Release Note'
  | 'Customer Story'
  | 'Architecture / AI';

export interface CloudUpdateArticle {
  id: string;
  title: string;
  url: string;
  publishedAt: string;
  products: string[];
  contentType: Exclude<ContentType, 'All'>;
  source: string;
  summary: string;
}

export interface QuickLink {
  label: string;
  url: string;
  badge: string;
}

export interface CrossFunctionalTeam {
  name: string;
  role: string;
  description: string;
  actionLabel: string;
}

export interface CharterData {
  title: string;
  tagline: string;
  mission: string;
  quickLinks: QuickLink[];
  crossFunctionalTeams: CrossFunctionalTeam[];
}

export interface MigrationTool {
  id: string;
  name: string;
  category: string;
  supportedSources: string[];
  supportedTargets: string[];
  whenToUse: string;
  highlights: string[];
  link: string;
}

export interface GoldenAsset {
  id: string;
  title: string;
  product: string;
  type: string;
  level: string;
  description: string;
  url: string;
  owner: string;
}

export interface PmContact {
  product: string;
  name: string;
  role: string;
}

export interface HotlineItem {
  product: string;
  group: string;
  chatLabel: string;
  url: string;
}

export interface CepfLevel {
  level: string;
  title: string;
  requirements: string[];
}

export interface CepfFramework {
  pcdbe: {
    name: string;
    duration: string;
    delivery: string;
    links: Array<{ label: string; url: string }>;
  };
  levels: CepfLevel[];
}

export interface PartnerItem {
  name: string;
  workshops: string[];
  specialties: string;
}

export interface PracticeData {
  charter: CharterData;
  migrationTools: MigrationTool[];
  goldenAssets: GoldenAsset[];
  pmDirectory: PmContact[];
  hotlines: HotlineItem[];
  cepfFramework: CepfFramework;
  partners: PartnerItem[];
}

export interface TpcSpecialization {
  name: string;
  products: string[];
  focus: string;
}

export interface TpcLeader {
  name: string;
  ldap: string;
  role: string;
  region: string;
}

export interface ExpertContributor {
  name: string;
  ldap: string;
  award: string;
  impact: string;
}

export interface TpcCommunityData {
  specializations: TpcSpecialization[];
  leadership: TpcLeader[];
  expertContributors: ExpertContributor[];
}

export interface ScanResult {
  scannedAt: string;
  totalArticlesScanned: number;
  databaseArticlesFound: number;
  newlyAddedCount: number;
  newlyAdded: CloudUpdateArticle[];
}
