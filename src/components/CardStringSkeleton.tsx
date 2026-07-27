export function CardStringSkeleton() {
  return (
    <article className="border-b-2 border-white/20 bg-default-950/80">
      <div className="flex items-start gap-4 p-4 animate-pulse">
        {/* Skeleton Avatar - Mid gray */}
        <div className="size-10 rounded-full bg-zinc-700/60 shrink-0" />

        <div className="flex-1 space-y-3">
          {/* Skeleton Header (Nama, Username, Timestamp & Options) */}
          <div className="flex items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2">
              {/* Nama */}
              <div className="h-4 w-28 bg-zinc-700/70 rounded-md" />
              {/* Username */}
              <div className="h-3.5 w-20 bg-zinc-700/40 rounded-md" />
              {/* Dot separator */}
              <div className="h-3.5 w-1.5 bg-zinc-700/30 rounded-md" />
              {/* Timestamp */}
              <div className="h-3.5 w-12 bg-zinc-700/40 rounded-md" />
            </div>
            {/* Options button */}
            <div className="size-5 rounded-full bg-zinc-700/40 shrink-0" />
          </div>

          {/* Skeleton Content */}
          <div className="space-y-2 pt-1">
            <div className="h-4 w-full bg-zinc-700/60 rounded-md" />
            <div className="h-4 w-[85%] bg-zinc-700/60 rounded-md" />
            <div className="h-4 w-[45%] bg-zinc-700/50 rounded-md" />
          </div>

          {/* Skeleton Action Buttons (Like, Comment, Share) */}
          <div className="flex items-center justify-between max-w-xs pt-2">
            <div className="h-4 w-10 bg-zinc-700/40 rounded-md" />
            <div className="h-4 w-10 bg-zinc-700/40 rounded-md" />
            <div className="h-4 w-10 bg-zinc-700/40 rounded-md" />
          </div>
        </div>
      </div>
    </article>
  );
}