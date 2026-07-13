import { cn } from "@/lib/utils";

const WorkspaceShell = ({ contextPane, contextWidth = "w-[320px]", contextClassName, mainClassName, children }) => (
  <div className="flex h-full min-h-0 w-full overflow-hidden">
    {contextPane && (
      <aside className={cn("hidden h-full shrink-0 flex-col overflow-hidden border-r bg-card lg:flex", contextWidth, contextClassName)}>
        {contextPane}
      </aside>
    )}
    <section className={cn("min-w-0 flex-1 overflow-y-auto", mainClassName)}>{children}</section>
  </div>
);

export default WorkspaceShell;
