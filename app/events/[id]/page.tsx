
"use client";

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";

interface EventData {
  name: string;
  category: string;
  date: string;
  registrations: number;
  status: "Published" | "Draft";
  color?: string;
  venue?: string;
  description?: string;
}

function EventDetailsContent() {
  const params = useParams();
  const [event, setEvent] = useState<EventData | null>(null);
  const [loading, setLoading] = useState(true);
  const [isEditing, setIsEditing] = useState(false);
  const [saveMessage, setSaveMessage] = useState("");

  useEffect(() => {
    try {
      const rawId = params.id;
      const id = Array.isArray(rawId) ? rawId[0] : rawId;

      if (!id) {
        setLoading(false);
        return;
      }

      const eventName = decodeURIComponent(id);
      const savedEvents = localStorage.getItem("eventList");

      if (savedEvents) {
        const events: EventData[] = JSON.parse(savedEvents);
        const selectedEvent = events.find(
          (item) => item.name === eventName
        );

        if (selectedEvent) {
          setEvent(selectedEvent);
        }
      }
    } catch (error) {
      console.error("Error loading event:", error);
    } finally {
      setLoading(false);
    }
  }, [params.id]);

  const handleSave = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (!event || !event.name.trim() || !event.date) {
      setSaveMessage("Event name and date are required.");
      return;
    }

    try {
      const savedEvents = localStorage.getItem("eventList");

      if (!savedEvents) {
        setSaveMessage("Could not find saved events.");
        return;
      }

      const events: EventData[] = JSON.parse(savedEvents);

      const rawId = params.id;
      const id = Array.isArray(rawId) ? rawId[0] : rawId;
      const eventName = id ? decodeURIComponent(id) : "";

      const updatedEvents = events.map((item) =>
        item.name === eventName ? event : item
      );

      localStorage.setItem("eventList", JSON.stringify(updatedEvents));

      setIsEditing(false);
      setSaveMessage("Event updated successfully!");
    } catch (error) {
      console.error("Error saving event:", error);
      setSaveMessage("Something went wrong while saving.");
    }
  };

  const handleChange = (
    field: keyof EventData,
    value: string
  ) => {
    setEvent((prev) =>
      prev ? { ...prev, [field]: value } : prev
    );
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <p className="text-gray-500">Loading event details...</p>
      </div>
    );
  }

  if (!event) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-gray-900">
            Event Not Found
          </h1>

          <Link
            href="/"
            className="inline-block mt-6 rounded-xl bg-violet-600 px-5 py-3 text-white"
          >
            Back to Dashboard
          </Link>
        </div>
      </div>
    );
  }

  const inputClass =
    "w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-gray-900 outline-none focus:border-violet-500 focus:ring-2 focus:ring-violet-100";

  const labelClass =
    "block text-sm font-medium text-gray-700 mb-2";

  return (
    <div className="min-h-screen bg-gray-50 px-6 py-10">
      <div className="max-w-5xl mx-auto">

        {/* Back */}
        <Link
          href="/"
          className="inline-flex items-center gap-2 text-sm font-medium text-gray-500 hover:text-violet-600 mb-8"
        >
          ← Back to Dashboard
        </Link>

        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8">
          <div>
            <p className="text-sm font-medium text-violet-600 mb-2">
              EVENT MANAGEMENT
            </p>

            <h1 className="text-3xl font-bold text-gray-900">
              {event.name}
            </h1>

            <p className="text-gray-500 mt-2">
              Manage your event details and registrations.
            </p>
          </div>

          <span
            className={`inline-flex w-fit rounded-full px-4 py-2 text-sm font-semibold ${
              event.status === "Published"
                ? "bg-green-100 text-green-700"
                : "bg-amber-100 text-amber-700"
            }`}
          >
            {event.status}
          </span>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-5 mb-8">
          <div className="bg-white border border-gray-200 rounded-2xl p-6 shadow-sm">
            <p className="text-sm text-gray-500">Registrations</p>
            <h2 className="text-3xl font-bold text-gray-900 mt-2">
              {event.registrations}
            </h2>
          </div>

          <div className="bg-white border border-gray-200 rounded-2xl p-6 shadow-sm">
            <p className="text-sm text-gray-500">Category</p>
            <h2 className="text-2xl font-bold text-gray-900 mt-2">
              {event.category}
            </h2>
          </div>

          <div className="bg-white border border-gray-200 rounded-2xl p-6 shadow-sm">
            <p className="text-sm text-gray-500">Event Date</p>
            <h2 className="text-2xl font-bold text-gray-900 mt-2">
              {event.date}
            </h2>
          </div>
        </div>

        {/* Event Information / Edit Form */}
        <div className="bg-white border border-gray-200 rounded-2xl shadow-sm p-6 sm:p-8">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-bold text-gray-900">
              {isEditing ? "Edit Event Details" : "Event Information"}
            </h2>

            {!isEditing && (
              <button
                onClick={() => {
                  setIsEditing(true);
                  setSaveMessage("");
                }}
                className="rounded-xl bg-violet-600 px-5 py-2.5 text-white text-sm font-medium hover:bg-violet-700"
              >
                Edit Event
              </button>
            )}
          </div>

          {isEditing ? (
            <form onSubmit={handleSave} className="space-y-6">
              <div>
                <label className={labelClass}>Event Name *</label>
                <input
                  required
                  value={event.name}
                  onChange={(e) =>
                    handleChange("name", e.target.value)
                  }
                  className={inputClass}
                  placeholder="Enter event name"
                />
              </div>

              <div>
                <label className={labelClass}>Category *</label>
                <select
                  required
                  value={event.category}
                  onChange={(e) =>
                    handleChange("category", e.target.value)
                  }
                  className={inputClass}
                >
                  <option value="Technology">Technology</option>
                  <option value="Design">Design</option>
                  <option value="Business">Business</option>
                  <option value="Education">Education</option>
                  <option value="Entertainment">Entertainment</option>
                  <option value="Other">Other</option>
                </select>
              </div>

              <div>
                <label className={labelClass}>Event Date *</label>
                <input
                  required
                  type="date"
                  value={event.date}
                  onChange={(e) =>
                    handleChange("date", e.target.value)
                  }
                  className={inputClass}
                />
              </div>

              <div>
                <label className={labelClass}>Venue</label>
                <input
                  value={event.venue || ""}
                  onChange={(e) =>
                    handleChange("venue", e.target.value)
                  }
                  className={inputClass}
                  placeholder="Enter event venue"
                />
              </div>

              <div>
                <label className={labelClass}>Description</label>
                <textarea
                  rows={4}
                  value={event.description || ""}
                  onChange={(e) =>
                    handleChange("description", e.target.value)
                  }
                  className={inputClass}
                  placeholder="Describe your event..."
                />
              </div>

              <div className="flex flex-wrap gap-3 pt-2">
                <button
                  type="submit"
                  className="rounded-xl bg-violet-600 px-6 py-3 text-white font-medium hover:bg-violet-700"
                >
                  Save Changes
                </button>

                <button
                  type="button"
                  onClick={() => {
                    window.location.reload();
                  }}
                  className="rounded-xl border border-gray-200 bg-white px-6 py-3 text-gray-700 font-medium hover:bg-gray-50"
                >
                  Cancel
                </button>
              </div>
            </form>
          ) : (
            <div className="space-y-6">
              <div>
                <p className="text-sm text-gray-500 mb-1">Event Name</p>
                <p className="font-semibold text-gray-900">
                  {event.name}
                </p>
              </div>

              <div>
                <p className="text-sm text-gray-500 mb-1">Category</p>
                <p className="font-semibold text-gray-900">
                  {event.category}
                </p>
              </div>

              <div>
                <p className="text-sm text-gray-500 mb-1">Date</p>
                <p className="font-semibold text-gray-900">
                  {event.date}
                </p>
              </div>

              <div>
                <p className="text-sm text-gray-500 mb-1">Venue</p>
                <p className="font-semibold text-gray-900">
                  {event.venue || "Venue not specified"}
                </p>
              </div>

              <div>
                <p className="text-sm text-gray-500 mb-1">
                  Description
                </p>
                <p className="text-gray-700 leading-relaxed">
                  {event.description || "No description provided."}
                </p>
              </div>
            </div>
          )}

          {saveMessage && (
            <p className="mt-5 text-sm font-medium text-violet-600">
              {saveMessage}
            </p>
          )}
        </div>

        {/* Event Tools */}
        <div className="flex flex-wrap gap-4 mt-8">
          <Link
            href={`/events/${encodeURIComponent(event.name)}/registrations`}
            className="rounded-xl border border-gray-200 bg-white px-6 py-3 text-gray-700 font-medium hover:bg-gray-50"
          >
            View Registrations →
          </Link>

          <Link
            href={`/events/${encodeURIComponent(event.name)}/landing-page`}
            className="rounded-xl bg-violet-600 px-6 py-3 text-white font-medium hover:bg-violet-700"
          >
            ✦ Landing Page Builder
          </Link>

          <Link
            href={`/events/${encodeURIComponent(event.name)}/landing-page/public`}
            target="_blank"
            className="rounded-xl bg-green-600 px-6 py-3 text-white font-medium hover:bg-green-700"
          >
            🌐 View Public Landing Page
          </Link>
        </div>

      </div>
    </div>
  );
}

export default function EventDetailsPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center bg-gray-50">
          <p className="text-gray-500">Loading event details...</p>
        </div>
      }
    >
      <EventDetailsContent />
    </Suspense>
  );
}
