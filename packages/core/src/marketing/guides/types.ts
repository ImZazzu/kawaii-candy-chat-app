export interface GuideSection {
  id: string;
  title: string;
  paragraphs?: string[];
  bullets?: string[];
}

export interface GuidePage {
  slug: string;
  title: string;
  description: string;
  sections: GuideSection[];
}

export interface GuideCollection {
  id: string;
  title: string;
  description: string;
  basePath: string;
  lastUpdated: string;
  pages: GuidePage[];
}
