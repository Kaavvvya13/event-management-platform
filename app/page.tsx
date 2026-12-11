"use client";

import React from "react";

type Event = {
  name: string;
  category: string;
  date: string;
  registrations: number;
  status: string;
  color: string;
  venue?: string;
  description?: string;
};

const events: Event[] = [
  {
    name: "TechFest 2027",
    category: "Technology",
    date: "Jan 18, 2027",
    registrations: 248,
    status: "Published",
    color: "bg-violet-100 text-violet-700",
  },
  {
    name: "Design Summit",
    category: "Design",
    date: "Jan 25, 2027",
    registrations: 156,
    status: "Published",
    color: "bg-pink-100 text-pink-700",
  },
  {
    name: "Startup Connect",
    category: "Business",
    date: "Feb 02, 2027",
    registrations: 89,
    status: "Draft",
    color: "bg-amber-100 text-amber-700",
  },
];

type Registration = {
  id: string;
  name: string;
  eventName: string;
  email: string;
  phone: string;
  ticket: string;
  status: string;
  date: string;
};

export default function Home() {
  const [showCreateForm, setShowCreateForm] = React.useState(false);
  const [eventList, setEventList] = React.useState<Event[]>(events);
  const [isLoaded, setIsLoaded] = React.useState(false);
  const [registrations, setRegistrations] = React.useState<Registration[]>([]);

  const [eventName, setEventName] = React.useState("");
  const [category, setCategory] = React.useState("Technology");
  const [eventDate, setEventDate] = React.useState("");
  const [venue, setVenue] = React.useState("");
  const [description, setDescription] = React.useState("");

  React.useEffect(() => {
    if (!isLoaded || eventList.length === 0) return;

    let cancelled = false;

    const fetchRegistrations = async () => {
      try {
        const results = await Promise.all(
          eventList.map(async (event) => {
            const response = await fetch(
              `/api/registrations?eventName=${encodeURIComponent(event.name)}`
            );

            if (!response.ok) {
              throw new Error(
                `Failed to fetch registrations for ${event.name}`
              );
            }

            return (await response.json()) as Registration[];
          })
        );

        if (!cancelled) {
          const allRegistrations = results.flat();

          allRegistrations.sort(
            (a, b) =>
              new Date(b.date).getTime() - new Date(a.date).getTime()
          );

          setRegistrations(allRegistrations);
        }
      } catch (error) {
        console.error("Error fetching dashboard registrations:", error);
      }
    };

    fetchRegistrations();

    return () => {
      cancelled = true;
    };
  }, [eventList, isLoaded]);

  React.useEffect(() => {
    try {
      const savedEvents = localStorage.getItem("eventList");

      if (savedEvents) {
        const parsedEvents: Event[] = JSON.parse(savedEvents);
        setEventList(parsedEvents);
      }
    } catch (error) {
      console.error("Error loading events:", error);
      localStorage.removeItem("eventList");
    } finally {
      setIsLoaded(true);
    }
  }, []);

  React.useEffect(() => {
    if (isLoaded) {
      try {
        localStorage.setItem("eventList", JSON.stringify(eventList));
      } catch (error) {
        console.error("Error saving events:", error);
      }
    }
  }, [eventList, isLoaded]);

  const handleCreateEvent = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (!eventName.trim() || !eventDate) {
      alert("Please enter the event name and date.");
      return;
    }

    const newEvent: Event = {
      name: eventName.trim(),
      category,
      date: eventDate,
      venue: venue.trim(),
      description: description.trim(),
      registrations: 0,
      status: "Draft",
      color: "bg-violet-100 text-violet-700",
    };

    setEventList((prev) => [newEvent, ...prev]);

    setEventName("");
    setCategory("Technology");
    setEventDate("");
    setVenue("");
    setDescription("");

    setShowCreateForm(false);
  };

  return (
    <div className="min-h-screen bg-[#f5f3ff] text-slate-900">
      <div className="flex min-h-screen">
        {/* Sidebar */}
        <aside className="hidden w-64 flex-col border-r border-violet-100 bg-white p-6 shadow-sm md:flex">
          <div className="mb-10 flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-violet-600 to-fuchsia-600 text-2xl text-white shadow-lg shadow-violet-200">
              ✦
            </div>

            <div>
              <h1 className="text-lg font-bold">Evently</h1>
              <p className="text-xs text-slate-500">Event Management</p>
            </div>
          </div>

          <p className="mb-3 text-xs font-semibold uppercase tracking-wider text-slate-400">
            Workspace
          </p>

          <nav className="space-y-2">
            <a
              href="#"
              className="flex items-center gap-3 rounded-xl bg-violet-50 px-4 py-3 font-medium text-violet-700"
            >
              ▦ Dashboard
            </a>

            <a
              href="#"
              className="flex items-center gap-3 rounded-xl px-4 py-3 text-slate-600 hover:bg-slate-50"
            >
              ◷ My Events
            </a>

            <a
              href="#"
              className="flex items-center gap-3 rounded-xl px-4 py-3 text-slate-600 hover:bg-slate-50"
            >
              ♙ Participants
            </a>

            <a
              href="#"
              className="flex items-center gap-3 rounded-xl px-4 py-3 text-slate-600 hover:bg-slate-50"
            >
              ⚙ Settings
            </a>
          </nav>

          <div className="mt-auto rounded-2xl bg-violet-50 p-4">
            <p className="font-semibold text-violet-900">Need some help?</p>

            <p className="mt-1 text-sm text-violet-700">
              Learn how to create and manage your events.
            </p>

            <button className="mt-3 rounded-lg bg-white px-3 py-2 text-sm font-semibold text-violet-700">
              View Guide
            </button>
          </div>
        </aside>

        {/* Main Content */}
        <main className="flex-1 p-5 md:p-8">
          {/* Header */}
          <header className="mb-8 flex flex-wrap items-center justify-between gap-4">
            <div>
              <p className="text-sm text-slate-500">Welcome back,</p>

              <h2 className="mt-1 text-2xl font-bold md:text-3xl">
                TechNova Organization 👋
              </h2>

              <p className="mt-2 text-sm text-slate-500">
                Here&apos;s what&apos;s happening with your events.
              </p>
            </div>

            <button
              onClick={() => setShowCreateForm(true)}
              className="rounded-xl bg-gradient-to-r from-violet-600 to-fuchsia-600 px-6 py-3 font-semibold text-white shadow-lg shadow-violet-200 transition-all duration-300 hover:-translate-y-1 hover:from-violet-700 hover:to-fuchsia-700 hover:shadow-xl"
            >
              + Create Event
            </button>
          </header>

          {/* Create Event Form */}
          {showCreateForm && (
            <div className="mb-8 overflow-hidden rounded-3xl border border-violet-100 bg-white shadow-xl shadow-violet-100/50">
              {/* Form Header */}
              <div className="flex items-center justify-between bg-gradient-to-r from-violet-600 via-purple-600 to-fuchsia-600 px-6 py-5">
                <div>
                  <h3 className="text-xl font-bold text-white">
                    Create a New Event ✨
                  </h3>
                  <p className="mt-1 text-sm text-violet-100">
                    Fill in the details to create your event.
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => setShowCreateForm(false)}
                  className="flex h-9 w-9 items-center justify-center rounded-full bg-white/20 text-xl text-white transition hover:bg-white/30"
                >
                  ×
                </button>
              </div>

              {/* Form Body */}
              <form className="space-y-5 p-6" onSubmit={handleCreateEvent}>
                <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                  {/* Event Name */}
                  <div>
                    <label className="mb-2 block text-sm font-semibold text-slate-700">
                      Event Name <span className="text-rose-500">*</span>
                    </label>

                    <input
                      type="text"
                      value={eventName}
                      onChange={(e) => setEventName(e.target.value)}
                      placeholder="e.g. TechFest 2027"
                      required
                      className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm outline-none transition focus:border-violet-500 focus:bg-white focus:ring-4 focus:ring-violet-100"
                    />
                  </div>

                  {/* Category */}
                  <div>
                    <label className="mb-2 block text-sm font-semibold text-slate-700">
                      Category
                    </label>

                    <select
                      value={category}
                      onChange={(e) => setCategory(e.target.value)}
                      className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm outline-none transition focus:border-violet-500 focus:bg-white focus:ring-4 focus:ring-violet-100"
                    >
                      <option>Technology</option>
                      <option>Design</option>
                      <option>Business</option>
                      <option>Education</option>
                      <option>Other</option>
                    </select>
                  </div>

                  {/* Event Date */}
                  <div>
                    <label className="mb-2 block text-sm font-semibold text-slate-700">
                      Event Date <span className="text-rose-500">*</span>
                    </label>

                    <input
                      type="date"
                      value={eventDate}
                      onChange={(e) => setEventDate(e.target.value)}
                      required
                      className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm outline-none transition focus:border-violet-500 focus:bg-white focus:ring-4 focus:ring-violet-100"
                    />
                  </div>

                  {/* Venue */}
                  <div>
                    <label className="mb-2 block text-sm font-semibold text-slate-700">
                      Venue
                    </label>

                    <input
                      type="text"
                      value={venue}
                      onChange={(e) => setVenue(e.target.value)}
                      placeholder="Enter event venue"
                      className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm outline-none transition focus:border-violet-500 focus:bg-white focus:ring-4 focus:ring-violet-100"
                    />
                  </div>
                </div>

                {/* Description */}
                <div>
                  <label className="mb-2 block text-sm font-semibold text-slate-700">
                    Description
                  </label>

                  <textarea
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder="Describe your event, what attendees can expect..."
                    rows={4}
                    className="w-full resize-none rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm outline-none transition focus:border-violet-500 focus:bg-white focus:ring-4 focus:ring-violet-100"
                  />
                </div>

                {/* Form Buttons */}
                <div className="flex flex-wrap justify-end gap-3 border-t border-slate-100 pt-5">
                  <button
                    type="button"
                    onClick={() => {
                      setShowCreateForm(false);
                      setEventName("");
                      setCategory("Technology");
                      setEventDate("");
                      setVenue("");
                      setDescription("");
                    }}
                    className="rounded-xl border border-slate-200 px-5 py-3 text-sm font-semibold text-slate-600 transition hover:bg-slate-50"
                  >
                    Cancel
                  </button>

                  <button
                    type="submit"
                    className="rounded-xl bg-gradient-to-r from-violet-600 to-fuchsia-600 px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-violet-200 transition hover:-translate-y-0.5 hover:shadow-xl"
                  >
                    ✨ Create Event
                  </button>
                </div>
              </form>
            </div>
          )}

          {/* Statistics */}
          <section className="mb-8 grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
            {/* Total Events */}
            <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-violet-600 to-purple-700 p-6 text-white shadow-lg shadow-violet-200 transition-all duration-300 hover:-translate-y-1 hover:shadow-xl">
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-sm font-medium text-violet-100">
                    Total Events
                  </p>
                  <h3 className="mt-3 text-4xl font-bold">
                    {eventList.length}
                  </h3>
                  <p className="mt-3 text-xs text-violet-100">
                    Events in your workspace
                  </p>
                </div>
                <div className="rounded-xl bg-white/20 p-3 text-2xl backdrop-blur-sm">
                  📅
                </div>
              </div>
              <div className="absolute -bottom-8 -right-6 h-28 w-28 rounded-full bg-white/10" />
            </div>

            {/* Active Events */}
            <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-emerald-500 to-teal-600 p-6 text-white shadow-lg shadow-emerald-100 transition-all duration-300 hover:-translate-y-1 hover:shadow-xl">
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-sm font-medium text-emerald-100">
                    Active Events
                  </p>
                  <h3 className="mt-3 text-4xl font-bold">
                    {
                      eventList.filter((event) => event.status === "Published")
                        .length
                    }
                  </h3>
                  <p className="mt-3 text-xs text-emerald-100">
                    Currently published
                  </p>
                </div>
                <div className="rounded-xl bg-white/20 p-3 text-2xl backdrop-blur-sm">
                  🚀
                </div>
              </div>
              <div className="absolute -bottom-8 -right-6 h-28 w-28 rounded-full bg-white/10" />
            </div>

            {/* Total Registrations */}
            <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-blue-500 to-indigo-600 p-6 text-white shadow-lg shadow-blue-100 transition-all duration-300 hover:-translate-y-1 hover:shadow-xl">
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-sm font-medium text-blue-100">
                    Total Registrations
                  </p>
                  <h3 className="mt-3 text-4xl font-bold">
                    {isLoaded ? registrations.length : 0}
                  </h3>
                  <p className="mt-3 text-xs text-blue-100">
                    Real database registrations
                  </p>
                </div>
                <div className="rounded-xl bg-white/20 p-3 text-2xl backdrop-blur-sm">
                  👥
                </div>
              </div>
              <div className="absolute -bottom-8 -right-6 h-28 w-28 rounded-full bg-white/10" />
            </div>

            {/* Upcoming Events */}
            <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-orange-500 to-rose-500 p-6 text-white shadow-lg shadow-orange-100 transition-all duration-300 hover:-translate-y-1 hover:shadow-xl">
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-sm font-medium text-orange-100">
                    Upcoming Events
                  </p>
                  <h3 className="mt-3 text-4xl font-bold">
                    {
                      eventList.filter((event) => event.status === "Published")
                        .length
                    }
                  </h3>
                  <p className="mt-3 text-xs text-orange-100">
                    Ready for attendees
                  </p>
                </div>
                <div className="rounded-xl bg-white/20 p-3 text-2xl backdrop-blur-sm">
                  🎯
                </div>
              </div>
              <div className="absolute -bottom-8 -right-6 h-28 w-28 rounded-full bg-white/10" />
            </div>
          </section>

          {/* Events */}
          <section className="mb-8 rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm transition-shadow hover:shadow-md md:p-6">
            <div className="mb-6 flex items-center justify-between">
              <div>
                <h3 className="text-lg font-bold">Your Events</h3>

                <p className="mt-1 text-sm text-slate-500">
                  Manage your upcoming events
                </p>
              </div>

              <button className="text-sm font-semibold text-violet-600">
                View all →
              </button>
            </div>

            <div className="space-y-4">
              {eventList.map((event) => (
                <div
                  key={event.name}
                  className="flex flex-col justify-between gap-4 rounded-2xl border border-violet-100/70 bg-white p-5 shadow-sm transition-all duration-300 hover:-translate-y-0.5 hover:border-violet-300 hover:shadow-lg hover:shadow-violet-100 sm:flex-row sm:items-center"
                >
                  <div className="flex items-center gap-4">
                    <div
                      className={`flex h-12 w-12 items-center justify-center rounded-xl ${event.color}`}
                    >
                      ✦
                    </div>

                    <div>
                      <h4 className="font-semibold">{event.name}</h4>

                      <p className="mt-1 text-sm text-slate-500">
                        {event.category} · {event.date}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center justify-between gap-4 sm:justify-end">
                    <div>
                      <p className="font-semibold">
                        {
                          registrations.filter(
                            (registration) =>
                              registration.eventName === event.name
                          ).length
                        }
                      </p>

                      <p className="text-xs text-slate-500">Registrations</p>
                    </div>

                    <span
                      className={`rounded-full px-3 py-1 text-xs font-semibold ${
                        event.status === "Published"
                          ? "bg-emerald-100 text-emerald-700"
                          : "bg-amber-100 text-amber-700"
                      }`}
                    >
                      {event.status}
                    </span>

                    <a
                      href={`/events/${encodeURIComponent(event.name)}`}
                      className="rounded-lg border border-slate-200 px-3 py-2 text-sm hover:bg-slate-50"
                    >
                      Manage
                    </a>
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* Recent Registrations */}
          <section className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm transition-shadow hover:shadow-md md:p-6">
            <div className="mb-6">
              <h3 className="text-lg font-bold">Recent Registrations</h3>

              <p className="mt-1 text-sm text-slate-500">
                Latest participants who registered for your events
              </p>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full min-w-[600px] text-left">
                <thead>
                  <tr className="border-b border-slate-100 text-sm text-slate-500">
                    <th className="pb-3 font-medium">Participant</th>
                    <th className="pb-3 font-medium">Event</th>
                    <th className="pb-3 font-medium">Ticket</th>
                    <th className="pb-3 font-medium">Registered</th>
                  </tr>
                </thead>

                <tbody>
                  {registrations.map((registration) => (
                    <tr
                      key={registration.id}
                      className="border-b border-slate-50 transition-colors hover:bg-slate-50/80"
                    >
                      <td className="py-4 font-medium">
                        {registration.name}
                      </td>

                      <td className="py-4 text-sm text-slate-600">
                        {registration.eventName}
                      </td>

                      <td className="py-4 text-sm text-slate-600">
                        {registration.ticket}
                      </td>

                      <td className="py-4 text-sm text-slate-500">
                        {new Date(registration.date).toLocaleString([], {
                          dateStyle: "medium",
                          timeStyle: "short",
                        })}
                      </td>
                    </tr>
                  ))}

                  {registrations.length === 0 && (
                    <tr>
                      <td
                        colSpan={4}
                        className="py-6 text-center text-sm text-slate-500"
                      >
                        No registrations in the database yet.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </section>
        </main>
      </div>
    </div>
  );
}