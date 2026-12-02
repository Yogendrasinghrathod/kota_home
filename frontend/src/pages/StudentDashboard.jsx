import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";
import { getFeedAreas, getStudentFeed } from "../config/services/propertyService.js";
import { cacheKeys, peekCache, subscribeCache } from "../config/queryCache.js";
import OptimizedImage from "../components/OptimizedImage.jsx";
import { StudentFeedSkeleton } from "../components/skeletons.jsx";
import { PageFrame } from "../components/PageFrame.jsx";

const FAVORITES_KEY = "kota-home-favorites";

const PAGE_SIZE = 7;
const SORT_OPTIONS = [
  { value: "default", label: "Default", short: "Sort" },
  { value: "price-asc", label: "Price: Low to High", short: "Price ↑" },
  { value: "price-desc", label: "Price: High to Low", short: "Price ↓" },
];
const SEARCH_DEBOUNCE_MS = 300;

const StudentDashboard = () => {
  const { user } = useAuth();
  const initialKey = cacheKeys.feed({
    page: 1,
    limit: PAGE_SIZE,
    area: "ALL",
    sort: "default",
    search: "",
  });
  const cachedFeed = peekCache(initialKey);
  const cachedAreas = peekCache(cacheKeys.feedAreas());
  const [listings, setListings] = useState(cachedFeed?.listings || []);
  const [pagination, setPagination] = useState(cachedFeed?.pagination || null);
  const [areas, setAreas] = useState(cachedAreas?.areas || []);
  const [loading, setLoading] = useState(!cachedFeed);
  const [fetching, setFetching] = useState(false);
  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [selectedArea, setSelectedArea] = useState("ALL");
  const [sort, setSort] = useState("default");
  const [sortOpen, setSortOpen] = useState(false);
  const [page, setPage] = useState(1);
  const roomsSectionRef = useRef(null);
  const [favorites, setFavorites] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem(FAVORITES_KEY) || "[]");
    } catch {
      return [];
    }
  });

  // Debounce search so we don't hit the API on every keystroke
  useEffect(() => {
    const timer = setTimeout(
      () => setDebouncedSearch(search.trim()),
      SEARCH_DEBOUNCE_MS
    );
    return () => clearTimeout(timer);
  }, [search]);

  // Area pills / popular areas (independent of the current page)
  useEffect(() => {
    let cancelled = false;

    const fetchAreas = async () => {
      try {
        const data = await getFeedAreas();
        if (!cancelled) setAreas(data.areas || []);
      } catch (error) {
        console.error("Failed to load areas:", error);
      }
    };

    fetchAreas();
    const unsubscribe = subscribeCache(cacheKeys.feed(), fetchAreas);

    return () => {
      cancelled = true;
      unsubscribe();
    };
  }, []);

  // Fetch exactly one page (7 rooms) whenever page / filters change
  useEffect(() => {
    let cancelled = false;

    const fetchFeed = async () => {
      setFetching(true);
      try {
        const data = await getStudentFeed({
          page,
          limit: PAGE_SIZE,
          area: selectedArea,
          search: debouncedSearch,
          sort,
        });
        if (cancelled) return;
        setListings(data.listings || []);
        setPagination(data.pagination || null);
      } catch (error) {
        console.error("Failed to load student feed:", error);
      } finally {
        if (!cancelled) {
          setLoading(false);
          setFetching(false);
        }
      }
    };

    fetchFeed();
    const unsubscribe = subscribeCache(cacheKeys.feed(), fetchFeed);

    return () => {
      cancelled = true;
      unsubscribe();
    };
  }, [page, selectedArea, debouncedSearch, sort]);

  const avatarLetter = (user?.name || "S").trim().charAt(0).toUpperCase();

  const toggleFavorite = (propertyId) => {
    setFavorites((current) => {
      const next = current.includes(propertyId)
        ? current.filter((id) => id !== propertyId)
        : [...current, propertyId];
      localStorage.setItem(FAVORITES_KEY, JSON.stringify(next));
      return next;
    });
  };

  const handleSearchChange = (value) => {
    setSearch(value);
    setPage(1);
  };

  const handleAreaSelect = (area) => {
    setSelectedArea(area);
    setPage(1);
  };

  const chooseSort = (value) => {
    setSort(value);
    setPage(1);
    setSortOpen(false);
  };

  const goToPage = (nextPage) => {
    setPage(nextPage);
    roomsSectionRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  if (loading) {
    return <StudentFeedSkeleton />;
  }

  return (
    <PageFrame>
      <main className="px-5 pb-24 pt-5 lg:px-8 lg:pb-10 lg:pt-8">
        <header className="flex items-start justify-between lg:items-center">
          <div>
            <h1 className="text-[22px] font-bold leading-none text-[#7c5cfc] lg:text-3xl">
              Kota Home
            </h1>
            <p className="mt-1.5 text-[11px] text-gray-400 lg:text-sm">
              Find your perfect PG
            </p>
          </div>

          <Link to="/profile" className="flex flex-col items-center lg:flex-row lg:gap-2">
            <div className="flex h-9 w-9 items-center justify-center overflow-hidden rounded-full bg-gray-200 text-sm font-semibold text-gray-600 lg:h-10 lg:w-10">
              {avatarLetter}
            </div>
            <span className="mt-1 text-[10px] text-gray-500 lg:mt-0 lg:text-xs">Student</span>
          </Link>
        </header>
        <div className="relative mt-5 lg:mt-8 lg:max-w-xl">
          <span className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-gray-400">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
              <circle cx="11" cy="11" r="7" stroke="currentColor" strokeWidth="2" />
              <path d="M20 20L16.5 16.5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
            </svg>
          </span>
          <input
            type="text"
            value={search}
            onChange={(event) => handleSearchChange(event.target.value)}
            placeholder="Search by area, PG name or landmark"
            className="h-11 w-full rounded-full border-0 bg-gray-100 pl-11 pr-4 text-[12px] text-gray-700 placeholder:text-gray-400 outline-none lg:h-12 lg:text-sm"
          />
        </div>

        <div className="mt-4 flex gap-2 overflow-x-auto pb-1 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          <button
            type="button"
            onClick={() => handleAreaSelect("ALL")}
            className={`shrink-0 rounded-full px-4 py-1.5 text-[11px] font-medium ${selectedArea === "ALL"
                ? "bg-[#7c5cfc] text-white"
                : "bg-gray-100 text-gray-600"
              }`}
          >
            All
          </button>
          {areas.map((item) => (
            <button
              type="button"
              key={item.area}
              onClick={() => handleAreaSelect(item.area)}
              className={`shrink-0 rounded-full px-4 py-1.5 text-[11px] font-medium ${selectedArea === item.area
                  ? "bg-[#7c5cfc] text-white"
                  : "bg-gray-100 text-gray-600"
                }`}
            >
              {item.area}
            </button>
          ))}
        </div>

        <section className="mt-6">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="text-[15px] font-semibold text-gray-900">
              Popular Areas
            </h2>
            <button
              type="button"
              onClick={() => handleAreaSelect("ALL")}
              className="text-[12px] font-medium text-[#7c5cfc]"
            >
              See All
            </button>
          </div>

          <div className="flex gap-3 overflow-x-auto pb-1 lg:grid lg:grid-cols-4 xl:grid-cols-6 lg:overflow-visible [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
            {areas.length === 0 ? (
              <p className="text-xs text-gray-400">No areas yet</p>
            ) : (
              areas.map((item) => (
                <button
                  type="button"
                  key={item.area}
                  onClick={() => handleAreaSelect(item.area)}
                  className="w-[118px] shrink-0 text-left lg:w-auto"
                >
                  <div className="h-[78px] w-full overflow-hidden rounded-xl bg-gray-100 lg:h-28">
                    {item.image ? (
                      <OptimizedImage
                        src={item.image}
                        alt={item.area}
                        width={240}
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center bg-violet-100 text-2xl">
                        🏘️
                      </div>
                    )}
                  </div>
                  <p className="mt-1.5 truncate text-[12px] font-semibold text-gray-900 lg:text-sm">
                    {item.area}
                  </p>
                  <p className="text-[10px] text-gray-400 lg:text-xs">
                    {item.count}+ PGs
                  </p>
                </button>
              ))
            )}
          </div>
        </section>

        <section className="mt-6 scroll-mt-4" ref={roomsSectionRef}>
          <div className="mb-3 flex items-center justify-between">
            <h2 className="text-[15px] font-semibold text-gray-900">
              Available Rooms
            </h2>
            <div className="relative">
              <button
                type="button"
                onClick={() => setSortOpen((open) => !open)}
                aria-haspopup="listbox"
                aria-expanded={sortOpen}
                className={`flex items-center gap-1 text-[12px] ${sort === "default" ? "text-gray-500" : "font-medium text-[#7c5cfc]"
                  }`}
              >
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none">
                  <path d="M8 16V4M8 4L5 7M8 4L11 7" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
                  <path d="M16 8V20M16 20L13 17M16 20L19 17" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
                {SORT_OPTIONS.find((option) => option.value === sort)?.short}
              </button>

              {sortOpen && (
                <>
                  <button
                    type="button"
                    aria-label="Close sort menu"
                    className="fixed inset-0 z-10 cursor-default"
                    onClick={() => setSortOpen(false)}
                  />
                  <ul
                    role="listbox"
                    className="absolute right-0 top-full z-20 mt-2 w-48 overflow-hidden rounded-xl border border-gray-100 bg-white py-1 shadow-lg"
                  >
                    {SORT_OPTIONS.map((option) => (
                      <li key={option.value} role="option" aria-selected={sort === option.value}>
                        <button
                          type="button"
                          onClick={() => chooseSort(option.value)}
                          className={`flex w-full items-center justify-between px-4 py-2.5 text-left text-[12px] ${sort === option.value
                              ? "bg-violet-50 font-semibold text-[#7c5cfc]"
                              : "text-gray-700 hover:bg-gray-50"
                            }`}
                        >
                          {option.label}
                          {sort === option.value && <span>✓</span>}
                        </button>
                      </li>
                    ))}
                  </ul>
                </>
              )}
            </div>
          </div>

          {listings.length === 0 && !fetching ? (
            <div className="rounded-xl border border-gray-100 bg-gray-50 p-5 text-center">
              <p className="text-sm text-gray-500">No rooms found.</p>
            </div>
          ) : (
            <div
              className={`flex flex-col gap-3 transition-opacity lg:grid lg:grid-cols-2 lg:gap-4 xl:grid-cols-3 ${fetching ? "opacity-50" : "opacity-100"
                }`}
            >
              {listings.map((listing, index) => {
                const isFavorite = favorites.includes(listing.propertyId);

                return (
                  <Link
                    key={listing.propertyId}
                    to={`/properties/${listing.propertyId}`}
                    className="relative flex gap-3 rounded-2xl border border-gray-100 bg-white p-2.5 shadow-sm lg:p-3 lg:transition lg:hover:shadow-md"
                  >
                    <div className="h-[92px] w-[92px] shrink-0 overflow-hidden rounded-xl bg-gray-100">
                      {listing.image ? (
                        <OptimizedImage
                          src={listing.image}
                          alt={listing.name}
                          width={280}
                          eager={index < 2}
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        <div className="flex h-full w-full items-center justify-center bg-violet-50 text-2xl">
                          🏠
                        </div>
                      )}
                    </div>

                    <div className="min-w-0 flex-1 pr-6">
                      <h3 className="truncate text-[13px] font-semibold text-gray-900">
                        {listing.name}
                      </h3>

                      <p className="mt-1 flex items-center gap-1 text-[11px] text-gray-400">
                        <svg width="10" height="10" viewBox="0 0 24 24" fill="none">
                          <path d="M12 21s7-5.4 7-11a7 7 0 10-14 0c0 5.6 7 11 7 11z" stroke="currentColor" strokeWidth="1.8" />
                          <circle cx="12" cy="10" r="2.2" stroke="currentColor" strokeWidth="1.8" />
                        </svg>
                        {listing.area
                          ? `${listing.area}, Kota`
                          : listing.address || "Kota"}
                      </p>

                      <div className="mt-2 flex flex-wrap gap-1.5">
                        {listing.sharing && (
                          <span className="rounded-full bg-[#7c5cfc] px-2 py-0.5 text-[9px] font-medium text-white">
                            {listing.sharing}
                          </span>
                        )}
                        <span className="rounded-full bg-gray-100 px-2 py-0.5 text-[9px] font-medium text-gray-600">
                          {listing.acLabel}
                        </span>
                      </div>

                      <div className="mt-2 flex items-end justify-between">
                        <p className="text-[13px] font-bold text-gray-900">
                          {listing.price != null
                            ? `₹${Number(listing.price).toLocaleString("en-IN")}`
                            : "—"}
                          <span className="ml-1 text-[11px] font-medium text-gray-400">
                            / month
                          </span>
                        </p>
                      </div>

                      <p className="mt-0.5 text-[11px] font-medium text-emerald-500">
                        {listing.roomsAvailable} rooms available
                      </p>
                    </div>

                    <button
                      type="button"
                      aria-label="Save listing"
                      onClick={(event) => {
                        event.preventDefault();
                        toggleFavorite(listing.propertyId);
                      }}
                      className="absolute right-3 top-3 text-gray-300"
                    >
                      <svg
                        width="18"
                        height="18"
                        viewBox="0 0 24 24"
                        fill={isFavorite ? "#7c5cfc" : "none"}
                        stroke={isFavorite ? "#7c5cfc" : "currentColor"}
                        strokeWidth="1.8"
                      >
                        <path d="M12 20s-7-4.4-9.5-8.2C.4 8.8 2.2 5 6 5c2 0 3.4 1 4 2 .6-1 2-2 4-2 3.8 0 5.6 3.8 3.5 6.8C19 15.6 12 20 12 20z" />
                      </svg>
                    </button>
                  </Link>
                );
              })}
            </div>
          )}

          {pagination && pagination.total > 0 && (
            <nav
              aria-label="Room pagination"
              className="mt-5 flex items-center justify-between gap-3"
            >
              <button
                type="button"
                onClick={() => goToPage(page - 1)}
                disabled={!pagination.hasPrevPage || fetching}
                className="rounded-full bg-gray-100 px-4 py-2 text-[12px] font-medium text-gray-700 disabled:cursor-not-allowed disabled:opacity-40"
              >
                ← Previous
              </button>
              <span className="text-[11px] text-gray-500">
                Page {pagination.page} of {pagination.totalPages}
              </span>
              <button
                type="button"
                onClick={() => goToPage(page + 1)}
                disabled={!pagination.hasNextPage || fetching}
                className="rounded-full bg-[#7c5cfc] px-4 py-2 text-[12px] font-medium text-white disabled:cursor-not-allowed disabled:opacity-40"
              >
                Next →
              </button>
            </nav>
          )}
        </section>
      </main>

      <nav className="absolute bottom-0 left-0 right-0 border-t border-gray-100 bg-white lg:static lg:mt-8 lg:border-t-0 lg:bg-transparent">
        <div className="grid grid-cols-2 px-2 lg:mx-auto lg:flex lg:max-w-md lg:justify-center lg:gap-6 lg:px-0">
          <Link
            to="/dashboard"
            className="flex flex-col items-center py-2.5 text-[#7c5cfc] lg:flex-row lg:gap-2 lg:rounded-full lg:bg-violet-50 lg:px-4 lg:py-2"
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
              <path d="M4 10.5L12 4l8 6.5V20H4V10.5z" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" />
            </svg>
            <span className="mt-1 text-[10px] font-medium lg:mt-0 lg:text-xs">Home</span>
          </Link>

          <Link
            to="/profile"
            className="flex flex-col items-center py-2.5 text-gray-400 lg:flex-row lg:gap-2 lg:rounded-full lg:px-4 lg:py-2 lg:hover:bg-gray-50"
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
              <circle cx="12" cy="8" r="3" stroke="currentColor" strokeWidth="1.8" />
              <path d="M5 19c1.2-3 3.5-4.5 7-4.5S17.8 16 19 19" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
            </svg>
            <span className="mt-1 text-[10px] lg:mt-0 lg:text-xs">Profile</span>
          </Link>
        </div>
      </nav>
    </PageFrame>
  );
};

export default StudentDashboard;
