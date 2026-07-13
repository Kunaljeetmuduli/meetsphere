const PageHeader = ({ title, description, action, eyebrow }) => (
  <header className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
    <div className="min-w-0">
      {eyebrow && <p className="mb-2 text-xs font-bold uppercase text-primary">{eyebrow}</p>}
      <h1 className="text-[28px] font-bold leading-[1.08] sm:text-[36px]">{title}</h1>
      {description && <p className="mt-2 max-w-[68ch] text-sm leading-6 text-muted-foreground sm:text-[15px]">{description}</p>}
    </div>
    {action && <div className="shrink-0">{action}</div>}
  </header>
);

export default PageHeader;
