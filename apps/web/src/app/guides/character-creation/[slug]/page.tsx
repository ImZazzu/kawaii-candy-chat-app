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
import { VariablesReference } from "@/components/guides/variables-reference";
import { MarketingFooter } from "@/components/marketing/marketing-footer";

interface GuideSlugPageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: GuideSlugPageProps) {
  const { slug } = await params;
  const page = getCharacterCreationPage(slug);
  if (!page) return {};
  return buildPageMetadata({
    title: `${page.title} — Character creation guide`,
    description: page.description,
    path: guideCharacterCreationPath(slug),
  });
}

export default async function CharacterCreationGuideSlugPage({ params }: GuideSlugPageProps) {
  const { slug } = await params;
  const collection = getGuideCollection(CHARACTER_CREATION_GUIDE_ID);
  const page = getCharacterCreationPage(slug);
  if (!collection || !page) notFound();

  const { prev, next } = getAdjacentGuidePages(collection, slug);

  return (
    <>
      <DocsShell
        collection={collection}
        page={page}
        prev={prev}
        next={next}
        children={slug === "variables" ? <VariablesReference /> : undefined}
      />
      <MarketingFooter />
    </>
  );
}
