import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { createAdminListing } from "../config/services/adminService.js";
import { searchPlaces } from "../config/services/locationService.js";
import { uploadToCloudinary } from "../config/cloudinary.js";

const emptyRoom = () => ({
  sharing: "2",
  price: "",
  availability: "1",
});

const AdminAddProperty = () => {
  const navigate = useNavigate();
  const [saving, setSaving] = useState(false);
  const [searching, setSearching] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");
  const [query, setQuery] = useState("");
  const [suggestions, setSuggestions] = useState([]);
  const [selectedLocation, setSelectedLocation] = useState(null);
  const [media, setMedia] = useState([]);

  const [form, setForm] = useState({
    ownerPhone: "",
    ownerName: "",
    name: "",
    type: "PG",
    gender: "MALE",
    description: "",
    status: "ACTIVE",
  });
  const [rooms, setRooms] = useState([emptyRoom()]);

  const updateField = (field) => (event) => {
    setForm((current) => ({
      ...current,
      [field]: event.target.value,
    }));
  };

  const updateRoom = (index, field) => (event) => {
    setRooms((current) =>
      current.map((room, i) =>
        i === index ? { ...room, [field]: event.target.value } : room
      )
    );
  };

  const handleSearch = async () => {
    const text = query.trim();
    if (!text) return;

    try {
      setSearching(true);
      setError("");
      const data = await searchPlaces(text);
      setSuggestions(data.results || []);
      if ((data.results || []).length === 0) {
        setError("No matching place found. Try a more specific address.");
      }
    } catch (err) {
      setError(err.response?.data?.message || "Search failed");
    } finally {
      setSearching(false);
    }
  };

  const handleFiles = async (event) => {
    const files = [...(event.target.files || [])];
    event.target.value = "";
    if (files.length === 0) return;

    try {
      setUploading(true);
      setError("");
      const uploaded = [];
      for (const file of files) {
        const result = await uploadToCloudinary(file);
        uploaded.push({
          type: result.type,
          url: result.url,
          publicId: result.publicId,
          resourceType: result.resourceType,
        });
      }
      setMedia((current) => [...current, ...uploaded]);
    } catch (err) {
      setError(err.response?.data?.message || err.message || "Upload failed");
    } finally {
      setUploading(false);
    }
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (!selectedLocation) {
      setError("Search and pick a location first");
      return;
    }

    try {
      setSaving(true);
      setError("");
      await createAdminListing({
        ...form,
        location: selectedLocation,
        rooms: rooms.map((room) => ({
          sharing: Number(room.sharing),
          price: Number(room.price),
          availability: Number(room.availability),
        })),
        media,
      });
      navigate("/properties");
    } catch (err) {
      setError(err.response?.data?.message || "Failed to create listing");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 lg:bg-gradient-to-br lg:from-slate-100 lg:via-white lg:to-violet-50">
      <header className="border-b border-gray-100 bg-white">
        <div className="mx-auto flex w-full max-w-2xl items-center lg:max-w-5xl gap-3 px-4 py-4 lg:px-8">
          <Link
            to="/dashboard"
            className="flex h-9 w-9 items-center justify-center rounded-full text-xl text-gray-800 hover:bg-gray-100"
          >
            ←
          </Link>
          <div>
            <h1 className="text-lg font-semibold text-gray-900">Add listing</h1>
            <p className="text-xs text-gray-500">Owner, property, location, and rooms</p>
          </div>
        </div>
      </header>

      <main className="mx-auto w-full max-w-2xl px-4 lg:max-w-5xl lg:px-8 py-5">
        <form onSubmit={handleSubmit} className="space-y-4">
          <section className="space-y-4 rounded-2xl bg-white p-5 shadow-sm">
            <h2 className="text-sm font-semibold text-gray-900">Owner</h2>
            <label className="block">
              <span className="mb-1.5 block text-xs font-medium text-gray-500">
                Owner phone
              </span>
              <input
                required
                value={form.ownerPhone}
                onChange={updateField("ownerPhone")}
                className="h-11 w-full rounded-xl border border-gray-200 px-4 text-sm outline-none focus:border-violet-500"
                placeholder="9876543210"
              />
            </label>
            <label className="block">
              <span className="mb-1.5 block text-xs font-medium text-gray-500">
                Owner name (optional)
              </span>
              <input
                value={form.ownerName}
                onChange={updateField("ownerName")}
                className="h-11 w-full rounded-xl border border-gray-200 px-4 text-sm outline-none focus:border-violet-500"
                placeholder="Sharma"
              />
            </label>
          </section>

          <section className="space-y-4 rounded-2xl bg-white p-5 shadow-sm">
            <h2 className="text-sm font-semibold text-gray-900">Property</h2>
            <label className="block">
              <span className="mb-1.5 block text-xs font-medium text-gray-500">
                PG / Hostel name
              </span>
              <input
                required
                value={form.name}
                onChange={updateField("name")}
                className="h-11 w-full rounded-xl border border-gray-200 px-4 text-sm outline-none focus:border-violet-500"
                placeholder="Sharma PG"
              />
            </label>
            <div className="grid grid-cols-2 gap-3">
              <label className="block">
                <span className="mb-1.5 block text-xs font-medium text-gray-500">Type</span>
                <select
                  value={form.type}
                  onChange={updateField("type")}
                  className="h-11 w-full rounded-xl border border-gray-200 px-3 text-sm outline-none"
                >
                  <option value="PG">PG</option>
                  <option value="HOSTEL">Hostel</option>
                </select>
              </label>
              <label className="block">
                <span className="mb-1.5 block text-xs font-medium text-gray-500">Gender</span>
                <select
                  value={form.gender}
                  onChange={updateField("gender")}
                  className="h-11 w-full rounded-xl border border-gray-200 px-3 text-sm outline-none"
                >
                  <option value="MALE">Male</option>
                  <option value="FEMALE">Female</option>
                  <option value="COED">Coed</option>
                </select>
              </label>
            </div>
            <label className="block">
              <span className="mb-1.5 block text-xs font-medium text-gray-500">
                Description
              </span>
              <textarea
                value={form.description}
                onChange={updateField("description")}
                rows={3}
                className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none focus:border-violet-500"
                placeholder="Nearby coaching, food, etc."
              />
            </label>
          </section>

          <section className="space-y-3 rounded-2xl bg-white p-5 shadow-sm">
            <h2 className="text-sm font-semibold text-gray-900">Location</h2>
            <div className="flex gap-2">
              <input
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                onKeyDown={(event) => {
                  if (event.key === "Enter") {
                    event.preventDefault();
                    handleSearch();
                  }
                }}
                placeholder="Talwandi, Kota"
                className="h-11 flex-1 rounded-xl border border-gray-200 px-3 text-sm outline-none"
              />
              <button
                type="button"
                onClick={handleSearch}
                disabled={searching}
                className="rounded-xl bg-gray-900 px-4 text-xs font-semibold text-white disabled:opacity-60"
              >
                {searching ? "..." : "Find"}
              </button>
            </div>
            {suggestions.length > 0 && (
              <div className="divide-y divide-gray-100 rounded-xl border border-gray-100">
                {suggestions.map((item) => (
                  <button
                    key={`${item.latitude}-${item.longitude}-${item.address}`}
                    type="button"
                    onClick={() => {
                      setSelectedLocation(item);
                      setQuery(item.address);
                      setSuggestions([]);
                    }}
                    className="block w-full px-3 py-2 text-left text-xs text-gray-700 hover:bg-violet-50"
                  >
                    {item.address}
                  </button>
                ))}
              </div>
            )}
            {selectedLocation && (
              <p className="text-xs text-gray-500">
                {selectedLocation.area} · {selectedLocation.latitude.toFixed(5)},{" "}
                {selectedLocation.longitude.toFixed(5)}
              </p>
            )}
          </section>

          <section className="space-y-3 rounded-2xl bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-semibold text-gray-900">Rooms</h2>
              <button
                type="button"
                onClick={() => setRooms((current) => [...current, emptyRoom()])}
                className="text-xs font-semibold text-violet-600"
              >
                + Add room
              </button>
            </div>
            {rooms.map((room, index) => (
              <div
                key={index}
                className="grid grid-cols-3 gap-2 rounded-xl border border-gray-100 p-3"
              >
                <label className="block">
                  <span className="mb-1 block text-[10px] text-gray-500">Sharing</span>
                  <select
                    value={room.sharing}
                    onChange={updateRoom(index, "sharing")}
                    className="h-10 w-full rounded-lg border border-gray-200 px-2 text-sm"
                  >
                    <option value="1">1</option>
                    <option value="2">2</option>
                    <option value="3">3</option>
                    <option value="4">4</option>
                  </select>
                </label>
                <label className="block">
                  <span className="mb-1 block text-[10px] text-gray-500">Price</span>
                  <input
                    required
                    type="number"
                    min="0"
                    value={room.price}
                    onChange={updateRoom(index, "price")}
                    className="h-10 w-full rounded-lg border border-gray-200 px-2 text-sm"
                    placeholder="8000"
                  />
                </label>
                <label className="block">
                  <span className="mb-1 block text-[10px] text-gray-500">Available</span>
                  <input
                    required
                    type="number"
                    min="0"
                    value={room.availability}
                    onChange={updateRoom(index, "availability")}
                    className="h-10 w-full rounded-lg border border-gray-200 px-2 text-sm"
                  />
                </label>
                {rooms.length > 1 && (
                  <button
                    type="button"
                    onClick={() =>
                      setRooms((current) => current.filter((_, i) => i !== index))
                    }
                    className="col-span-3 text-left text-[11px] text-red-500"
                  >
                    Remove room
                  </button>
                )}
              </div>
            ))}
          </section>

          <section className="rounded-2xl bg-white p-5 shadow-sm">
            <h2 className="text-sm font-semibold text-gray-900">Photos (optional)</h2>
            <label className="mt-3 flex h-20 cursor-pointer flex-col items-center justify-center rounded-xl border border-dashed border-violet-200 bg-violet-50">
              <input
                type="file"
                accept="image/*,video/*"
                multiple
                className="hidden"
                onChange={handleFiles}
                disabled={uploading}
              />
              <p className="text-sm font-medium text-violet-700">
                {uploading ? "Uploading..." : "Upload photos or videos"}
              </p>
            </label>
            {media.length > 0 && (
              <p className="mt-2 text-xs text-gray-500">{media.length} file(s) ready</p>
            )}
          </section>

          {error && <p className="text-sm text-red-500">{error}</p>}

          <button
            type="submit"
            disabled={saving || uploading}
            className="h-11 w-full rounded-xl bg-violet-600 text-sm font-semibold text-white disabled:opacity-60"
          >
            {saving ? "Saving..." : "Save listing"}
          </button>
        </form>
      </main>
    </div>
  );
};

export default AdminAddProperty;
