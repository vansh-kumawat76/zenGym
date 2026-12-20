"use client";

import { useCallback, useEffect, useState } from "react";
import {
  MapPin,
  Building2,
  Plus,
  Search,
  Pencil,
  Trash2,
  Loader2,
  RefreshCw,
} from "lucide-react";
import { isAxiosError } from "axios";
import { toast } from "react-toastify";

import api from "@/lib/axios";
import Loading from "@/components/common/Loading";
import ErrorMessage from "@/components/common/ErrorMessage";
import DeleteConfirmation from "@/components/common/DeleteConfirmation";

type FranchiseLocation = {
  _id: string;
  city: string;
  franchiseCount: number;
  latitude: number;
  longitude: number;
};

export default function FranchiseLocationsPage() {
  const [locations, setLocations] = useState<FranchiseLocation[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");

  const [showModal, setShowModal] = useState(false);
  const [editingLocation, setEditingLocation] =
    useState<FranchiseLocation | null>(null);

  const [city, setCity] = useState("");
  const [franchiseCount, setFranchiseCount] = useState("0");
  const [saving, setSaving] = useState(false);

  const [locationToDelete, setLocationToDelete] =
    useState<FranchiseLocation | null>(null);
  const [deleteLoading, setDeleteLoading] = useState(false);
  const [latitude, setLatitude] = useState("");
  const [longitude, setLongitude] = useState("");
  const fetchLocations = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get("/api/franchise-locations");

      setLocations(response.data.locations || []);
    } catch (error) {
      if (isAxiosError(error)) {
        setError(
          error.response?.data?.message ||
            "Unable to load franchise locations.",
        );
      } else {
        setError("Something went wrong. Please try again.");
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchLocations();
  }, [fetchLocations]);

  const openAddModal = () => {
    setEditingLocation(null);
    setCity("");
    setFranchiseCount("0");
    setLatitude("");
    setLongitude("");
    setShowModal(true);
  };

  const openEditModal = (location: FranchiseLocation) => {
    setEditingLocation(location);
    setCity(location.city);
    setFranchiseCount(String(location.franchiseCount));
    setLatitude(String(location.latitude));
    setLongitude(String(location.longitude));
    setShowModal(true);
  };

  const handleSave = async () => {
    const trimmedCity = city.trim();
    const count = Number(franchiseCount);
    const lat = Number(latitude);
    const lng = Number(longitude);

    if (!trimmedCity) {
      toast.error("Please enter a city name.");
      return;
    }

    if (franchiseCount.trim() === "" || !Number.isInteger(count) || count < 0) {
      toast.error("Please enter a valid franchise count.");
      return;
    }

    if (
      latitude.trim() === "" ||
      !Number.isFinite(lat) ||
      lat < -90 ||
      lat > 90
    ) {
      toast.error("Please enter a valid latitude (-90 to 90).");
      return;
    }

    if (
      longitude.trim() === "" ||
      !Number.isFinite(lng) ||
      lng < -180 ||
      lng > 180
    ) {
      toast.error("Please enter a valid longitude (-180 to 180).");
      return;
    }

    try {
      setSaving(true);

      const payload = {
        city: trimmedCity,
        franchiseCount: count,
        latitude: lat,
        longitude: lng,
      };

      const response = editingLocation
        ? await api.put(
            `/api/franchise-locations/${editingLocation._id}`,
            payload,
          )
        : await api.post("/api/franchise-locations", payload);

      if (response.data.success) {
        toast.success(response.data.message);
        setShowModal(false);
        setEditingLocation(null);
        await fetchLocations();
      }
    } catch (error) {
      if (isAxiosError(error)) {
        toast.error(
          error.response?.data?.message || "Unable to save franchise location.",
        );
      } else {
        toast.error("Something went wrong. Please try again.");
      }
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!locationToDelete) return;

    try {
      setDeleteLoading(true);

      const response = await api.delete(
        `/api/franchise-locations/${locationToDelete._id}`,
      );

      if (response.data.success) {
        toast.success(response.data.message);
        setLocationToDelete(null);
        await fetchLocations();
      }
    } catch (error) {
      if (isAxiosError(error)) {
        toast.error(
          error.response?.data?.message ||
            "Unable to delete franchise location.",
        );
      } else {
        toast.error("Something went wrong while deleting.");
      }
    } finally {
      setDeleteLoading(false);
    }
  };

  const filteredLocations = locations.filter((location) =>
    location.city.toLowerCase().includes(search.toLowerCase().trim()),
  );

  const totalFranchises = locations.reduce(
    (total, location) => total + location.franchiseCount,
    0,
  );

  return (
    <div className="min-h-screen p-4 text-white sm:p-8">
      {/* Header */}
      <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-3xl font-bold">Franchise Locations</h1>
          <p className="mt-2 text-slate-400">
            Manage ZenGym franchises city-wise.
          </p>
        </div>

        <button
          onClick={openAddModal}
          className="flex items-center justify-center gap-2 rounded-lg bg-orange-500 px-4 py-3 font-medium transition-colors hover:bg-orange-600"
        >
          <Plus size={20} />
          Add Location
        </button>
      </div>

      {/* Statistics */}
      <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="flex items-center gap-4 rounded-xl border border-slate-800 bg-slate-900 p-5">
          <div className="rounded-xl bg-orange-500/10 p-3">
            <MapPin size={26} className="text-orange-400" />
          </div>
          <div>
            <p className="text-sm text-slate-400">Total Cities</p>
            <h2 className="text-2xl font-bold">{locations.length}</h2>
          </div>
        </div>

        <div className="flex items-center gap-4 rounded-xl border border-slate-800 bg-slate-900 p-5">
          <div className="rounded-xl bg-orange-500/10 p-3">
            <Building2 size={26} className="text-orange-400" />
          </div>
          <div>
            <p className="text-sm text-slate-400">Total Franchises</p>
            <h2 className="text-2xl font-bold">{totalFranchises}</h2>
          </div>
        </div>
      </div>

      {/* Locations Container */}
      <div className="rounded-xl border border-slate-800 bg-slate-900 p-4 sm:p-6">
        <div className="mb-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <h2 className="text-xl font-semibold">
            All Locations ({filteredLocations.length})
          </h2>

          <div className="flex items-center gap-2 rounded-lg bg-slate-800 px-4 py-2">
            <Search size={18} className="text-slate-400" />

            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search city..."
              className="w-full bg-transparent text-white outline-none"
            />

            <button
              type="button"
              onClick={fetchLocations}
              title="Refresh locations"
              className="text-slate-400 transition hover:text-white"
            >
              <RefreshCw size={17} />
            </button>
          </div>
        </div>

        {loading ? (
          <Loading />
        ) : error ? (
          <ErrorMessage message={error} onRetry={fetchLocations} />
        ) : filteredLocations.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-16 text-center">
            <MapPin size={42} className="mb-4 text-slate-500" />

            <h3 className="text-lg font-semibold">
              {search ? "No Matching Cities" : "No Franchise Locations Yet"}
            </h3>

            <p className="mt-2 text-sm text-slate-400">
              {search
                ? "Try searching with another city name."
                : "Add your first city to manage ZenGym franchises."}
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead>
                <tr className="border-b border-slate-800 text-sm text-slate-400">
                  <th className="px-4 py-4">City</th>
                  <th className="px-4 py-4">Franchise Count</th>
                  <th className="px-4 py-4 text-right">Actions</th>
                </tr>
              </thead>

              <tbody>
                {filteredLocations.map((location) => (
                  <tr
                    key={location._id}
                    className="border-b border-slate-800 transition-colors hover:bg-slate-800/50"
                  >
                    <td className="px-4 py-4">
                      <div className="flex items-center gap-3">
                        <div className="rounded-lg bg-orange-500/10 p-2">
                          <MapPin size={18} className="text-orange-400" />
                        </div>
                        <span className="font-medium">{location.city}</span>
                      </div>
                    </td>

                    <td className="px-4 py-4">
                      <span className="rounded-full bg-orange-500/10 px-3 py-1 text-sm font-semibold text-orange-400">
                        {location.franchiseCount}
                      </span>
                    </td>

                    <td className="px-4 py-4">
                      <div className="flex justify-end gap-3">
                        <button
                          onClick={() => openEditModal(location)}
                          title="Edit location"
                          className="text-blue-400 transition hover:text-blue-300"
                        >
                          <Pencil size={18} />
                        </button>

                        <button
                          onClick={() => setLocationToDelete(location)}
                          title="Delete location"
                          className="text-red-400 transition hover:text-red-300"
                        >
                          <Trash2 size={18} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Add / Edit Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4">
          <div className="w-full max-w-md rounded-2xl border border-slate-700 bg-slate-900 p-6 shadow-2xl">
            <h2 className="mb-6 text-xl font-bold">
              {editingLocation
                ? "Edit Franchise Location"
                : "Add Franchise Location"}
            </h2>

            <div className="mb-5">
              <label className="mb-2 block text-sm font-medium text-slate-300">
                City Name
              </label>

              <input
                type="text"
                value={city}
                onChange={(e) => setCity(e.target.value)}
                placeholder="Enter city name"
                className="w-full rounded-lg border border-slate-700 bg-slate-800 px-4 py-3 text-white outline-none transition focus:border-orange-500"
              />
            </div>

            <div className="mb-6">
              <label className="mb-2 block text-sm font-medium text-slate-300">
                Franchise Count
              </label>

              <input
                type="number"
                min="0"
                step="1"
                value={franchiseCount}
                onChange={(e) => setFranchiseCount(e.target.value)}
                placeholder="Enter franchise count"
                className="w-full rounded-lg border border-slate-700 bg-slate-800 px-4 py-3 text-white outline-none transition focus:border-orange-500"
              />
            </div>

            <div className="mb-5">
              <label className="mb-2 block text-sm font-medium text-slate-300">
                Latitude
              </label>

              <input
                type="number"
                step="any"
                value={latitude}
                onChange={(e) => setLatitude(e.target.value)}
                placeholder="Example: 26.9124"
                className="w-full rounded-lg border border-slate-700 bg-slate-800 px-4 py-3 text-white outline-none transition focus:border-orange-500"
              />
            </div>

            <div className="mb-6">
              <label className="mb-2 block text-sm font-medium text-slate-300">
                Longitude
              </label>

              <input
                type="number"
                step="any"
                value={longitude}
                onChange={(e) => setLongitude(e.target.value)}
                placeholder="Example: 75.7873"
                className="w-full rounded-lg border border-slate-700 bg-slate-800 px-4 py-3 text-white outline-none transition focus:border-orange-500"
              />
            </div>

            <div className="flex gap-3">
              <button
                type="button"
                onClick={() => setShowModal(false)}
                disabled={saving}
                className="flex-1 rounded-lg border border-slate-700 px-4 py-3 font-medium text-slate-300 transition hover:bg-slate-800"
              >
                Cancel
              </button>

              <button
                type="button"
                onClick={handleSave}
                disabled={saving}
                className="flex flex-1 items-center justify-center gap-2 rounded-lg bg-orange-500 px-4 py-3 font-medium text-white transition hover:bg-orange-600 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {saving ? (
                  <>
                    <Loader2 size={18} className="animate-spin" />
                    Saving...
                  </>
                ) : editingLocation ? (
                  "Update"
                ) : (
                  "Save Location"
                )}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirmation */}
      {locationToDelete && (
        <DeleteConfirmation
          isOpen={!!locationToDelete}
          title="Delete Franchise Location"
          message="Are you sure you want to delete this franchise location? This action cannot be undone."
          itemName={locationToDelete.city}
          loading={deleteLoading}
          onConfirm={handleDelete}
          onClose={() => setLocationToDelete(null)}
        />
      )}
    </div>
  );
}
