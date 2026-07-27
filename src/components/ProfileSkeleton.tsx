import { HeaderProfile } from "./header-desktop-other";
import { CardStringSkeleton } from "./CardStringSkeleton";

export function ProfileSkeleton() {
  return (
    <section className="min-h-screen">
      <HeaderProfile />

      {/* Banner Skeleton */}
      <div className="w-full h-36 md:h-48 bg-zinc-800/60 animate-pulse relative">
        {/* Avatar Skeleton */}
        <div className="absolute -bottom-12 left-4 md:-bottom-14">
          <div className="size-24 rounded-full bg-zinc-700/80 border-4 border-black shrink-0 animate-pulse" />
        </div>
      </div>

      {/* Edit Profile Button Skeleton */}
      <div className="flex justify-end p-3 h-14 animate-pulse">
        <div className="h-8 w-28 rounded-full bg-zinc-700/50" />
      </div>

      {/* Profile Text Info (Name, Username, Bio, Joined, Stats) */}
      <div className="px-4 mt-1 flex flex-col gap-3 animate-pulse">
        {/* Name & Username */}
        <div className="space-y-2">
          <div className="h-6 w-44 bg-zinc-700/70 rounded-md" />
          <div className="h-4 w-28 bg-zinc-700/40 rounded-md" />
        </div>

        {/* Bio */}
        <div className="space-y-2 pt-1">
          <div className="h-4 w-full md:w-3/4 bg-zinc-700/60 rounded-md" />
          <div className="h-4 w-1/2 bg-zinc-700/50 rounded-md" />
        </div>

        {/* Joined Date */}
        <div className="flex items-center gap-2 pt-1">
          <div className="size-4 bg-zinc-700/40 rounded-full" />
          <div className="h-4 w-32 bg-zinc-700/40 rounded-md" />
        </div>

        {/* Following & Followers Stats */}
        <div className="flex items-center gap-6 pt-1 pb-2">
          <div className="h-4 w-24 bg-zinc-700/50 rounded-md" />
          <div className="h-4 w-24 bg-zinc-700/50 rounded-md" />
        </div>
      </div>

      {/* Tabs Skeleton */}
      <div className="flex items-center border-b border-default-100/50 mt-2 animate-pulse">
        <div className="flex-1 text-center py-3.5 flex justify-center">
          <div className="h-4 w-16 bg-zinc-700/70 rounded-md" />
        </div>
        <div className="flex-1 text-center py-3.5 flex justify-center">
          <div className="h-4 w-16 bg-zinc-700/40 rounded-md" />
        </div>
        <div className="flex-1 text-center py-3.5 flex justify-center">
          <div className="h-4 w-20 bg-zinc-700/40 rounded-md" />
        </div>
      </div>

      {/* Feed Tweets Skeleton */}
      <div className="divide-y divide-white/10">
        {Array.from({ length: 3 }).map((_, index) => (
          <CardStringSkeleton key={index} />
        ))}
      </div>
    </section>
  );
}