
"use client";

import { useCallback, useEffect, useState } from "react";
import { Mail, Search, ChevronLeft, ChevronRight } from "lucide-react";
import { isAxiosError } from "axios";
import { toast } from "react-toastify";

import api from "@/lib/axios";
import Loading from "@/components/common/Loading";
import ErrorMessage from "@/components/common/ErrorMessage";
import ActionButtons from "@/components/common/ActionButtons";
import ViewModal from "@/components/common/ViewModal";
import DeleteConfirmation from "@/components/common/DeleteConfirmation";

type Contact = {
  _id: string;
  name: string;
  email: string;
  subject: string;
  message: string;
  status: "new" | "read" | "replied";
  createdAt: string;
};

type Pagination = {
  currentPage: number;
  totalPages: number;
  totalRecords: number;
  limit: number;
};

export default function ContactsPage() {
  const [contacts, setContacts] = useState<Contact[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");

  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState<Pagination>({
    currentPage: 1,
    totalPages: 0,
    totalRecords: 0,
    limit: 10,
  });

  const [viewingContact, setViewingContact] =
    useState<Contact | null>(null);

  const [contactToDelete, setContactToDelete] =
    useState<Contact | null>(null);

  const [deleteLoading, setDeleteLoading] = useState(false);

  // Fetch Contact Messages
  const fetchContacts = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get("/api/contacts", {
        params: {
          page,
          limit: 10,
          search: search.trim(),
          status: statusFilter,
        },
      });

      setContacts(response.data.data);
      setPagination(response.data.pagination);
    } catch (error) {
      if (isAxiosError(error)) {
        setError(
          error.response?.data?.message ||
            "We couldn't load contact messages. Please try again."
        );
      } else {
        setError("Something went wrong while loading contact messages.");
      }
    } finally {
      setLoading(false);
    }
  }, [page, search, statusFilter]);

  useEffect(() => {
    fetchContacts();
  }, [fetchContacts]);

  // Update Contact Status
  const handleStatusChange = async (
    contactId: string,
    status: "read" | "replied"
  ) => {
    try {
      const response = await api.patch(`/api/contacts/${contactId}`, {
        status,
      });

      if (response.data.success) {
        toast.success("Contact status updated successfully.");
        await fetchContacts();
      }
    } catch (error) {
      if (isAxiosError(error)) {
        toast.error(
          error.response?.data?.message ||
            "Unable to update contact status."
        );
      } else {
        toast.error("Something went wrong while updating contact status.");
      }
    }
  };

  // Delete Contact Message
  const handleDeleteContact = async () => {
    if (!contactToDelete) return;

    try {
      setDeleteLoading(true);

      const response = await api.delete(
        `/api/contacts/${contactToDelete._id}`
      );

      if (response.data.success) {
        toast.success("Contact message deleted successfully.");

        setContactToDelete(null);
        setViewingContact(null);

        // Previous page par jao agar current page ka last record delete hua
        if (contacts.length === 1 && page > 1) {
          setPage((prev) => prev - 1);
        } else {
          await fetchContacts();
        }
      }
    } catch (error) {
      if (isAxiosError(error)) {
        toast.error(
          error.response?.data?.message ||
            "Unable to delete contact message."
        );
      } else {
        toast.error("Something went wrong while deleting the message.");
      }
    } finally {
      setDeleteLoading(false);
    }
  };

  // Format Date
  const formatDate = (date: string) => {
    if (!date) return "N/A";

    return new Date(date).toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  // Search and Filter
  const handleSearchChange = (value: string) => {
    setSearch(value);
    setPage(1);
  };

  const handleStatusFilterChange = (value: string) => {
    setStatusFilter(value);
    setPage(1);
  };

  return (
    <div className="min-h-screen p-8 text-white">
      {/* Page Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold">Contact Messages</h1>
        <p className="mt-2 text-slate-400">
          Manage messages received from your website visitors.
        </p>
      </div>

      {/* Contact Container */}
      <div className="rounded-xl border border-slate-800 bg-slate-900 p-6">
        {/* Search and Filters */}
        <div className="mb-6 flex flex-col justify-between gap-4 lg:flex-row">
          <h2 className="text-xl font-semibold">
            All Messages ({pagination.totalRecords})
          </h2>

          <div className="flex flex-col gap-3 sm:flex-row">
            <div className="flex items-center gap-2 rounded-lg bg-slate-800 px-4 py-2">
              <Search size={18} className="text-slate-400" />
              <input
                type="text"
                value={search}
                onChange={(e) => handleSearchChange(e.target.value)}
                placeholder="Search messages..."
                className="w-full bg-transparent text-white outline-none"
              />
            </div>

            <select
              value={statusFilter}
              onChange={(e) => handleStatusFilterChange(e.target.value)}
              className="rounded-lg border border-slate-700 bg-slate-800 px-4 py-2 text-white outline-none"
            >
              <option value="all">All Status</option>
              <option value="new">New</option>
              <option value="read">Read</option>
              <option value="replied">Replied</option>
            </select>
          </div>
        </div>

        {/* Loading, Error and Contacts */}
        {loading ? (
          <Loading />
        ) : error ? (
          <ErrorMessage message={error} onRetry={fetchContacts} />
        ) : contacts.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-16 text-center">
            <Mail size={40} className="mb-4 text-slate-400" />
            <h3 className="text-lg font-semibold">
              {search || statusFilter !== "all"
                ? "No Matching Messages"
                : "No Contact Messages Yet"}
            </h3>
            <p className="mt-2 text-sm text-slate-400">
              {search || statusFilter !== "all"
                ? "Try a different search or status filter."
                : "Messages submitted through your contact form will appear here."}
            </p>
          </div>
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead>
                  <tr className="border-b border-slate-800 text-sm text-slate-400">
                    <th className="px-3 py-4">Name</th>
                    <th className="px-3 py-4">Email</th>
                    <th className="px-3 py-4">Subject</th>
                    <th className="px-3 py-4">Date</th>
                    <th className="px-3 py-4">Status</th>
                    <th className="px-3 py-4 text-right">Actions</th>
                  </tr>
                </thead>

                <tbody>
                  {contacts.map((contact) => (
                    <tr
                      key={contact._id}
                      className="border-b border-slate-800 transition-colors hover:bg-slate-800/50"
                    >
                      <td className="px-3 py-4 font-medium">
                        {contact.name}
                      </td>

                      <td className="px-3 py-4 text-slate-300">
                        {contact.email}
                      </td>

                      <td className="px-3 py-4 text-slate-300">
                        {contact.subject}
                      </td>

                      <td className="px-3 py-4 text-slate-300">
                        {formatDate(contact.createdAt)}
                      </td>

                      <td className="px-3 py-4">
                        <select
                          value={contact.status}
                          onChange={(e) =>
                            handleStatusChange(
                              contact._id,
                              e.target.value as "read" | "replied"
                            )
                          }
                          className={`rounded-lg border border-slate-700 bg-slate-800 px-3 py-2 text-xs outline-none ${
                            contact.status === "new"
                              ? "text-yellow-400"
                              : contact.status === "read"
                              ? "text-blue-400"
                              : "text-emerald-400"
                          }`}
                        >
                          <option value="new">New</option>
                          <option value="read">Read</option>
                          <option value="replied">Replied</option>
                        </select>
                      </td>

                      <td className="px-3 py-4">
                        <div className="flex justify-end">
                          <ActionButtons
                            onView={() => setViewingContact(contact)}
                            onDelete={() => setContactToDelete(contact)}
                          />
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Pagination */}
            <div className="mt-6 flex flex-col items-center justify-between gap-4 border-t border-slate-800 pt-5 sm:flex-row">
              <p className="text-sm text-slate-400">
                Showing{" "}
                <span className="font-medium text-white">
                  {(page - 1) * pagination.limit + 1}
                </span>
                {" "}to{" "}
                <span className="font-medium text-white">
                  {Math.min(
                    page * pagination.limit,
                    pagination.totalRecords
                  )}
                </span>
                {" "}of{" "}
                <span className="font-medium text-white">
                  {pagination.totalRecords}
                </span>
                {" "}messages
              </p>

              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => setPage((prev) => prev - 1)}
                  disabled={page <= 1 || loading}
                  className="flex items-center gap-2 rounded-lg border border-slate-700 px-4 py-2 text-sm transition-colors hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <ChevronLeft size={16} />
                  Previous
                </button>

                <span className="text-sm text-slate-300">
                  Page {pagination.currentPage} of{" "}
                  {Math.max(1, pagination.totalPages)}
                </span>

                <button
                  type="button"
                  onClick={() => setPage((prev) => prev + 1)}
                  disabled={page >= pagination.totalPages || loading}
                  className="flex items-center gap-2 rounded-lg border border-slate-700 px-4 py-2 text-sm transition-colors hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  Next
                  <ChevronRight size={16} />
                </button>
              </div>
            </div>
          </>
        )}
      </div>

      {/* View Contact Modal */}
      {viewingContact && (
        <ViewModal
          isOpen={!!viewingContact}
          title="Contact Message Details"
          onClose={() => setViewingContact(null)}
          data={[
            { label: "Name", value: viewingContact.name },
            { label: "Email", value: viewingContact.email },
            { label: "Subject", value: viewingContact.subject },
            { label: "Message", value: viewingContact.message },
            { label: "Status", value: viewingContact.status },
            {
              label: "Received On",
              value: formatDate(viewingContact.createdAt),
            },
          ]}
        />
      )}

      {/* Delete Confirmation */}
      {contactToDelete && (
        <DeleteConfirmation
          isOpen={!!contactToDelete}
          title="Delete Contact Message"
          message="Are you sure you want to delete this contact message? This action cannot be undone."
          itemName={contactToDelete.name}
          loading={deleteLoading}
          onConfirm={handleDeleteContact}
          onClose={() => setContactToDelete(null)}
        />
      )}
    </div>
  );
}
