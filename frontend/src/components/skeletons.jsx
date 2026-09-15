export const SkeletonPulse = ({ className = "" }) => (
  <div className={`animate-pulse rounded-md bg-gray-200/80 ${className}`} />
);

const SkeletonFrame = ({ children }) => (
  <div className="flex min-h-screen w-full justify-center bg-slate-100 lg:bg-gradient-to-br lg:from-slate-100 lg:via-white lg:to-violet-50">
    <div className="relative min-h-screen w-full max-w-[375px] overflow-hidden bg-white shadow-xl lg:max-w-6xl lg:overflow-visible lg:border-x lg:border-violet-100/60 lg:shadow-sm">
      {children}
    </div>
  </div>
);

export const StudentFeedSkeleton = () => (
  <SkeletonFrame>
    <main className="px-5 pb-24 pt-5 lg:px-8 lg:pt-8">
      <div className="flex items-start justify-between">
        <div>
          <SkeletonPulse className="h-6 w-28" />
          <SkeletonPulse className="mt-2 h-3 w-36" />
        </div>
        <div className="flex flex-col items-center">
          <SkeletonPulse className="h-9 w-9 rounded-full" />
          <SkeletonPulse className="mt-1 h-2.5 w-10" />
        </div>
      </div>

      <SkeletonPulse className="mt-5 h-11 w-full rounded-full lg:max-w-xl" />

      <div className="mt-4 flex gap-2">
        {[1, 2, 3, 4].map((item) => (
          <SkeletonPulse key={item} className="h-7 w-16 shrink-0 rounded-full" />
        ))}
      </div>

      <section className="mt-6">
        <div className="mb-3 flex items-center justify-between">
          <SkeletonPulse className="h-4 w-28" />
          <SkeletonPulse className="h-3 w-12" />
        </div>
        <div className="flex gap-3 overflow-hidden lg:grid lg:grid-cols-4 xl:grid-cols-6">
          {[1, 2, 3].map((item) => (
            <div key={item} className="w-[118px] shrink-0 lg:w-auto">
              <SkeletonPulse className="h-[78px] w-full rounded-xl lg:h-28" />
              <SkeletonPulse className="mt-1.5 h-3 w-16" />
              <SkeletonPulse className="mt-1 h-2.5 w-12" />
            </div>
          ))}
        </div>
      </section>

      <section className="mt-6">
        <div className="mb-3 flex items-center justify-between">
          <SkeletonPulse className="h-4 w-32" />
          <SkeletonPulse className="h-3 w-10" />
        </div>
        <div className="flex flex-col gap-3 lg:grid lg:grid-cols-2 lg:gap-4 xl:grid-cols-3">
          {[1, 2, 3].map((item) => (
            <div
              key={item}
              className="flex gap-3 rounded-2xl border border-gray-100 bg-white p-2.5"
            >
              <SkeletonPulse className="h-[92px] w-[92px] shrink-0 rounded-xl" />
              <div className="min-w-0 flex-1 space-y-2 py-1">
                <SkeletonPulse className="h-3.5 w-28" />
                <SkeletonPulse className="h-3 w-24" />
                <div className="flex gap-1.5">
                  <SkeletonPulse className="h-5 w-16 rounded-full" />
                  <SkeletonPulse className="h-5 w-12 rounded-full" />
                </div>
                <SkeletonPulse className="h-3.5 w-20" />
                <SkeletonPulse className="h-3 w-24" />
              </div>
            </div>
          ))}
        </div>
      </section>
    </main>
  </SkeletonFrame>
);

