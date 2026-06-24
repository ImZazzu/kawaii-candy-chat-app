import { GradientText } from "@/components/gradient-text";

interface AdminPageHeaderProps {
  title: string;
  titleAccent?: string;
  description?: string;
  actions?: React.ReactNode;
}

export function AdminPageHeader({
  title,
  titleAccent,
  description,
  actions,
}: AdminPageHeaderProps) {
  return (
    <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">
          {title}{" "}
          {titleAccent ? <GradientText as="span">{titleAccent}</GradientText> : null}
        </h1>
        {description ? (
          <p className="mt-2 max-w-2xl text-muted-foreground">{description}</p>
        ) : null}
      </div>
      {actions ? <div className="flex shrink-0 flex-wrap gap-2">{actions}</div> : null}
    </div>
  );
}
