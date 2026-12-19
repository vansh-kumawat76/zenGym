
"use client";

import { useCallback, useEffect, useState } from "react";
import {
  Users,
  UserPlus,
  Search,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";

import api from "@/lib/axios";
import Loading from "@/components/common/Loading";
import ErrorMessage from "@/components/common/ErrorMessage";
import ViewModal from "@/components/common/ViewModal";

import AddUserModal from "./AddUserModal";
import EditUserModal from "./EditUserModal";
import DeleteUserModal from "./DeleteUserModal";
import ActionButtons from "@/components/common/ActionButtons";

type User = {
  _id: string;
  name: string;
  email: string;
  phone: string;
  role: string;
  createdAt?: string;
};

type Pagination = {
  currentPage: number;
  totalPages: number;
  totalRecords: number;
  limit: number;
};

export default function UsersPage() {
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");

  const [currentPage, setCurrentPage] = useState(1);

  const [pagination, setPagination] = useState<Pagination>({
    currentPage: 1,
    totalPages: 0,
    totalRecords: 0,
    limit: 10,
  });

  const [showAddModal, setShowAddModal] = useState(false);
  const [selectedUserId, setSelectedUserId] = useState<string | null>(null);
  const [viewUser, setViewUser] = useState<User | null>(null);
  const [deleteUser, setDeleteUser] = useState<User | null>(null);

  const fetchUsers = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get("/api/users", {
        params: {
          page: currentPage,
          limit: 10,
          search: search.trim(),
        },
      });

      setUsers(response.data.data || []);
      setPagination(response.data.pagination);
    } catch {
      setError("Unable to load users. Please try again.");
    } finally {
      setLoading(false);
    }
  }, [currentPage, search]);

  useEffect(() => {
    const timeout = setTimeout(() => {
      fetchUsers();
    }, search ? 400 : 0);

    return () => clearTimeout(timeout);
  }, [fetchUsers, search]);

  const handleSearch = (value: string) => {
    setSearch(value);
    setCurrentPage(1);
  };

  const getPageNumbers = () => {
    const total = pagination.totalPages;
    const start = Math.max(1, currentPage - 2);
    const end = Math.min(total, currentPage + 2);

    return Array.from(
      { length: Math.max(0, end - start + 1) },
      (_, index) => start + index
    );
  };

  const viewUserData = viewUser
    ? [
        { label: "Name", value: viewUser.name },
        { label: "Email", value: viewUser.email },
        { label: "Phone", value: viewUser.phone || "—" },
        { label: "Role", value: viewUser.role },
        {
          label: "Created At",
          value: viewUser.createdAt
            ? new Date(viewUser.createdAt).toLocaleDateString("en-IN")
            : "—",
        },
      ]
    : [];

  return (
    <div className="p-8 text-white">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-3xl font-bold">Users Management</h1>
          <p className="mt-2 text-sm text-slate-400">
            Manage all registered ZenGym users.
          </p>
        </div>

        <button
          onClick={() => setShowAddModal(true)}
          className="flex items-center justify-center gap-2 rounded-xl bg-emerald-500 px-5 py-3 font-semibold text-slate-950 hover:bg-emerald-400"
        >
          <UserPlus size={18} />
          Add User
        </button>
      </div>

      <div className="mt-8 rounded-2xl border border-slate-800 bg-slate-900 p-5">
        <div className="mb-6 flex items-center gap-3">
          <div className="rounded-xl bg-emerald-500/10 p-3">
            <Users className="text-emerald-400" size={22} />
          </div>

          <div>
            <p className="text-sm text-slate-400">Total Users</p>
            <h2 className="text-2xl font-bold">
              {pagination.totalRecords}
            </h2>
          </div>
        </div>

        <div className="relative mb-6">
          <Search
            size={18}
            className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500"
          />

          <input
            type="text"
            placeholder="Search users by name, email or phone..."
            value={search}
            onChange={(e) => handleSearch(e.target.value)}
            className="w-full rounded-xl border border-slate-700 bg-slate-950 py-3 pl-11 pr-4 text-sm text-white outline-none focus:border-emerald-500"
          />
        </div>

        {loading ? (
          <Loading />
        ) : error ? (
          <ErrorMessage message={error} onRetry={fetchUsers} />
        ) : users.length === 0 ? (
          <div className="py-12 text-center">
            <Users size={36} className="mx-auto text-slate-600" />
            <p className="mt-3 font-medium text-slate-300">
              No users found
            </p>
            <p className="mt-1 text-sm text-slate-500">
              Try another search or add a new user.
            </p>
          </div>
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-slate-800 text-slate-400">
                    <th className="px-4 py-4">Name</th>
                    <th className="px-4 py-4">Email</th>
                    <th className="px-4 py-4">Phone</th>
                    <th className="px-4 py-4">Role</th>
                    <th className="px-4 py-4">Actions</th>
                  </tr>
                </thead>

                <tbody>
                  {users.map((user) => (
                    <tr
                      key={user._id}
                      className="border-b border-slate-800/70 hover:bg-slate-800/40"
                    >
                      <td className="px-4 py-4 font-medium">
                        {user.name}
                      </td>

                      <td className="px-4 py-4 text-slate-400">
                        {user.email}
                      </td>

                      <td className="px-4 py-4 text-slate-400">
                        {user.phone || "—"}
                      </td>

                      <td className="px-4 py-4">
                        <span className="rounded-full bg-emerald-500/10 px-3 py-1 text-xs font-medium capitalize text-emerald-400">
                          {user.role}
                        </span>
                      </td>

                      <td className="px-4 py-4">
                        <ActionButtons
                          onView={() => setViewUser(user)}
                          onEdit={() => setSelectedUserId(user._id)}
                          onDelete={() => setDeleteUser(user)}
                        />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {pagination.totalPages > 1 && (
              <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-slate-800 pt-5">
                <p className="text-sm text-slate-400">
                  Page {currentPage} of {pagination.totalPages}
                  {" "}· {pagination.totalRecords} users
                </p>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    disabled={currentPage === 1}
                    onClick={() => setCurrentPage((prev) => prev - 1)}
                    className="rounded-lg border border-slate-700 p-2 text-slate-300 hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    <ChevronLeft size={18} />
                  </button>

                  {getPageNumbers().map((page) => (
                    <button
                      key={page}
                      type="button"
                      onClick={() => setCurrentPage(page)}
                      className={`h-9 min-w-9 rounded-lg px-3 text-sm ${
                        currentPage === page
                          ? "bg-emerald-500 text-white"
                          : "border border-slate-700 text-slate-300 hover:bg-slate-800"
                      }`}
                    >
                      {page}
                    </button>
                  ))}

                  <button
                    type="button"
                    disabled={currentPage === pagination.totalPages}
                    onClick={() => setCurrentPage((prev) => prev + 1)}
                    className="rounded-lg border border-slate-700 p-2 text-slate-300 hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    <ChevronRight size={18} />
                  </button>
                </div>
              </div>
            )}
          </>
        )}
      </div>

      {showAddModal && (
        <AddUserModal
          onClose={() => setShowAddModal(false)}
          onSuccess={fetchUsers}
        />
      )}

      {selectedUserId && (
        <EditUserModal
          userId={selectedUserId}
          onClose={() => setSelectedUserId(null)}
          onSuccess={fetchUsers}
        />
      )}

      {deleteUser && (
        <DeleteUserModal
          userId={deleteUser._id}
          userName={deleteUser.name}
          onClose={() => setDeleteUser(null)}
          onSuccess={fetchUsers}
        />
      )}

      <ViewModal
        isOpen={!!viewUser}
        title="User Details"
        data={viewUserData}
        onClose={() => setViewUser(null)}
      />
    </div>
  );
}