export const OwnerDashboardSkeleton = () => (
  <SkeletonFrame>
    <header className="border-b border-gray-100 bg-white px-4 py-3 lg:px-8">
      <div className="flex items-center justify-between">
        <SkeletonPulse className="h-4 w-4" />
        <SkeletonPulse className="h-4 w-20" />
        <SkeletonPulse className="h-7 w-7 rounded-full" />
      </div>
    </header>
    <main className="px-4 pb-20 pt-4 lg:px-8">
      <SkeletonPulse className="h-3 w-24" />
      <SkeletonPulse className="mt-2 h-4 w-32" />
      <SkeletonPulse className="mt-4 h-24 w-full rounded-xl" />
      <div className="mt-5 grid grid-cols-3 gap-2">
        {[1, 2, 3].map((item) => (
          <SkeletonPulse key={item} className="h-16 rounded-lg" />
        ))}
      </div>
      <div className="mt-5 flex flex-col gap-2 lg:grid lg:grid-cols-2 xl:grid-cols-3">
        {[1, 2, 3].map((item) => (
          <div
            key={item}
            className="flex items-center gap-3 rounded-xl border border-gray-100 p-2"
          >
            <SkeletonPulse className="h-14 w-16 shrink-0 rounded-lg" />
            <div className="flex-1 space-y-2">
              <SkeletonPulse className="h-3 w-24" />
              <SkeletonPulse className="h-2.5 w-32" />
              <SkeletonPulse className="h-2.5 w-20" />
            </div>
          </div>
        ))}
      </div>
    </main>
  </SkeletonFrame>
);

export const AdminDashboardSkeleton = () => (
  <SkeletonFrame>
    <header className="border-b border-gray-100 bg-white px-4 py-3 lg:px-8">
      <div className="flex items-center justify-between">
        <SkeletonPulse className="h-4 w-28" />
        <SkeletonPulse className="h-7 w-7 rounded-full" />
      </div>
    </header>
    <main className="px-4 pb-8 pt-4 lg:px-8">
      <SkeletonPulse className="h-3 w-20" />
      <SkeletonPulse className="mt-2 h-4 w-40" />
      <SkeletonPulse className="mt-4 h-28 w-full rounded-xl" />
      <div className="mt-5 flex flex-col gap-2 lg:grid lg:grid-cols-2 xl:grid-cols-3">
        {[1, 2, 3, 4].map((item) => (
          <div key={item} className="rounded-xl border border-gray-100 p-3">
            <SkeletonPulse className="h-3 w-32" />
            <SkeletonPulse className="mt-2 h-2.5 w-40" />
          </div>
        ))}
      </div>
    </main>
  </SkeletonFrame>
);

export const PropertiesListSkeleton = () => (
  <div className="flex flex-col gap-3 lg:grid lg:grid-cols-2 lg:gap-4 xl:grid-cols-3">
    {[1, 2, 3, 4].map((item) => (
      <div
        key={item}
        className="flex gap-3 rounded-2xl border border-gray-100 bg-white p-3 shadow-sm"
      >
        <SkeletonPulse className="h-24 w-24 shrink-0 rounded-xl" />
        <div className="min-w-0 flex-1 space-y-2 py-1">
          <div className="flex justify-between gap-2">
            <SkeletonPulse className="h-4 w-28" />
            <SkeletonPulse className="h-5 w-14 rounded-md" />
          </div>
          <SkeletonPulse className="h-3 w-40" />
          <SkeletonPulse className="h-3 w-24" />
          <SkeletonPulse className="mt-2 h-3 w-16" />
        </div>
      </div>
    ))}
  </div>
);

export const PropertyDetailsSkeleton = () => (
  <div className="min-h-screen bg-gray-50 lg:bg-gradient-to-br lg:from-slate-100 lg:via-white lg:to-violet-50">
    <header className="border-b border-gray-100 bg-white">
      <div className="mx-auto flex w-full max-w-2xl items-center justify-between px-4 py-4 lg:max-w-5xl lg:px-8">
        <div className="flex items-center gap-3">
          <SkeletonPulse className="h-9 w-9 rounded-full" />
          <SkeletonPulse className="h-5 w-32" />
        </div>
        <SkeletonPulse className="h-8 w-16 rounded-full" />
      </div>
    </header>
    <main className="mx-auto max-w-2xl px-4 py-4 lg:grid lg:max-w-5xl lg:grid-cols-2 lg:gap-8 lg:px-8">
      <SkeletonPulse className="h-52 w-full rounded-2xl lg:h-80" />
      <div className="mt-4 space-y-2 lg:mt-0">
        <SkeletonPulse className="h-5 w-48" />
        <SkeletonPulse className="h-3 w-28" />
        <SkeletonPulse className="h-3 w-full" />
        <div className="mt-4 grid grid-cols-3 gap-2">
          {[1, 2, 3].map((item) => (
            <SkeletonPulse key={item} className="h-20 rounded-xl" />
          ))}
        </div>
      </div>
    </main>
  </div>
);

