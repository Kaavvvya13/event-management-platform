
"use client";

import { Suspense, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";

interface Registration {
  id: string;
  eventName: string;
  name: string;
  email: string;
  phone: string;
  date: string;
  status: "Confirmed" | "Pending" | "Cancelled";
  ticket: string;
}

function RegistrationsContent() {
  const params = useParams();
  const rawId = params.id;
  const id = Array.isArray(rawId) ? rawId[0] : rawId;
  const eventName = id ? decodeURIComponent(id) : "Event";

  const [registrations, setRegistrations] = useState<Registration[]>([]);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchRegistrations = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await fetch(
          `/api/registrations?eventName=${encodeURIComponent(eventName)}`
        );

        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.error || "Unable to fetch registrations.");
        }

        setRegistrations(data);
      } catch (error) {
        console.error("Fetch registrations error:", error);
        setError("Unable to load registrations. Please try again.");
      } finally {
        setLoading(false);
      }
    };

    fetchRegistrations();
  }, [eventName]);

  const filteredRegistrations = useMemo(() => {
    return registrations.filter((registration) => {
      const matchesSearch =
        registration.name.toLowerCase().includes(search.toLowerCase()) ||
        registration.email.toLowerCase().includes(search.toLowerCase());

      const matchesStatus =
        statusFilter === "All" || registration.status === statusFilter;

      return matchesSearch && matchesStatus;
    });
  }, [registrations, search, statusFilter]);

  const confirmedCount = registrations.filter(
    (registration) => registration.status === "Confirmed"
  ).length;

  const pendingCount = registrations.filter(
    (registration) => registration.status === "Pending"
  ).length;

  const cancelledCount = registrations.filter(
    (registration) => registration.status === "Cancelled"
  ).length;

  const getStatusStyle = (status: Registration["status"]) => {
    if (status === "Confirmed") {
      return "bg-green-100 text-green-700";
    }

    if (status === "Pending") {
      return "bg-amber-100 text-amber-700";
    }

    return "bg-red-100 text-red-700";
  };

  const formatDate = (date: string) => {
    return new Date(date).toLocaleDateString();
  };

  return (
    <div className="min-h-screen bg-gray-50 px-6 py-10">
      <div className="max-w-7xl mx-auto">
        <Link
          href={`/events/${encodeURIComponent(eventName)}`}
          className="inline-flex items-center gap-2 text-sm font-medium text-gray-500 hover:text-violet-600 mb-8"
        >
          ← Back to Event
        </Link>

        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8">
          <div>
            <p className="text-sm font-medium text-violet-600 mb-2">
              ATTENDEE MANAGEMENT
            </p>

            <h1 className="text-3xl font-bold text-gray-900">
              Registrations
            </h1>

            <p className="text-gray-500 mt-2">
              Manage attendees for {eventName}.
            </p>
          </div>

          <button
            onClick={() => {
              const csvRows = [
                ["Name", "Email", "Registration Date", "Status", "Ticket"],
                ...filteredRegistrations.map((registration) => [
                  registration.name,
                  registration.email,
                  formatDate(registration.date),
                  registration.status,
                  registration.ticket,
                ]),
              ];

              const csvContent = csvRows
                .map((row) => row.map((value) => `"${value}"`).join(","))
                .join("\n");

              const blob = new Blob([csvContent], {
                type: "text/csv;charset=utf-8;",
              });

              const url = URL.createObjectURL(blob);
              const link = document.createElement("a");

              link.href = url;
              link.download = "event-registrations.csv";
              link.click();

              URL.revokeObjectURL(url);
            }}
            className="rounded-xl bg-violet-600 px-5 py-3 text-white font-medium hover:bg-violet-700"
          >
            ↓ Export CSV
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 mb-8">
          <div className="bg-white border border-gray-200 rounded-2xl p-6 shadow-sm">
            <p className="text-sm text-gray-500">Total Registrations</p>
            <h2 className="text-3xl font-bold text-gray-900 mt-2">
              {registrations.length}
            </h2>
          </div>

          <div className="bg-white border border-gray-200 rounded-2xl p-6 shadow-sm">
            <p className="text-sm text-gray-500">Confirmed</p>
            <h2 className="text-3xl font-bold text-green-600 mt-2">
              {confirmedCount}
            </h2>
          </div>

          <div className="bg-white border border-gray-200 rounded-2xl p-6 shadow-sm">
            <p className="text-sm text-gray-500">Pending</p>
            <h2 className="text-3xl font-bold text-amber-600 mt-2">
              {pendingCount}
            </h2>
          </div>

          <div className="bg-white border border-gray-200 rounded-2xl p-6 shadow-sm">
            <p className="text-sm text-gray-500">Cancelled</p>
            <h2 className="text-3xl font-bold text-red-600 mt-2">
              {cancelledCount}
            </h2>
          </div>
        </div>

        <div className="bg-white border border-gray-200 rounded-2xl shadow-sm overflow-hidden">
          <div className="p-6 border-b border-gray-100">
            <div className="flex flex-col md:flex-row gap-4 md:items-center md:justify-between">
              <h2 className="text-xl font-bold text-gray-900">
                Attendee List
              </h2>

              <div className="flex flex-col sm:flex-row gap-3">
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search name or email..."
                  className="rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none focus:border-violet-500"
                />

                <select
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                  className="rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none focus:border-violet-500"
                >
                  <option value="All">All Statuses</option>
                  <option value="Confirmed">Confirmed</option>
                  <option value="Pending">Pending</option>
                  <option value="Cancelled">Cancelled</option>
                </select>
              </div>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-4 text-xs font-semibold text-gray-500 uppercase">
                    Attendee
                  </th>

                  <th className="px-6 py-4 text-xs font-semibold text-gray-500 uppercase">
                    Registration Date
                  </th>

                  <th className="px-6 py-4 text-xs font-semibold text-gray-500 uppercase">
                    Ticket
                  </th>

                  <th className="px-6 py-4 text-xs font-semibold text-gray-500 uppercase">
                    Status
                  </th>
                </tr>
              </thead>

              <tbody className="divide-y divide-gray-100">
                {loading && (
                  <tr>
                    <td
                      colSpan={4}
                      className="px-6 py-12 text-center text-gray-500"
                    >
                      Loading registrations...
                    </td>
                  </tr>
                )}

                {!loading &&
                  !error &&
                  filteredRegistrations.map((registration) => (
                    <tr
                      key={registration.id}
                      className="hover:bg-gray-50 transition"
                    >
                      <td className="px-6 py-5">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-full bg-violet-100 text-violet-700 flex items-center justify-center font-bold">
                            {registration.name.charAt(0)}
                          </div>

                          <div>
                            <p className="font-semibold text-gray-900">
                              {registration.name}
                            </p>

                            <p className="text-sm text-gray-500">
                              {registration.email}
                            </p>
                          </div>
                        </div>
                      </td>

                      <td className="px-6 py-5 text-sm text-gray-600">
                        {formatDate(registration.date)}
                      </td>

                      <td className="px-6 py-5">
                        <span className="rounded-lg bg-gray-100 px-3 py-1 text-sm font-medium text-gray-700">
                          {registration.ticket}
                        </span>
                      </td>

                      <td className="px-6 py-5">
                        <span
                          className={`rounded-full px-3 py-1.5 text-xs font-semibold ${getStatusStyle(
                            registration.status
                          )}`}
                        >
                          {registration.status}
                        </span>
                      </td>
                    </tr>
                  ))}

                {!loading && !error && filteredRegistrations.length === 0 && (
                  <tr>
                    <td
                      colSpan={4}
                      className="px-6 py-12 text-center text-gray-500"
                    >
                      No registrations found.
                    </td>
                  </tr>
                )}

                {!loading && error && (
                  <tr>
                    <td
                      colSpan={4}
                      className="px-6 py-12 text-center text-red-500"
                    >
                      {error}
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          <div className="px-6 py-4 border-t border-gray-100 text-sm text-gray-500">
            Showing {filteredRegistrations.length} of {registrations.length}{" "}
            registrations
          </div>
        </div>
      </div>
    </div>
  );
}

export default function RegistrationsPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center bg-gray-50">
          <p className="text-gray-500">Loading registrations...</p>
        </div>
      }
    >
      <RegistrationsContent />
    </Suspense>
  );
}
