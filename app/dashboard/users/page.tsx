
"use client";

import { useCallback, useEffect, useState } from "react";
import {
  Users,
  UserPlus,
  Search,
  Pencil,
  Trash2,
  Eye,
} from "lucide-react";

import api from "@/lib/axios";
import Loading from "@/components/common/Loading";
import ErrorMessage from "@/components/common/ErrorMessage";
import ViewModal from "@/components/common/ViewModal";

import AddUserModal from "./AddUserModal";
import EditUserModal from "./EditUserModal";
import DeleteUserModal from "./DeleteUserModal";

type User = {
  _id: string;
  name: string;
  email: string;
  phone: string;
  role: string;
  createdAt?: string;
};

export default function UsersPage() {
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");

  const [showAddModal, setShowAddModal] = useState(false);
  const [selectedUserId, setSelectedUserId] = useState<string | null>(null);
  const [viewUser, setViewUser] = useState<User | null>(null);
  const [deleteUser, setDeleteUser] = useState<User | null>(null);

  const fetchUsers = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get("/api/users");
      setUsers(response.data.data);
    } catch {
      setError("Unable to load users. Please try again.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchUsers();
  }, [fetchUsers]);

  const filteredUsers = users.filter((user) =>
    `${user.name} ${user.email} ${user.phone}`
      .toLowerCase()
      .includes(search.toLowerCase())
  );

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
            <h2 className="text-2xl font-bold">{users.length}</h2>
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
            onChange={(e) => setSearch(e.target.value)}
            className="w-full rounded-xl border border-slate-700 bg-slate-950 py-3 pl-11 pr-4 text-sm text-white outline-none focus:border-emerald-500"
          />
        </div>

        {loading ? (
          <Loading />
        ) : error ? (
          <ErrorMessage message={error} onRetry={fetchUsers} />
        ) : filteredUsers.length === 0 ? (
          <div className="py-12 text-center">
            <Users size={36} className="mx-auto text-slate-600" />
            <p className="mt-3 font-medium text-slate-300">No users found</p>
            <p className="mt-1 text-sm text-slate-500">
              Try another search or add a new user.
            </p>
          </div>
        ) : (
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
                {filteredUsers.map((user) => (
                  <tr
                    key={user._id}
                    className="border-b border-slate-800/70 hover:bg-slate-800/40"
                  >
                    <td className="px-4 py-4 font-medium">{user.name}</td>
                    <td className="px-4 py-4 text-slate-400">{user.email}</td>
                    <td className="px-4 py-4 text-slate-400">
                      {user.phone || "—"}
                    </td>
                    <td className="px-4 py-4">
                      <span className="rounded-full bg-emerald-500/10 px-3 py-1 text-xs font-medium capitalize text-emerald-400">
                        {user.role}
                      </span>
                    </td>

                    <td className="px-4 py-4">
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => setViewUser(user)}
                          className="flex items-center gap-2 rounded-lg border border-slate-700 px-3 py-2 text-sm text-sky-400 hover:bg-sky-500/10"
                        >
                          <Eye size={15} />
                          View
                        </button>

                        <button
                          onClick={() => setSelectedUserId(user._id)}
                          className="flex items-center gap-2 rounded-lg border border-slate-700 px-3 py-2 text-sm text-emerald-400 hover:bg-emerald-500/10"
                        >
                          <Pencil size={15} />
                          Edit
                        </button>

                        <button
                          onClick={() => setDeleteUser(user)}
                          className="flex items-center gap-2 rounded-lg border border-red-500/30 px-3 py-2 text-sm text-red-400 hover:bg-red-500/10"
                        >
                          <Trash2 size={15} />
                          Delete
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
