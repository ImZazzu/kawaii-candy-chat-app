import Link from "next/link";
import type { ComparePage } from "@kawaii/core/marketing/compare";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";

interface CompareBreadcrumbProps {
  page?: ComparePage;
}

export function CompareBreadcrumb({ page }: CompareBreadcrumbProps) {
  return (
    <Breadcrumb className="container mx-auto max-w-6xl px-4 pt-6">
      <BreadcrumbList>
        <BreadcrumbItem>
          <BreadcrumbLink render={<Link href="/compare" />}>Compare</BreadcrumbLink>
        </BreadcrumbItem>
        {page ? (
          <>
            <BreadcrumbSeparator />
            <BreadcrumbItem>
              <BreadcrumbPage>vs {page.competitorName}</BreadcrumbPage>
            </BreadcrumbItem>
          </>
        ) : null}
      </BreadcrumbList>
    </Breadcrumb>
  );
}
