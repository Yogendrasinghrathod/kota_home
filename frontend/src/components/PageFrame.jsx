/**
 * Shared layout shells.
 * Mobile: same 375px phone column.
 * lg+: wider app canvas without changing mobile CSS.
 */
export const PageFrame = ({ children, className = "" }) => (
  <div className="flex min-h-screen w-full justify-center bg-slate-100 lg:bg-gradient-to-br lg:from-slate-100 lg:via-white lg:to-violet-50">
    <div
      className={`relative min-h-screen w-full max-w-[375px] overflow-x-hidden bg-white shadow-xl lg:max-w-6xl lg:overflow-visible lg:border-x lg:border-violet-100/60 lg:shadow-sm ${className}`}
    >
      {children}
    </div>
  </div>
);

/** Headers/mains that were max-w-2xl on phone-width pages */
export const pageInner =
  "mx-auto w-full max-w-2xl px-4 lg:max-w-5xl lg:px-8";

export const pageHeaderInner =
  "mx-auto flex w-full max-w-2xl items-center px-4 lg:max-w-5xl lg:px-8";
