import { lazy, Suspense } from "react";
import { Outlet, useLocation } from "react-router-dom";
import { AuthLoadingSkeleton } from "./skeletons.jsx";

const Dashboard = lazy(() => import("../pages/Dashboard.jsx"));

const PageFallback = () => <AuthLoadingSkeleton />;

const AppShell = () => {
  const { pathname } = useLocation();
  const isHome = pathname === "/dashboard";

  return (
    <>
      <div hidden={!isHome} inert={!isHome || undefined}>
        <Suspense fallback={<PageFallback />}>
          <Dashboard />
        </Suspense>
      </div>

      {!isHome && (
        <Suspense fallback={<PageFallback />}>
          <Outlet />
        </Suspense>
      )}
    </>
  );
};

export default AppShell;
