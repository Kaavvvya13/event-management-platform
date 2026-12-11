
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

type EventData = {
  name: string;
  category: string;
  date: string;
  venue?: string;
  description?: string;
};

type LandingSection = {
  id: string;
  title: string;
  content: string;
};

type LandingPageData = {
  heading: string;
  description: string;
  banner: string;
  themeColor: string;
  font: string;
  sections: LandingSection[];
};

export default function PublicLandingPageClient({
  eventName,
}: {
  eventName: string;
}) {
  const router = useRouter();

  const [event, setEvent] = useState<EventData | null>(null);
  const [pageData, setPageData] = useState<LandingPageData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    try {
      const savedEvents = localStorage.getItem("eventList");
      const savedPage = localStorage.getItem(`landingPage-${eventName}`);

      if (savedEvents) {
        const events: EventData[] = JSON.parse(savedEvents);

        const selectedEvent = events.find(
          (item) => item.name.toLowerCase() === eventName.toLowerCase()
        );

        if (selectedEvent) {
          setEvent(selectedEvent);
        }
      }

      if (savedPage) {
        setPageData(JSON.parse(savedPage));
      }
    } catch (error) {
      console.error("Error loading landing page:", error);
    } finally {
      setLoading(false);
    }
  }, [eventName]);

  if (loading) {
    return <div className="p-10 text-center">Loading event page...</div>;
  }

  if (!event || !pageData) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <h1 className="text-3xl font-bold">Event Not Found</h1>
      </div>
    );
  }

  const handleRegister = () => {
    router.push(`/events/${encodeURIComponent(event.name)}/register`);
  };

  return (
    <div
      className="min-h-screen bg-gray-50 text-gray-900"
      style={{ fontFamily: pageData.font }}
    >
      {pageData.banner ? (
        <img
          src={pageData.banner}
          alt="Event banner"
          className="h-72 w-full object-cover md:h-96"
        />
      ) : (
        <div
          className="flex h-72 items-center justify-center text-6xl text-white"
          style={{ backgroundColor: pageData.themeColor }}
        >
          ✦
        </div>
      )}

      <main className="mx-auto max-w-5xl px-5 py-10">
        <div className="rounded-3xl bg-white p-8 shadow-sm">
          <span
            className="rounded-full px-4 py-2 text-sm font-semibold"
            style={{
              backgroundColor: `${pageData.themeColor}20`,
              color: pageData.themeColor,
            }}
          >
            {event.category}
          </span>

          <h1
            className="mt-5 text-4xl font-extrabold"
            style={{ color: pageData.themeColor }}
          >
            {pageData.heading || event.name}
          </h1>

          <p className="mt-5 whitespace-pre-wrap leading-8 text-gray-600">
            {pageData.description || event.description}
          </p>

          <div className="mt-6 flex flex-wrap gap-5 text-gray-600">
            <span>📅 {event.date}</span>
            <span>📍 {event.venue || "Venue TBA"}</span>
          </div>

          <button
            type="button"
            onClick={handleRegister}
            className="mt-8 rounded-xl px-7 py-4 font-bold text-white transition hover:opacity-90"
            style={{ backgroundColor: pageData.themeColor }}
          >
            Register Now
          </button>
        </div>

        <div className="mt-8 space-y-6">
          {pageData.sections.map((section) => (
            <section
              key={section.id}
              className="rounded-3xl bg-white p-8 shadow-sm"
            >
              <h2
                className="mb-4 text-2xl font-bold"
                style={{ color: pageData.themeColor }}
              >
                {section.title}
              </h2>

              <p className="whitespace-pre-wrap leading-8 text-gray-600">
                {section.content}
              </p>
            </section>
          ))}
        </div>

        <footer className="py-10 text-center text-sm text-gray-500">
          © {new Date().getFullYear()} {event.name}. All rights reserved.
        </footer>
      </main>
    </div>
  );
}
