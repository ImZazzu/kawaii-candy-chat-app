import { notFound } from "next/navigation";
import { buildPageMetadata } from "@/lib/seo";
import {
  CHARACTER_CREATION_GUIDE_ID,
  getAdjacentGuidePages,
  getCharacterCreationPage,
  getGuideCollection,
} from "@kawaii/core/marketing/guides";
import { guideCharacterCreationPath } from "@kawaii/core/navigation/paths";
import { DocsShell } from "@/components/guides/docs-shell";
import { MarketingFooter } from "@/components/marketing/marketing-footer";

export function generateMetadata() {
  const page = getCharacterCreationPage("");
  if (!page) return {};
  return buildPageMetadata({
    title: `${page.title} — Character creation guide`,
    description: page.description,
    path: guideCharacterCreationPath(),
  });
}

export default function CharacterCreationGuideIndexPage() {
  const collection = getGuideCollection(CHARACTER_CREATION_GUIDE_ID);
  const page = getCharacterCreationPage("");
  if (!collection || !page) notFound();

  const { prev, next } = getAdjacentGuidePages(collection, "");

  return (
    <>
      <DocsShell collection={collection} page={page} prev={prev} next={next} />
      <MarketingFooter />
    </>
  );
}
