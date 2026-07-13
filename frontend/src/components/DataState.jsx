import { AlertCircle, RefreshCw, SearchX } from "lucide-react";
import { createElement } from "react";

import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";

export const ListSkeleton = ({ rows = 4 }) => (
  <div className="content-list" aria-label="Loading content">
    {Array.from({ length: rows }).map((_, index) => (
      <div key={index} className="flex min-h-24 items-center gap-4 px-5 py-4">
        <Skeleton className="size-14 rounded-full" />
        <div className="flex-1 space-y-2.5">
          <Skeleton className="h-4 w-44 max-w-full" />
          <Skeleton className="h-3 w-72 max-w-[80%]" />
        </div>
        <Skeleton className="hidden h-10 w-28 sm:block" />
      </div>
    ))}
  </div>
);

export const EmptyState = ({ title, description, action, icon: Icon = SearchX, compact = false }) => (
  <div className={`relative flex flex-col items-center justify-center overflow-hidden rounded-lg bg-card px-6 text-center ${compact ? "min-h-48 py-9" : "min-h-[260px] py-12"}`}>
    <span className="mx-auto mb-5 grid size-12 place-items-center rounded-lg bg-yellow/35 text-yellow-foreground">
      {createElement(Icon, { className: "size-5", strokeWidth: 2.1, "aria-hidden": true })}
    </span>
    <h2 className="text-lg font-bold">{title}</h2>
    <p className="mt-2 max-w-md text-sm leading-6 text-muted-foreground">{description}</p>
    {action && <div className="mt-5">{action}</div>}
  </div>
);

export const ErrorState = ({ message = "This content could not be loaded.", onRetry }) => (
  <Alert variant="destructive">
    <AlertCircle aria-hidden="true" />
    <AlertTitle>Something went wrong</AlertTitle>
    <AlertDescription className="flex flex-col items-start gap-3 sm:flex-row sm:items-center sm:justify-between">
      <span>{message}</span>
      {onRetry && <Button variant="outline" size="sm" onClick={onRetry}><RefreshCw />Try again</Button>}
    </AlertDescription>
  </Alert>
);
