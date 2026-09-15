import React, { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";
import StudentDashboard from "./StudentDashboard.jsx";
import { getProperties } from "../config/services/propertyService.js";
import { getOwnerReviews } from "../config/services/reviewService.js";
import { cacheKeys, peekCache, subscribeCache } from "../config/queryCache.js";
import OptimizedImage from "../components/OptimizedImage.jsx";
import {
  AdminDashboardSkeleton,
  OwnerDashboardSkeleton,
} from "../components/skeletons.jsx";
import { PageFrame } from "../components/PageFrame.jsx";

const Dashboard = () => {
  const { user } = useAuth();

  if (!user) {
    return <OwnerDashboardSkeleton />;
  }

  if (user.role === "STUDENT") {
    return <StudentDashboard />;
  }

  if (user.role === "ADMIN") {
    return <AdminDashboard />;
  }

  return <OwnerDashboard />;
};

const AdminDashboard = () => {
  const { user } = useAuth();
  const cachedProperties = peekCache(cacheKeys.properties());
  const [properties, setProperties] = useState(cachedProperties?.properties || []);
  const [loading, setLoading] = useState(!cachedProperties);

  useEffect(() => {
    let cancelled = false;

    const load = async () => {
      try {
        const propertyData = await getProperties();
        if (cancelled) return;
        setProperties(propertyData.properties || []);
      } catch (error) {
        console.error("Failed to load admin dashboard:", error);
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    load();
    const unsubProperties = subscribeCache(cacheKeys.properties(), load);

    return () => {
      cancelled = true;
      unsubProperties();
    };
  }, []);

  const recentProperties = properties.slice(0, 5);
  const displayName = (user?.name || "Admin").split(" ")[0];

  if (loading) {
    return <AdminDashboardSkeleton />;
  }

  return (
    <PageFrame>
        <header className="border-b border-gray-100 bg-white px-4 py-3 lg:px-8">
          <div className="flex items-center justify-between">
            <h1 className="text-sm font-bold text-gray-900 lg:text-lg">Kota Home Admin</h1>
            <Link
              to="/profile"
              className="flex h-7 w-7 items-center justify-center rounded-full bg-violet-100 text-xs font-bold text-violet-700 lg:h-9 lg:w-9"
            >
              {(user?.name || "A").trim().charAt(0).toUpperCase()}
            </Link>
          </div>
        </header>

        <main className="px-4 pb-8 pt-4 lg:px-8 lg:pt-6">
          <p className="text-xs text-gray-500 lg:text-sm">Hi, {displayName}</p>
          <h2 className="mt-1 text-base font-bold text-gray-900 lg:text-xl">Add and manage listings</h2>

          <section className="mt-4 rounded-xl bg-violet-50 p-4 lg:flex lg:items-center lg:justify-between lg:p-6">
            <div>
              <h3 className="text-sm font-semibold text-violet-800 lg:text-base">New listing</h3>
              <p className="mt-1 text-xs text-gray-500 lg:text-sm">
                Owner number, property, rooms, and location in one form.
              </p>
            </div>
            <Link
              to="/admin/listings/add"
              className="mt-3 inline-block rounded-md bg-violet-600 px-4 py-2 text-xs font-semibold text-white lg:mt-0 lg:text-sm"
            >
              + Add listing
            </Link>
          </section>

          <section className="mt-5">
            <div className="mb-2 flex items-center justify-between">
              <h3 className="text-xs font-semibold text-gray-900 lg:text-sm">All properties</h3>
              <Link to="/properties" className="text-[9px] font-medium text-violet-600 lg:text-xs">
                View all
              </Link>
            </div>
            {recentProperties.length === 0 ? (
              <p className="rounded-xl border border-gray-100 bg-white p-3 text-[10px] text-gray-400">
                No listings yet.
              </p>
            ) : (
              <div className="flex flex-col gap-2 lg:grid lg:grid-cols-2 lg:gap-3 xl:grid-cols-3">
                {recentProperties.map((property) => (
                  <Link
                    key={property._id}
                    to={`/properties/${property._id}`}
                    className="block rounded-xl border border-gray-100 bg-white p-3 shadow-sm lg:transition lg:hover:shadow-md"
                  >
                    <h4 className="truncate text-[10px] font-semibold text-gray-900 lg:text-sm">
                      {property.name}
                    </h4>
                    <p className="mt-1 truncate text-[9px] text-gray-500 lg:text-xs">
                      {property.ownerPhone || "No owner phone"} ·{" "}
                      {property.area || "No location"}
                    </p>
                  </Link>
                ))}
              </div>
            )}
          </section>
        </main>
    </PageFrame>
  );
};

const OwnerDashboard = () => {
  const { user } = useAuth();
  const cachedProperties = peekCache(cacheKeys.properties());
  const cachedReviews = peekCache(cacheKeys.ownerReviews());
  const [properties, setProperties] = useState(cachedProperties?.properties || []);
  const [reviewCount, setReviewCount] = useState(cachedReviews?.count || 0);
  const [loading, setLoading] = useState(!cachedProperties);

  useEffect(() => {
    let cancelled = false;

    const load = async () => {
      try {
        const [propertyData, reviewData] = await Promise.all([
          getProperties(),
          getOwnerReviews(),
        ]);
        if (cancelled) return;
        setProperties(propertyData.properties || []);
        setReviewCount(reviewData.count || 0);
      } catch (error) {
        console.error("Failed to load owner dashboard:", error);
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    load();
    const unsubProperties = subscribeCache(cacheKeys.properties(), load);
    const unsubReviews = subscribeCache(cacheKeys.ownerReviews(), load);

    return () => {
      cancelled = true;
      unsubProperties();
      unsubReviews();
    };
  }, []);

  const totalRooms = useMemo(
    () =>
      properties.reduce(
        (sum, property) => sum + Number(property.roomCount || 0),
        0
      ),
    [properties]
  );

  const recentProperties = properties.slice(0, 3);
  const displayName = (user?.name || "Owner").split(" ")[0];

  if (loading) {
    return <OwnerDashboardSkeleton />;
  }

  return (
    <PageFrame>

        {/* HEADER */}
        <header className="border-b border-gray-100 bg-white px-4 py-3 lg:px-8">
          <div className="flex items-center justify-between">
            <button className="text-lg text-gray-700 lg:hidden">
              ☰
            </button>

            <h1 className="text-sm font-bold text-gray-900 lg:text-lg">
              Kota Home
            </h1>

            <div className="flex items-center gap-3">
              <span className="text-sm text-gray-600 lg:hidden">
                ♧
              </span>

              <Link
                to="/profile"
                className="flex h-7 w-7 items-center justify-center rounded-full bg-violet-100 text-xs font-bold text-violet-700 lg:h-9 lg:w-9"
              >
                {(user?.name || "O").trim().charAt(0).toUpperCase()}
              </Link>
            </div>
          </div>
        </header>

        {/* CONTENT */}
        <main className="px-4 pb-20 pt-4 lg:px-8 lg:pb-10 lg:pt-6">

          {/* GREETING */}
          <section>
            <p className="text-xs text-gray-500 lg:text-sm">
              Hi, {displayName} 👋
            </p>

            <h2 className="mt-1 text-base font-bold text-gray-900 lg:text-xl">
              Welcome back!
            </h2>
          </section>

          {/* POST PROPERTY CARD */}
          <section className="mt-4 rounded-xl bg-violet-50 p-3 lg:p-5">
            <div className="flex items-center justify-between">

              <div>
                <h3 className="text-xs font-semibold text-violet-800 lg:text-base">
                  Post Your Property
                </h3>

                <p className="mt-1 max-w-[175px] text-[9px] leading-3 text-gray-500 lg:max-w-md lg:text-sm lg:leading-5">
                  List your PG / Property and
                  get more tenants
                </p>

                <Link
                  to="/properties/add"
                  className="mt-2 inline-block rounded-md bg-violet-600 px-3 py-1.5 text-[9px] font-semibold text-white lg:mt-3 lg:px-4 lg:py-2 lg:text-sm"
                >
                  + Add Property
                </Link>
              </div>

              {/* PROPERTY ILLUSTRATION */}
              <div className="flex h-16 w-20 items-center justify-center lg:h-24 lg:w-28">
                <svg
                  viewBox="0 0 100 70"
                  className="h-full w-full"
                >
                  <rect
                    x="25"
                    y="25"
                    width="50"
                    height="40"
                    rx="2"
                    fill="#8b7ce0"
                  />

                  <polygon
                    points="20,27 50,8 80,27"
                    fill="#6752c7"
                  />

                  <rect
                    x="43"
                    y="43"
                    width="14"
                    height="22"
                    fill="#eeeaff"
                  />

                  <rect
                    x="31"
                    y="34"
                    width="8"
                    height="8"
                    fill="#eeeaff"
                  />

                  <rect
                    x="61"
                    y="34"
                    width="8"
                    height="8"
                    fill="#eeeaff"
                  />

                  <circle
                    cx="80"
                    cy="20"
                    r="7"
                    fill="#a99beb"
                  />

                  <path
                    d="M80 15v10M75 20h10"
                    stroke="white"
                    strokeWidth="1.5"
                  />
                </svg>
              </div>

            </div>
          </section>

          {/* OVERVIEW */}
          <section className="mt-5">
            <h3 className="mb-2 text-xs font-semibold text-gray-900 lg:text-sm">
              Overview
            </h3>

            <div className="grid grid-cols-3 gap-2 lg:gap-4">

              <div className="rounded-lg border border-gray-100 bg-white p-2.5 text-center shadow-sm lg:p-4">
                <p className="text-[9px] text-gray-500 lg:text-xs">
                  My Properties
                </p>
                <p className="mt-1 text-sm font-bold text-gray-900 lg:text-xl">
                  {properties.length}
                </p>
              </div>

              <div className="rounded-lg border border-gray-100 bg-white p-2.5 text-center shadow-sm lg:p-4">
                <p className="text-[9px] text-gray-500 lg:text-xs">
                  Total Rooms
                </p>
                <p className="mt-1 text-sm font-bold text-gray-900 lg:text-xl">
                  {totalRooms}
                </p>
              </div>

              <div className="rounded-lg border border-gray-100 bg-white p-2.5 text-center shadow-sm lg:p-4">
                <p className="text-[9px] text-gray-500 lg:text-xs">
                  Total Reviews
                </p>
                <p className="mt-1 text-sm font-bold text-gray-900 lg:text-xl">
                  {reviewCount}
                </p>
              </div>

            </div>
          </section>

          {/* RECENT PROPERTIES */}
          <section className="mt-5">

            <div className="mb-2 flex items-center justify-between">
              <h3 className="text-xs font-semibold text-gray-900 lg:text-sm">
                Recent Properties
              </h3>

              <Link
                to="/properties"
                className="text-[9px] font-medium text-violet-600 lg:text-xs"
              >
                View All
              </Link>
            </div>

            {recentProperties.length === 0 ? (
              <p className="rounded-xl border border-gray-100 bg-white p-3 text-[10px] text-gray-400">
                No properties yet. Add your first PG.
              </p>
            ) : (
              <div className="flex flex-col gap-2 lg:grid lg:grid-cols-2 lg:gap-3 xl:grid-cols-3">
                {recentProperties.map((property) => (
                  <Link
                    key={property._id}
                    to={`/properties/${property._id}`}
                    className="flex items-center gap-3 rounded-xl border border-gray-100 bg-white p-2 shadow-sm lg:p-3 lg:transition lg:hover:shadow-md"
                  >
                    <div className="h-14 w-16 shrink-0 overflow-hidden rounded-lg bg-gray-100 lg:h-20 lg:w-24">
                      {property.image ? (
                        <OptimizedImage
                          src={property.image}
                          alt={property.name}
                          width={200}
                          eager
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        <div className="flex h-full items-center justify-center bg-violet-100 text-2xl">
                          🏠
                        </div>
                      )}
                    </div>

                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between">
                        <h4 className="truncate text-[10px] font-semibold text-gray-900 lg:text-sm">
                          {property.name}
                        </h4>
                        <span
                          className={`rounded-full px-1.5 py-0.5 text-[7px] font-semibold lg:text-[10px] ${
                            property.status === "ACTIVE"
                              ? "bg-green-50 text-green-600"
                              : "bg-yellow-50 text-yellow-700"
                          }`}
                        >
                          {property.status}
                        </span>
                      </div>
                      <p className="mt-1 truncate text-[9px] text-gray-500 lg:text-xs">
                        {property.area || property.address || "Location not added"}
                      </p>
                      <p className="mt-1 text-[9px] text-gray-500 lg:text-xs">
                        {property.roomTypes || 0} Rooms • {property.roomCount || 0} Available
                      </p>
                    </div>
                    <span className="text-sm text-gray-400">›</span>
                  </Link>
                ))}
              </div>
            )}

          </section>

        </main>

        {/* BOTTOM NAVIGATION */}
        <nav className="absolute bottom-0 left-0 right-0 border-t border-gray-100 bg-white lg:static lg:mt-2 lg:border-t lg:border-gray-100">
          <div className="grid grid-cols-5 lg:mx-auto lg:flex lg:max-w-2xl lg:justify-center lg:gap-2 lg:px-4 lg:py-3">

            <Link
              to="/dashboard"
              className="flex flex-col items-center py-2 text-violet-600 lg:flex-row lg:gap-2 lg:rounded-full lg:bg-violet-50 lg:px-4 lg:py-2"
            >
              <span className="text-sm">⌂</span>
              <span className="mt-0.5 text-[8px] font-medium lg:mt-0 lg:text-xs">
                Home
              </span>
            </Link>

            <Link
              to="/properties"
              className="flex flex-col items-center py-2 text-gray-400 lg:flex-row lg:gap-2 lg:rounded-full lg:px-4 lg:py-2 lg:hover:bg-gray-50"
            >
              <span className="text-sm">▣</span>
              <span className="mt-0.5 text-[8px] lg:mt-0 lg:text-xs">
                Properties
              </span>
            </Link>

            <Link
              to="/properties/add"
              className="flex flex-col items-center py-2 text-gray-400 lg:flex-row lg:gap-2 lg:rounded-full lg:px-4 lg:py-2 lg:hover:bg-gray-50"
            >
              <span className="text-sm">＋</span>
              <span className="mt-0.5 text-[8px] lg:mt-0 lg:text-xs">
                Add
              </span>
            </Link>

            <Link
              to="/reviews"
              className="flex flex-col items-center py-2 text-gray-400 lg:flex-row lg:gap-2 lg:rounded-full lg:px-4 lg:py-2 lg:hover:bg-gray-50"
            >
              <span className="text-sm">☆</span>
              <span className="mt-0.5 text-[8px] lg:mt-0 lg:text-xs">
                Reviews
              </span>
            </Link>

            <Link
              to="/profile"
              className="flex flex-col items-center py-2 text-gray-400 lg:flex-row lg:gap-2 lg:rounded-full lg:px-4 lg:py-2 lg:hover:bg-gray-50"
            >
              <span className="text-sm">♙</span>
              <span className="mt-0.5 text-[8px] lg:mt-0 lg:text-xs">
                Profile
              </span>
            </Link>

          </div>
        </nav>

    </PageFrame>
  );
};

export default Dashboard;