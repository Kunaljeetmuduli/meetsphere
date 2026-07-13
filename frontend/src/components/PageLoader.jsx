import BrandMark from "@/components/BrandMark";

const PageLoader = () => {
  return (
    <div className="flex min-h-dvh flex-col items-center justify-center bg-background" role="status" aria-label="Loading MeetSphere">
      <span className="animate-pulse"><BrandMark className="size-14" /></span>
      <p className="mt-4 font-display text-sm font-bold">Opening MeetSphere</p>
    </div>
  );
};
export default PageLoader;
