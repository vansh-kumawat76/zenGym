
"use client";

import { FormEvent, useEffect, useRef, useState } from "react";
import {
  CalendarCheck,
  Search,
  RefreshCw,
  Clock,
  Users,
  CheckCircle,
  XCircle,
  AlertCircle,
  Plus,
  ScanLine,
  X,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import { isAxiosError } from "axios";
import api from "@/lib/axios";
import Loading from "@/components/common/Loading";
import ErrorMessage from "@/components/common/ErrorMessage";
import AddEditModal from "@/components/common/AddEditModal";
import ViewModal from "@/components/common/ViewModal";
import DeleteConfirmation from "@/components/common/DeleteConfirmation";
import ActionButtons from "@/components/common/ActionButtons";
import { toast } from "react-toastify";
import AddAttendanceModal from "./AddAttendanceModal";

type Attendance = {
  _id: string;
  memberId: {
    _id: string;
    userId: {
      name: string;
      email: string;
      phone: string;
    } | null;
  } | null;
  date: string;
  checkIn?: string;
  checkOut?: string;
  status: "present" | "absent" | "late";
};

type EditFormErrors = {
  checkIn?: string;
  checkOut?: string;
  status?: string;
};

type Pagination = {
  currentPage: number;
  totalPages: number;
  totalRecords: number;
  limit: number;
};

export default function AttendancePage() {
  const [attendance, setAttendance] = useState<Attendance[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [search, setSearch] = useState("");
  const [filterDate, setFilterDate] = useState("");
  const [filterStatus, setFilterStatus] = useState("all");

  const [currentPage, setCurrentPage] = useState(1);
  const [pagination, setPagination] = useState<Pagination>({
    currentPage: 1,
    totalPages: 1,
    totalRecords: 0,
    limit: 10,
  });

  const [showAddModal, setShowAddModal] = useState(false);
  const [selectedAttendance, setSelectedAttendance] =
    useState<Attendance | null>(null);

  const [showViewModal, setShowViewModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);

  const [scannerOpen, setScannerOpen] = useState(false);
  const [scannerStarting, setScannerStarting] = useState(false);

  const scannerRef = useRef<any>(null);
  const scanLockedRef = useRef(false);

  const [editForm, setEditForm] = useState({
    checkIn: "",
    checkOut: "",
    status: "present",
  });

  const [editErrors, setEditErrors] = useState<EditFormErrors>({});
  const [submitting, setSubmitting] = useState(false);
  const [deleting, setDeleting] = useState(false);

  // Fetch Attendance with Pagination and Filters
  const fetchAttendance = async (page = currentPage) => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get("/api/attendance", {
        params: {
          page,
          limit: 10,
          search: search.trim(),
          date: filterDate,
          status: filterStatus,
        },
      });

      const records = response.data.data || [];
      const pageInfo = response.data.pagination;

      setAttendance(records);

      setPagination(
        pageInfo || {
          currentPage: page,
          totalPages: 1,
          totalRecords: records.length,
          limit: 10,
        }
      );

      // If the last record on a page was deleted,
      // automatically go to the previous page.
      if (
        records.length === 0 &&
        page > 1 &&
        pageInfo?.totalRecords > 0
      ) {
        setCurrentPage(page - 1);
      }
    } catch (error) {
      setError("Unable to fetch attendance records.");

      if (isAxiosError(error)) {
        toast.error(
          error.response?.data?.message ||
            "Unable to fetch attendance records."
        );
      } else {
        toast.error("Something went wrong while fetching attendance.");
      }
    } finally {
      setLoading(false);
    }
  };

  // Fetch whenever page or filters change
  useEffect(() => {
    const timer = setTimeout(() => {
      fetchAttendance(currentPage);
    }, 350);

    return () => clearTimeout(timer);
  }, [currentPage, search, filterDate, filterStatus]);

  // Handle QR Scan
  const handleQrScan = async (qrCodeId: string) => {
    if (scanLockedRef.current) return;

    scanLockedRef.current = true;

    try {
      const response = await api.post("/api/attendance/qr", {
        qrCodeId,
      });

      toast.success(
        response.data.message || "Attendance marked successfully!"
      );

      setScannerOpen(false);
      await fetchAttendance(currentPage);
    } catch (error) {
      if (isAxiosError(error)) {
        toast.error(
          error.response?.data?.message ||
            "Unable to mark attendance."
        );
      } else {
        toast.error("Something went wrong while scanning QR.");
      }
    } finally {
      scanLockedRef.current = false;
    }
  };

  // QR Scanner Camera Lifecycle
  useEffect(() => {
    if (!scannerOpen) return;

    let isMounted = true;
    let scanner: any = null;

    const startScanner = async () => {
      try {
        setScannerStarting(true);

        const { Html5Qrcode } = await import("html5-qrcode");

        if (!isMounted) return;

        scanner = new Html5Qrcode("member-qr-reader");
        scannerRef.current = scanner;

        await scanner.start(
          { facingMode: "environment" },
          {
            fps: 10,
            qrbox: { width: 250, height: 250 },
          },
          async (decodedText: string) => {
            await handleQrScan(decodedText);
          },
          () => {}
        );
      } catch (error) {
        console.error("QR Scanner Error:", error);

        if (isMounted) {
          toast.error(
            "Unable to access camera. Please allow camera permission."
          );
          setScannerOpen(false);
        }
      } finally {
        if (isMounted) {
          setScannerStarting(false);
        }
      }
    };

    startScanner();

    return () => {
      isMounted = false;

      if (scanner) {
        const stopScanner = async () => {
          try {
            if (scanner.isScanning) {
              await scanner.stop();
            }

            scanner.clear();
          } catch (error) {
            console.error("Scanner cleanup error:", error);
          }
        };

        stopScanner();
      }

      scannerRef.current = null;
    };
  }, [scannerOpen]);

  // Statistics for currently loaded page
  const presentCount = attendance.filter(
    (item) => item.status === "present"
  ).length;

  const absentCount = attendance.filter(
    (item) => item.status === "absent"
  ).length;

  const lateCount = attendance.filter(
    (item) => item.status === "late"
  ).length;

  const formatTime = (value?: string) => {
    if (!value) return "—";

    return new Date(value).toLocaleTimeString("en-IN", {
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const formatDate = (value: string) => {
    return new Date(value).toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  const getInputTime = (value?: string) => {
    if (!value) return "";

    const date = new Date(value);

    if (Number.isNaN(date.getTime())) return "";

    const hours = String(date.getHours()).padStart(2, "0");
    const minutes = String(date.getMinutes()).padStart(2, "0");

    return `${hours}:${minutes}`;
  };

  const statusStyle = (status: string) => {
    switch (status) {
      case "present":
        return "bg-emerald-500/10 text-emerald-400 border-emerald-500/20";
      case "absent":
        return "bg-red-500/10 text-red-400 border-red-500/20";
      case "late":
        return "bg-amber-500/10 text-amber-400 border-amber-500/20";
      default:
        return "bg-gray-500/10 text-gray-400 border-gray-500/20";
    }
  };

  // Validate Edit Attendance Form
  const validateEditForm = (form: typeof editForm) => {
    const errors: EditFormErrors = {};

    if (!form.checkIn && form.status !== "absent") {
      errors.checkIn = "Check-in time is required.";
    }

    if (form.checkOut && !form.checkIn) {
      errors.checkOut = "Please select check-in time first.";
    } else if (
      form.checkIn &&
      form.checkOut &&
      form.checkOut <= form.checkIn
    ) {
      errors.checkOut = "Check-out must be later than check-in.";
    }

    if (!["present", "absent", "late"].includes(form.status)) {
      errors.status = "Please select a valid attendance status.";
    }

    return errors;
  };

  // Handle Edit Form Changes
  const handleEditChange = (
    field: keyof typeof editForm,
    value: string
  ) => {
    const updatedForm = {
      ...editForm,
      [field]: value,
    };

    setEditForm(updatedForm);

    const errors = validateEditForm(updatedForm);

    setEditErrors((prev) => ({
      ...prev,
      [field]: errors[field],
      ...(field === "checkIn" || field === "checkOut"
        ? {
            checkIn: errors.checkIn,
            checkOut: errors.checkOut,
          }
        : {}),
    }));
  };

  // Validate Field on Blur
  const handleEditBlur = (field: keyof typeof editForm) => {
    const errors = validateEditForm(editForm);

    setEditErrors((prev) => ({
      ...prev,
      [field]: errors[field],
      ...(field === "checkIn" || field === "checkOut"
        ? {
            checkIn: errors.checkIn,
            checkOut: errors.checkOut,
          }
        : {}),
    }));
  };

  // View Attendance
  const handleView = (item: Attendance) => {
    setSelectedAttendance(item);
    setShowViewModal(true);
  };

  // Open Edit Modal
  const handleEdit = (item: Attendance) => {
    setSelectedAttendance(item);

    setEditForm({
      checkIn: getInputTime(item.checkIn),
      checkOut: getInputTime(item.checkOut),
      status: item.status,
    });

    setEditErrors({});
    setShowEditModal(true);
  };

  // Update Attendance
  const handleUpdate = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (!selectedAttendance) return;

    const validationErrors = validateEditForm(editForm);
    setEditErrors(validationErrors);

    if (Object.keys(validationErrors).length > 0) {
      return;
    }

    try {
      setSubmitting(true);

      const attendanceDate = new Date(selectedAttendance.date);
      const dateString = [
        attendanceDate.getFullYear(),
        String(attendanceDate.getMonth() + 1).padStart(2, "0"),
        String(attendanceDate.getDate()).padStart(2, "0"),
      ].join("-");

      const checkIn = editForm.checkIn
        ? new Date(
            `${dateString}T${editForm.checkIn}:00`
          ).toISOString()
        : null;

      const checkOut = editForm.checkOut
        ? new Date(
            `${dateString}T${editForm.checkOut}:00`
          ).toISOString()
        : null;

      const response = await api.put(
        `/api/attendance/${selectedAttendance._id}`,
        {
          checkIn,
          checkOut,
          status: editForm.status,
        }
      );

      if (response.data.success) {
        toast.success("Attendance updated successfully.");

        setShowEditModal(false);
        setSelectedAttendance(null);
        setEditErrors({});

        await fetchAttendance(currentPage);
      } else {
        toast.error(
          response.data.message || "Unable to update attendance."
        );
      }
    } catch (error) {
      if (isAxiosError(error)) {
        toast.error(
          error.response?.data?.message ||
            "Unable to update attendance."
        );
      } else {
        toast.error("Something went wrong while updating attendance.");
      }
    } finally {
      setSubmitting(false);
    }
  };

  // Open Delete Modal
  const handleDelete = (item: Attendance) => {
    setSelectedAttendance(item);
    setShowDeleteModal(true);
  };

  // Delete Attendance
  const confirmDelete = async () => {
    if (!selectedAttendance) return;

    try {
      setDeleting(true);

      const response = await api.delete(
        `/api/attendance/${selectedAttendance._id}`
      );

      if (response.data.success) {
        toast.success("Attendance deleted successfully.");

        setShowDeleteModal(false);
        setSelectedAttendance(null);

        await fetchAttendance(currentPage);
      } else {
        toast.error(
          response.data.message || "Unable to delete attendance."
        );
      }
    } catch (error) {
      if (isAxiosError(error)) {
        toast.error(
          error.response?.data?.message ||
            "Unable to delete attendance."
        );
      } else {
        toast.error("Something went wrong while deleting attendance.");
      }
    } finally {
      setDeleting(false);
    }
  };

  if (loading) return <Loading />;

  if (error) {
    return <ErrorMessage message={error} />;
  }

  return (
    <div className="space-y-7 p-4 text-white md:p-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3">
          <div className="rounded-xl bg-emerald-500/10 p-3 text-emerald-400">
            <CalendarCheck size={25} />
          </div>

          <div>
            <h1 className="text-2xl font-bold">
              Attendance Management
            </h1>
            <p className="mt-1 text-sm text-gray-400">
              Manage and monitor member attendance.
            </p>
          </div>
        </div>

        <div className="flex flex-col gap-3 sm:flex-row">
          <button
            onClick={() => {
              scanLockedRef.current = false;
              setScannerOpen(true);
            }}
            className="flex items-center justify-center gap-2 rounded-xl border border-blue-500/30 bg-blue-500/10 px-4 py-3 text-sm font-medium text-blue-400 transition hover:bg-blue-500/20"
          >
            <ScanLine size={18} />
            Scan Member QR
          </button>

          <button
            onClick={() => setShowAddModal(true)}
            className="flex items-center justify-center gap-2 rounded-xl bg-emerald-500 px-4 py-3 text-sm font-medium text-white transition hover:bg-emerald-600"
          >
            <Plus size={18} />
            Add Attendance
          </button>

          <button
            onClick={() => fetchAttendance(currentPage)}
            className="flex items-center justify-center gap-2 rounded-xl border border-white/10 bg-[#151f30] px-4 py-3 text-sm font-medium transition hover:bg-[#1d2a3e]"
          >
            <RefreshCw size={16} />
            Refresh
          </button>
        </div>
      </div>

      {/* QR Scanner Modal */}
      {scannerOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm">
          <div className="w-full max-w-lg rounded-2xl border border-white/10 bg-[#111b2b] p-5 shadow-2xl">
            <div className="mb-5 flex items-center justify-between">
              <div>
                <h2 className="text-xl font-bold">
                  Scan Member QR Code
                </h2>
                <p className="mt-1 text-sm text-gray-400">
                  Ask the member to show their QR code.
                </p>
              </div>

              <button
                onClick={() => setScannerOpen(false)}
                className="rounded-lg p-2 text-gray-400 transition hover:bg-white/10 hover:text-white"
                aria-label="Close scanner"
              >
                <X size={22} />
              </button>
            </div>

            <div className="overflow-hidden rounded-xl border border-white/10 bg-black p-2">
              <div id="member-qr-reader" className="w-full" />
            </div>

            {scannerStarting && (
              <p className="mt-4 text-center text-sm text-blue-400">
                Starting camera...
              </p>
            )}

            <p className="mt-4 text-center text-xs text-gray-400">
              Position the member QR code inside the scanning frame.
            </p>

            <button
              onClick={() => setScannerOpen(false)}
              className="mt-5 w-full rounded-xl border border-white/10 bg-[#1d2a3e] px-4 py-3 text-sm font-medium transition hover:bg-[#26364d]"
            >
              Close Scanner
            </button>
          </div>
        </div>
      )}

      {/* Statistics */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div className="rounded-2xl border border-white/10 bg-[#111b2b] p-5">
          <div className="flex items-center justify-between">
            <p className="text-sm text-gray-400">Total Records</p>
            <Users className="text-blue-400" size={22} />
          </div>
          <h2 className="mt-4 text-3xl font-bold">
            {pagination.totalRecords}
          </h2>
        </div>

        <div className="rounded-2xl border border-white/10 bg-[#111b2b] p-5">
          <div className="flex items-center justify-between">
            <p className="text-sm text-gray-400">Present (This Page)</p>
            <CheckCircle className="text-emerald-400" size={22} />
          </div>
          <h2 className="mt-4 text-3xl font-bold text-emerald-400">
            {presentCount}
          </h2>
        </div>

        <div className="rounded-2xl border border-white/10 bg-[#111b2b] p-5">
          <div className="flex items-center justify-between">
            <p className="text-sm text-gray-400">Absent (This Page)</p>
            <XCircle className="text-red-400" size={22} />
          </div>
          <h2 className="mt-4 text-3xl font-bold text-red-400">
            {absentCount}
          </h2>
        </div>

        <div className="rounded-2xl border border-white/10 bg-[#111b2b] p-5">
          <div className="flex items-center justify-between">
            <p className="text-sm text-gray-400">Late (This Page)</p>
            <AlertCircle className="text-amber-400" size={22} />
          </div>
          <h2 className="mt-4 text-3xl font-bold text-amber-400">
            {lateCount}
          </h2>
        </div>
      </div>

      {/* Filters */}
      <div className="rounded-2xl border border-white/10 bg-[#111b2b] p-5">
        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          <div className="relative">
            <Search
              size={18}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500"
            />
            <input
              type="text"
              placeholder="Search member name or email..."
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setCurrentPage(1);
              }}
              className="w-full rounded-xl border border-white/10 bg-[#0b1422] py-3 pl-10 pr-4 text-sm outline-none transition focus:border-emerald-500"
            />
          </div>

          <input
            type="date"
            value={filterDate}
            onChange={(e) => {
              setFilterDate(e.target.value);
              setCurrentPage(1);
            }}
            className="rounded-xl border border-white/10 bg-[#0b1422] px-4 py-3 text-sm text-gray-300 outline-none focus:border-emerald-500"
          />

          <select
            value={filterStatus}
            onChange={(e) => {
              setFilterStatus(e.target.value);
              setCurrentPage(1);
            }}
            className="rounded-xl border border-white/10 bg-[#0b1422] px-4 py-3 text-sm text-gray-300 outline-none focus:border-emerald-500"
          >
            <option value="all">All Status</option>
            <option value="present">Present</option>
            <option value="absent">Absent</option>
            <option value="late">Late</option>
          </select>
        </div>
      </div>

      {/* Attendance Table */}
      <div className="overflow-hidden rounded-2xl border border-white/10 bg-[#111b2b]">
        <div className="flex items-center justify-between border-b border-white/10 p-5">
          <div>
            <h2 className="font-semibold">Attendance Records</h2>
            <p className="mt-1 text-xs text-gray-400">
              {pagination.totalRecords} records found
            </p>
          </div>
          <Clock size={20} className="text-emerald-400" />
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[1000px] text-left text-sm">
            <thead className="bg-[#0b1422] text-gray-400">
              <tr>
                <th className="px-5 py-4 font-medium">Member</th>
                <th className="px-5 py-4 font-medium">Date</th>
                <th className="px-5 py-4 font-medium">Check In</th>
                <th className="px-5 py-4 font-medium">Check Out</th>
                <th className="px-5 py-4 font-medium">Status</th>
                <th className="px-5 py-4 font-medium">Actions</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-white/5">
              {attendance.length > 0 ? (
                attendance.map((item) => (
                  <tr
                    key={item._id}
                    className="transition hover:bg-white/[0.02]"
                  >
                    <td className="px-5 py-4">
                      <p className="font-medium">
                        {item.memberId?.userId?.name || "Unknown Member"}
                      </p>
                      <p className="mt-1 text-xs text-gray-500">
                        {item.memberId?.userId?.email || "—"}
                      </p>
                    </td>

                    <td className="px-5 py-4 text-gray-300">
                      {formatDate(item.date)}
                    </td>

                    <td className="px-5 py-4 text-gray-300">
                      {formatTime(item.checkIn)}
                    </td>

                    <td className="px-5 py-4 text-gray-300">
                      {formatTime(item.checkOut)}
                    </td>

                    <td className="px-5 py-4">
                      <span
                        className={`rounded-full border px-3 py-1 text-xs font-medium capitalize ${statusStyle(item.status)}`}
                      >
                        {item.status}
                      </span>
                    </td>

                    <td className="px-5 py-4">
                      <ActionButtons
                        onView={() => handleView(item)}
                        onEdit={() => handleEdit(item)}
                        onDelete={() => handleDelete(item)}
                      />
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={6} className="px-5 py-12 text-center">
                    <CalendarCheck
                      size={35}
                      className="mx-auto mb-3 text-gray-600"
                    />
                    <p className="font-medium text-gray-300">
                      No attendance records found
                    </p>
                    <p className="mt-1 text-xs text-gray-500">
                      Try changing your search or filters.
                    </p>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        {pagination.totalPages > 1 && (
          <div className="flex flex-col gap-4 border-t border-white/10 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-sm text-gray-400">
              Page{" "}
              <span className="font-semibold text-white">
                {pagination.currentPage}
              </span>{" "}
              of{" "}
              <span className="font-semibold text-white">
                {pagination.totalPages}
              </span>
              {" "}· {pagination.totalRecords} records
            </p>

            <div className="flex flex-wrap items-center gap-2">
              <button
                onClick={() =>
                  setCurrentPage((prev) => Math.max(1, prev - 1))
                }
                disabled={currentPage === 1 || loading}
                className="flex items-center gap-1 rounded-lg border border-white/10 bg-[#0b1422] px-3 py-2 text-sm text-gray-300 transition hover:bg-[#1d2a3e] disabled:cursor-not-allowed disabled:opacity-40"
              >
                <ChevronLeft size={16} />
                Previous
              </button>

              {Array.from(
                { length: pagination.totalPages },
                (_, index) => index + 1
              ).map((page) => (
                <button
                  key={page}
                  onClick={() => setCurrentPage(page)}
                  disabled={loading}
                  className={`h-9 min-w-9 rounded-lg px-3 text-sm font-medium transition ${
                    currentPage === page
                      ? "bg-emerald-500 text-white"
                      : "border border-white/10 bg-[#0b1422] text-gray-300 hover:bg-[#1d2a3e]"
                  }`}
                >
                  {page}
                </button>
              ))}

              <button
                onClick={() =>
                  setCurrentPage((prev) =>
                    Math.min(pagination.totalPages, prev + 1)
                  )
                }
                disabled={
                  currentPage >= pagination.totalPages || loading
                }
                className="flex items-center gap-1 rounded-lg border border-white/10 bg-[#0b1422] px-3 py-2 text-sm text-gray-300 transition hover:bg-[#1d2a3e] disabled:cursor-not-allowed disabled:opacity-40"
              >
                Next
                <ChevronRight size={16} />
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Add Attendance */}
      {showAddModal && (
        <AddAttendanceModal
          onClose={() => setShowAddModal(false)}
          onSuccess={() => {
            setShowAddModal(false);
            setCurrentPage(1);
            fetchAttendance(1);
          }}
        />
      )}

      {/* View Attendance */}
      {selectedAttendance && (
        <ViewModal
          isOpen={showViewModal}
          title="Attendance Details"
          onClose={() => {
            setShowViewModal(false);
            setSelectedAttendance(null);
          }}
          data={[
            {
              label: "Member",
              value:
                selectedAttendance.memberId?.userId?.name ||
                "Unknown Member",
            },
            {
              label: "Email",
              value: selectedAttendance.memberId?.userId?.email || "—",
            },
            {
              label: "Phone",
              value: selectedAttendance.memberId?.userId?.phone || "—",
            },
            {
              label: "Date",
              value: formatDate(selectedAttendance.date),
            },
            {
              label: "Check In",
              value: formatTime(selectedAttendance.checkIn),
            },
            {
              label: "Check Out",
              value: formatTime(selectedAttendance.checkOut),
            },
            {
              label: "Status",
              value: selectedAttendance.status.toUpperCase(),
            },
          ]}
        />
      )}

      {/* Edit Attendance */}
      <AddEditModal
        isOpen={showEditModal}
        onClose={() => {
          setShowEditModal(false);
          setSelectedAttendance(null);
          setEditErrors({});
        }}
        onSubmit={handleUpdate}
        title="Edit Attendance"
        description="Update member attendance details."
        submitText="Update Attendance"
        submittingText="Updating..."
        submitting={submitting}
        icon={<CalendarCheck size={22} />}
        maxWidth="max-w-lg"
      >
        <div>
          <label className="mb-2 block text-sm text-gray-300">
            Member
          </label>
          <input
            type="text"
            value={
              selectedAttendance?.memberId?.userId?.name ||
              "Unknown Member"
            }
            disabled
            className="w-full rounded-xl border border-white/10 bg-[#0b1422] px-4 py-3 text-sm text-gray-400 outline-none"
          />
        </div>

        <div>
          <label className="mb-2 block text-sm text-gray-300">
            Check In
          </label>
          <input
            type="time"
            value={editForm.checkIn}
            onChange={(e) =>
              handleEditChange("checkIn", e.target.value)
            }
            onBlur={() => handleEditBlur("checkIn")}
            className={`w-full rounded-xl border bg-[#0b1422] px-4 py-3 text-sm text-white outline-none transition ${
              editErrors.checkIn
                ? "border-red-500"
                : "border-white/10 focus:border-emerald-500"
            }`}
          />
          {editErrors.checkIn && (
            <p className="mt-1 text-xs text-red-400">
              {editErrors.checkIn}
            </p>
          )}
        </div>

        <div>
          <label className="mb-2 block text-sm text-gray-300">
            Check Out
          </label>
          <input
            type="time"
            value={editForm.checkOut}
            onChange={(e) =>
              handleEditChange("checkOut", e.target.value)
            }
            onBlur={() => handleEditBlur("checkOut")}
            className={`w-full rounded-xl border bg-[#0b1422] px-4 py-3 text-sm text-white outline-none transition ${
              editErrors.checkOut
                ? "border-red-500"
                : "border-white/10 focus:border-emerald-500"
            }`}
          />
          {editErrors.checkOut && (
            <p className="mt-1 text-xs text-red-400">
              {editErrors.checkOut}
            </p>
          )}
        </div>

        <div>
          <label className="mb-2 block text-sm text-gray-300">
            Attendance Status
          </label>
          <select
            value={editForm.status}
            onChange={(e) =>
              handleEditChange("status", e.target.value)
            }
            onBlur={() => handleEditBlur("status")}
            className={`w-full rounded-xl border bg-[#0b1422] px-4 py-3 text-sm text-white outline-none transition ${
              editErrors.status
                ? "border-red-500"
                : "border-white/10 focus:border-emerald-500"
            }`}
          >
            <option value="present">Present</option>
            <option value="absent">Absent</option>
            <option value="late">Late</option>
          </select>
          {editErrors.status && (
            <p className="mt-1 text-xs text-red-400">
              {editErrors.status}
            </p>
          )}
        </div>
      </AddEditModal>

      {/* Delete Attendance */}
      <DeleteConfirmation
        isOpen={showDeleteModal}
        title="Delete Attendance"
        message="Are you sure you want to delete this attendance record?"
        itemName={
          selectedAttendance?.memberId?.userId?.name || "Unknown Member"
        }
        loading={deleting}
        onClose={() => {
          setShowDeleteModal(false);
          setSelectedAttendance(null);
        }}
        onConfirm={confirmDelete}
      />
    </div>
  );
}