export const RoomsListSkeleton = () => (
  <div className="flex flex-col gap-3 lg:grid lg:grid-cols-2 lg:gap-4">
    {[1, 2, 3].map((item) => (
      <div
        key={item}
        className="flex gap-3 rounded-2xl border border-gray-100 bg-white p-3 shadow-sm"
      >
        <SkeletonPulse className="h-24 w-28 shrink-0 rounded-xl" />
        <div className="flex-1 space-y-2 py-1">
          <SkeletonPulse className="h-4 w-32" />
          <SkeletonPulse className="h-3 w-20" />
          <SkeletonPulse className="h-3 w-24" />
          <SkeletonPulse className="h-3 w-16" />
        </div>
      </div>
    ))}
  </div>
);

export const RoomDetailsSkeleton = () => (
  <div className="min-h-screen bg-gray-50 lg:bg-gradient-to-br lg:from-slate-100 lg:via-white lg:to-violet-50">
    <header className="border-b border-gray-100 bg-white">
      <div className="mx-auto flex w-full max-w-2xl items-center gap-3 px-4 py-4 lg:max-w-5xl lg:px-8">
        <SkeletonPulse className="h-9 w-9 rounded-full" />
        <SkeletonPulse className="h-5 w-36" />
      </div>
    </header>
    <main className="mx-auto max-w-2xl space-y-4 px-4 py-4 lg:grid lg:max-w-5xl lg:grid-cols-2 lg:gap-8 lg:space-y-0 lg:px-8">
      <SkeletonPulse className="h-48 w-full rounded-2xl lg:h-80" />
      <div className="space-y-4">
        <SkeletonPulse className="h-5 w-40" />
        <SkeletonPulse className="h-4 w-24" />
        <div className="flex flex-wrap gap-2">
          {[1, 2, 3, 4].map((item) => (
            <SkeletonPulse key={item} className="h-7 w-16 rounded-full" />
          ))}
        </div>
        <SkeletonPulse className="h-11 w-full rounded-xl" />
      </div>
    </main>
  </div>
);

export const ReviewsSkeleton = () => (
  <div className="space-y-3">
    <div className="mb-4 grid grid-cols-2 gap-2">
      <SkeletonPulse className="h-20 rounded-xl" />
      <SkeletonPulse className="h-20 rounded-xl" />
    </div>
    <div className="mb-4 flex gap-2">
      {[1, 2, 3].map((item) => (
        <SkeletonPulse key={item} className="h-8 w-24 shrink-0 rounded-full" />
      ))}
    </div>
    <div className="flex flex-col gap-3 lg:grid lg:grid-cols-2">
      {[1, 2, 3].map((item) => (
        <div
          key={item}
          className="rounded-2xl border border-gray-100 bg-white p-4 shadow-sm"
        >
          <div className="flex items-center justify-between">
            <SkeletonPulse className="h-3.5 w-24" />
            <SkeletonPulse className="h-3 w-12" />
          </div>
          <SkeletonPulse className="mt-3 h-3 w-full" />
          <SkeletonPulse className="mt-2 h-3 w-4/5" />
        </div>
      ))}
    </div>
  </div>
);

export const AuthLoadingSkeleton = () => (
  <div className="flex min-h-dvh items-center justify-center bg-slate-100">
    <div className="w-full max-w-[375px] space-y-4 px-6 lg:max-w-md">
      <div className="flex flex-col items-center">
        <SkeletonPulse className="h-14 w-14 rounded-full" />
        <SkeletonPulse className="mt-4 h-5 w-28" />
        <SkeletonPulse className="mt-2 h-3 w-40" />
      </div>
      <SkeletonPulse className="h-11 w-full rounded-xl" />
      <SkeletonPulse className="h-11 w-full rounded-xl" />
      <SkeletonPulse className="h-24 w-full rounded-2xl" />
    </div>
  </div>
);
