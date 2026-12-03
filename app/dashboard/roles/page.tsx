
"use client";

import { useEffect, useState } from "react";
import axios from "axios";
import { ShieldCheck, Users, Loader2, Save } from "lucide-react";
import { toast } from "react-toastify";

interface Role {
  _id: string;
  name: string;
  slug: string;
  permissions: Permission[];
}

interface Permission {
  _id: string;
  name: string;
  key: string;
  module: string;
}

export default function RolesPage() {
  const [roles, setRoles] = useState<Role[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedRole, setSelectedRole] = useState<Role | null>(null);
  const [allPermissions, setAllPermissions] = useState<Permission[]>([]);
  const [selectedPermissions, setSelectedPermissions] = useState<string[]>([]);

  const fetchRoles = async () => {
    try {
      const response = await axios.get("/api/roles");

      setRoles(response.data.data);

      if (response.data.data.length > 0) {
        setSelectedRole(response.data.data[0]);

        setSelectedPermissions(
          response.data.data[0].permissions.map(
            (permission: Permission) => permission._id
          )
        );
      }
    } catch (error) {
      console.error("Fetch roles error:", error);
      toast.error("Unable to fetch roles.");
    } finally {
      setLoading(false);
    }
  };

  const fetchPermissions = async () => {
    try {
      const response = await axios.get("/api/permissions");
      setAllPermissions(response.data.data);
    } catch (error) {
      console.error("Fetch permissions error:", error);
      toast.error("Unable to fetch permissions.");
    }
  };

  const handleSavePermissions = async () => {
    if (!selectedRole) return;

    try {
      const response = await axios.put(
        `/api/roles/${selectedRole._id}`,
        {
          permissions: selectedPermissions,
        }
      );

      const updatedRole: Role = response.data.data;

      setSelectedRole(updatedRole);

      setRoles((prev) =>
        prev.map((role) =>
          role._id === updatedRole._id ? updatedRole : role
        )
      );

      setSelectedPermissions(
        updatedRole.permissions.map((permission) => permission._id)
      );

      toast.success("Permissions updated successfully.");
    } catch (error) {
      console.error("Save permissions error:", error);
      toast.error("Unable to update permissions.");
    }
  };

  // Group permissions according to their modules
  const groupedPermissions = allPermissions.reduce(
    (groups, permission) => {
      if (!groups[permission.module]) {
        groups[permission.module] = [];
      }

      groups[permission.module].push(permission);

      return groups;
    },
    {} as Record<string, Permission[]>
  );

  useEffect(() => {
    fetchRoles();
    fetchPermissions();
  }, []);

  return (
    <div className="min-h-screen bg-[#090d0b] p-6 text-white md:p-8">

      {/* Page Header */}
      <div className="mb-8">
        <div className="mb-3 flex items-center gap-3">
          <div className="rounded-xl bg-emerald-500/10 p-3">
            <ShieldCheck className="text-emerald-400" size={26} />
          </div>

          <div>
            <h1 className="text-2xl font-bold">Roles & Permissions</h1>
            <p className="text-sm text-gray-400">
              Manage roles and control access permissions.
            </p>
          </div>
        </div>
      </div>

      {/* Roles List */}
      {loading ? (
        <div className="flex items-center justify-center py-20">
          <Loader2 className="animate-spin text-emerald-400" size={32} />
        </div>
      ) : (
        <div className="grid gap-5 md:grid-cols-3">
          {roles.map((role) => (
            <div
              key={role._id}
              onClick={() => {
                setSelectedRole(role);

                setSelectedPermissions(
                  role.permissions.map((permission) => permission._id)
                );
              }}
              className={`cursor-pointer rounded-2xl border p-6 transition-all duration-200 ${
                selectedRole?._id === role._id
                  ? "border-emerald-500 bg-emerald-500/10"
                  : "border-white/10 bg-[#111815] hover:border-emerald-500/50"
              }`}
            >
              <div className="mb-4 flex items-center justify-between">
                <div className="rounded-xl bg-emerald-500/10 p-3">
                  <Users className="text-emerald-400" size={22} />
                </div>

                <span className="rounded-full bg-emerald-500/10 px-3 py-1 text-xs text-emerald-400">
                  {role.slug}
                </span>
              </div>

              <h2 className="text-xl font-semibold">{role.name}</h2>

              <p className="mt-2 text-sm text-gray-400">
                {role.permissions.length} assigned permissions
              </p>
            </div>
          ))}
        </div>
      )}

      {/* Selected Role Permissions */}
      {selectedRole && (
        <div className="mt-8 rounded-2xl border border-white/10 bg-[#111815] p-6">

          <div className="mb-6">
            <h2 className="text-xl font-bold">
              {selectedRole.name} Permissions
            </h2>

            <p className="mt-1 text-sm text-gray-400">
              Manage permissions assigned to this role.
            </p>
          </div>

          {/* Module-wise Permissions */}
          <div className="space-y-6">
            {Object.entries(groupedPermissions).map(
              ([module, permissions]) => (
                <div
                  key={module}
                  className="rounded-xl border border-white/10 bg-[#090d0b] p-5"
                >
                  <h3 className="mb-4 text-lg font-semibold capitalize text-emerald-400">
                    {module}
                  </h3>

                  <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                    {permissions.map((permission) => (
                      <label
                        key={permission._id}
                        className="flex cursor-pointer items-center gap-3 rounded-xl border border-white/10 bg-[#111815] p-4"
                      >
                        <input
                          type="checkbox"
                          checked={selectedPermissions.includes(permission._id)}
                          onChange={(event) => {
                            if (event.target.checked) {
                              setSelectedPermissions((prev) => [
                                ...prev,
                                permission._id,
                              ]);
                            } else {
                              setSelectedPermissions((prev) =>
                                prev.filter(
                                  (id) => id !== permission._id
                                )
                              );
                            }
                          }}
                          className="h-4 w-4 accent-emerald-500"
                        />

                        <div>
                          <p className="text-sm font-medium">
                            {permission.name}
                          </p>

                          <p className="text-xs text-gray-500">
                            {permission.key}
                          </p>
                        </div>
                      </label>
                    ))}
                  </div>
                </div>
              )
            )}
          </div>
        </div>
      )}

      {/* Save Permissions */}
      {selectedRole && (
        <div className="mt-6 flex justify-end">
          <button
            type="button"
            onClick={handleSavePermissions}
            className="flex items-center gap-2 rounded-xl bg-emerald-500 px-5 py-3 text-sm font-semibold text-white transition hover:bg-emerald-600"
          >
            <Save size={18} />
            Save Permissions
          </button>
        </div>
      )}
    </div>
  );
}
