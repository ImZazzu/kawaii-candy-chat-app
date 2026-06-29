import {
  CHARACTER_CREATION_BASE_PATH,
  CHARACTER_CREATION_GUIDE_ID,
  CHARACTER_CREATION_LAST_UPDATED,
  CHARACTER_CREATION_PAGES,
  getCharacterCreationPage,
  getCharacterCreationPagePath,
} from "./character-creation-pages";
import type { GuideCollection, GuidePage } from "./types";

export * from "./types";
export * from "./character-creation-pages";

export const GUIDE_COLLECTIONS: GuideCollection[] = [
  {
    id: CHARACTER_CREATION_GUIDE_ID,
    title: "Character creation",
    description: "Build, tune, and publish AI characters on Kawaii Candy.",
    basePath: CHARACTER_CREATION_BASE_PATH,
    lastUpdated: CHARACTER_CREATION_LAST_UPDATED,
    pages: CHARACTER_CREATION_PAGES,
  },
];

export function listGuideSitemapPaths(): string[] {
  const paths: string[] = ["/guides"];
  for (const collection of GUIDE_COLLECTIONS) {
    for (const page of collection.pages) {
      paths.push(
        page.slug ? `${collection.basePath}/${page.slug}` : collection.basePath
      );
    }
  }
  return paths;
}

export function getGuideCollection(id: string): GuideCollection | undefined {
  return GUIDE_COLLECTIONS.find((collection) => collection.id === id);
}

export function getAdjacentGuidePages(
  collection: GuideCollection,
  currentSlug: string
): { prev: GuidePage | null; next: GuidePage | null } {
  const index = collection.pages.findIndex((page) => page.slug === currentSlug);
  if (index < 0) return { prev: null, next: null };
  return {
    prev: index > 0 ? collection.pages[index - 1]! : null,
    next: index < collection.pages.length - 1 ? collection.pages[index + 1]! : null,
  };
}

export {
  getCharacterCreationPage,
  getCharacterCreationPagePath,
  CHARACTER_CREATION_BASE_PATH,
};
