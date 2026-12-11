"use client";

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";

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

const defaultSections: LandingSection[] = [
  {
    id: "about",
    title: "About the Event",
    content:
      "Discover an inspiring experience filled with learning, networking, and new opportunities.",
  },
  {
    id: "schedule",
    title: "Event Schedule",
    content:
      "10:00 AM - Welcome and Registration\n11:00 AM - Opening Session\n01:00 PM - Networking Lunch\n03:00 PM - Closing Session",
  },
  {
    id: "speakers",
    title: "Speakers",
    content:
      "Meet industry experts and inspiring speakers who will share their knowledge and experience.",
  },
  {
    id: "sponsors",
    title: "Sponsors",
    content: "Our event is supported by amazing partners and sponsors.",
  },
  {
    id: "venue",
    title: "Venue",
    content:
      "Join us at our event venue. More details will be announced soon.",
  },
  {
    id: "faqs",
    title: "FAQs",
    content:
      "Q: How can I register?\nA: Use the registration form on the event page.\n\nQ: Is registration free?\nA: Check the ticket information for details.",
  },
  {
    id: "contact",
    title: "Contact",
    content: "For any queries, please contact the event organizer.",
  },
];

const availableSections = [
  "About",
  "Schedule",
  "Speakers",
  "Sponsors",
  "Venue",
  "FAQs",
  "Contact",
];

function LandingPageBuilderContent() {
  const params = useParams();
  const rawId = params.id;
  const id = Array.isArray(rawId) ? rawId[0] : rawId;
  const eventName = id ? decodeURIComponent(id) : "";

  const [event, setEvent] = useState<EventData | null>(null);

  const [pageData, setPageData] = useState<LandingPageData>({
    heading: "",
    description: "",
    banner: "",
    themeColor: "#7c3aed",
    font: "Inter",
    sections: defaultSections,
  });

  const [loading, setLoading] = useState(true);
  const [isLoaded, setIsLoaded] = useState(false);
  const [activeTab, setActiveTab] = useState<"editor" | "preview">("editor");
  const [saveMessage, setSaveMessage] = useState("");

  const storageKey = `landingPage-${eventName}`;

  useEffect(() => {
    if (!eventName) {
      setLoading(false);
      return;
    }

    try {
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

      const savedPage = localStorage.getItem(storageKey);

      if (savedPage) {
        setPageData(JSON.parse(savedPage));
      } else {
        setPageData((prev) => ({
          ...prev,
          heading: eventName,
          description: "",
        }));
      }
    } catch (error) {
      console.error("Error loading landing page:", error);
    } finally {
      setLoading(false);
      setIsLoaded(true);
    }
  }, [eventName, storageKey]);

  useEffect(() => {
    if (!isLoaded) return;

    try {
      localStorage.setItem(storageKey, JSON.stringify(pageData));
    } catch (error) {
      console.error("Error saving landing page:", error);
      setSaveMessage(
        "Unable to save. The banner image may be too large."
      );
    }
  }, [pageData, isLoaded, storageKey]);

  const updatePage = (field: keyof LandingPageData, value: string) => {
    setPageData((prev) => ({ ...prev, [field]: value }));
    setSaveMessage("");
  };

  const updateSection = (
    sectionId: string,
    field: "title" | "content",
    value: string
  ) => {
    setPageData((prev) => ({
      ...prev,
      sections: prev.sections.map((section) =>
        section.id === sectionId
          ? { ...section, [field]: value }
          : section
      ),
    }));
  };

  const addSection = (sectionName: string) => {
    if (!sectionName) return;

    const sectionId = sectionName.toLowerCase();

    if (
      pageData.sections.some((section) => section.id === sectionId)
    ) {
      alert("This section already exists.");
      return;
    }

    setPageData((prev) => ({
      ...prev,
      sections: [
        ...prev.sections,
        {
          id: sectionId,
          title: sectionName,
          content: `Add your ${sectionName.toLowerCase()} details here.`,
        },
      ],
    }));
  };

  const removeSection = (sectionId: string) => {
    setPageData((prev) => ({
      ...prev,
      sections: prev.sections.filter(
        (section) => section.id !== sectionId
      ),
    }));
  };

  const moveSection = (index: number, direction: number) => {
    const newIndex = index + direction;

    if (newIndex < 0 || newIndex >= pageData.sections.length) return;

    setPageData((prev) => {
      const sections = [...prev.sections];

      [sections[index], sections[newIndex]] = [
        sections[newIndex],
        sections[index],
      ];

      return { ...prev, sections };
    });
  };

  const handleBannerUpload = (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = e.target.files?.[0];

    if (!file) return;

    if (!file.type.startsWith("image/")) {
      alert("Please upload an image file.");
      return;
    }

    if (file.size > 2 * 1024 * 1024) {
      alert("Please upload an image smaller than 2MB.");
      return;
    }

    const reader = new FileReader();

    reader.onload = () => {
      if (typeof reader.result === "string") {
        updatePage("banner", reader.result);
      }
    };

    reader.readAsDataURL(file);
  };

  const handleSave = () => {
    try {
      localStorage.setItem(storageKey, JSON.stringify(pageData));
      setSaveMessage("Landing page saved successfully!");
    } catch (error) {
      console.error("Error saving landing page:", error);
      setSaveMessage(
        "Unable to save. Try a smaller banner image."
      );
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <p className="text-gray-500">
          Loading landing page builder...
        </p>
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

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <header className="border-b border-slate-200 bg-white px-5 py-5 md:px-8">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4">
          <div>
            <Link
              href={`/events/${encodeURIComponent(event.name)}`}
              className="text-sm text-slate-500 hover:text-violet-600"
            >
              ← Back to Event Details
            </Link>

            <h1 className="mt-2 text-2xl font-bold">
              Landing Page Builder
            </h1>

            <p className="mt-1 text-sm text-slate-500">
              Customize the public page for {event.name}
            </p>
          </div>

          <div className="flex flex-wrap gap-3">
            <button
              onClick={() =>
                setActiveTab(
                  activeTab === "editor" ? "preview" : "editor"
                )
              }
              className="rounded-xl border border-slate-200 px-5 py-3 font-medium hover:bg-slate-50"
            >
              {activeTab === "editor"
                ? "Preview Page"
                : "Back to Editor"}
            </button>

            <button
              onClick={handleSave}
              className="rounded-xl bg-violet-600 px-5 py-3 font-semibold text-white hover:bg-violet-700"
            >
              Save Changes
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl p-5 md:p-8">
        {saveMessage && (
          <p className="mb-5 rounded-xl bg-violet-50 p-3 text-sm font-medium text-violet-700">
            {saveMessage}
          </p>
        )}

        {activeTab === "editor" ? (
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-2">
            {/* Editor */}
            <div className="space-y-6">
              <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                <h2 className="mb-5 text-lg font-bold">
                  Page Content
                </h2>

                <div className="space-y-4">
                  <div>
                    <label className="mb-2 block text-sm font-medium">
                      Page Heading
                    </label>

                    <input
                      value={pageData.heading}
                      onChange={(e) =>
                        updatePage("heading", e.target.value)
                      }
                      className="w-full rounded-xl border border-slate-200 px-4 py-3 outline-none focus:border-violet-500"
                      placeholder="Enter page heading"
                    />
                  </div>

                  <div>
                    <label className="mb-2 block text-sm font-medium">
                      Page Description
                    </label>

                    <textarea
                      rows={4}
                      value={pageData.description}
                      onChange={(e) =>
                        updatePage("description", e.target.value)
                      }
                      className="w-full rounded-xl border border-slate-200 px-4 py-3 outline-none focus:border-violet-500"
                      placeholder="Describe your event..."
                    />
                  </div>

                  <div>
                    <label className="mb-2 block text-sm font-medium">
                      Banner Image
                    </label>

                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleBannerUpload}
                      className="w-full rounded-xl border border-slate-200 p-3 text-sm"
                    />

                    {pageData.banner && (
                      <div className="mt-3">
                        <img
                          src={pageData.banner}
                          alt="Event banner"
                          className="h-40 w-full rounded-xl object-cover"
                        />

                        <button
                          onClick={() => updatePage("banner", "")}
                          className="mt-2 text-sm font-medium text-red-600"
                        >
                          Remove Banner
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              </section>

              {/* Appearance */}
              <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                <h2 className="mb-5 text-lg font-bold">
                  Appearance
                </h2>

                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                  <div>
                    <label className="mb-2 block text-sm font-medium">
                      Theme Color
                    </label>

                    <input
                      type="color"
                      value={pageData.themeColor}
                      onChange={(e) =>
                        updatePage("themeColor", e.target.value)
                      }
                      className="h-12 w-full cursor-pointer rounded-lg border border-slate-200"
                    />
                  </div>

                  <div>
                    <label className="mb-2 block text-sm font-medium">
                      Font
                    </label>

                    <select
                      value={pageData.font}
                      onChange={(e) =>
                        updatePage("font", e.target.value)
                      }
                      className="w-full rounded-xl border border-slate-200 px-4 py-3"
                    >
                      <option value="Inter">Inter</option>
                      <option value="Arial">Arial</option>
                      <option value="Georgia">Georgia</option>
                      <option value="Verdana">Verdana</option>
                    </select>
                  </div>
                </div>
              </section>

              {/* Sections */}
              <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
                  <h2 className="text-lg font-bold">
                    Page Sections
                  </h2>

                  <select
                    defaultValue=""
                    onChange={(e) => {
                      addSection(e.target.value);
                      e.target.value = "";
                    }}
                    className="rounded-xl border border-slate-200 px-3 py-2 text-sm"
                  >
                    <option value="">+ Add Section</option>

                    {availableSections.map((section) => (
                      <option key={section} value={section}>
                        {section}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="space-y-4">
                  {pageData.sections.map((section, index) => (
                    <div
                      key={section.id}
                      className="rounded-xl border border-slate-200 p-4"
                    >
                      <div className="mb-4 flex items-center justify-between gap-3">
                        <span className="font-semibold">
                          {section.title}
                        </span>

                        <div className="flex items-center gap-2">
                          <button
                            onClick={() => moveSection(index, -1)}
                            disabled={index === 0}
                            className="rounded-lg border px-2 py-1 disabled:opacity-30"
                            title="Move up"
                          >
                            ↑
                          </button>

                          <button
                            onClick={() => moveSection(index, 1)}
                            disabled={
                              index === pageData.sections.length - 1
                            }
                            className="rounded-lg border px-2 py-1 disabled:opacity-30"
                            title="Move down"
                          >
                            ↓
                          </button>

                          <button
                            onClick={() => removeSection(section.id)}
                            className="rounded-lg px-2 py-1 text-red-600 hover:bg-red-50"
                            title="Remove section"
                          >
                            ✕
                          </button>
                        </div>
                      </div>

                      <input
                        value={section.title}
                        onChange={(e) =>
                          updateSection(
                            section.id,
                            "title",
                            e.target.value
                          )
                        }
                        className="mb-3 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
                        placeholder="Section title"
                      />

                      <textarea
                        rows={4}
                        value={section.content}
                        onChange={(e) =>
                          updateSection(
                            section.id,
                            "content",
                            e.target.value
                          )
                        }
                        className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
                        placeholder="Section content"
                      />
                    </div>
                  ))}
                </div>
              </section>
            </div>

            {/* Live Preview */}
            <div className="lg:sticky lg:top-6 lg:self-start">
              <div className="mb-3 flex items-center justify-between">
                <h2 className="font-bold">Live Preview</h2>

                <span className="text-xs text-slate-500">
                  Preview of your event page
                </span>
              </div>

              <div
                className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm"
                style={{ fontFamily: pageData.font }}
              >
                {pageData.banner ? (
                  <img
                    src={pageData.banner}
                    alt="Event banner preview"
                    className="h-56 w-full object-cover"
                  />
                ) : (
                  <div
                    className="flex h-56 items-center justify-center text-5xl text-white"
                    style={{ backgroundColor: pageData.themeColor }}
                  >
                    ✦
                  </div>
                )}

                <div className="p-6">
                  <span
                    className="inline-block rounded-full px-3 py-1 text-xs font-semibold"
                    style={{
                      backgroundColor: `${pageData.themeColor}20`,
                      color: pageData.themeColor,
                    }}
                  >
                    {event.category}
                  </span>

                  <h1
                    className="mt-4 text-3xl font-bold"
                    style={{ color: pageData.themeColor }}
                  >
                    {pageData.heading || event.name}
                  </h1>

                  <p className="mt-3 whitespace-pre-wrap text-slate-600">
                    {pageData.description || event.description}
                  </p>

                  <div className="mt-5 flex flex-wrap gap-4 text-sm text-slate-600">
                    <span>📅 {event.date}</span>
                    <span>📍 {event.venue || "Venue TBA"}</span>
                  </div>

                  {/* Register Now button */}
                  <Link
                    href={`/events/${encodeURIComponent(event.name)}/register`}
                    className="mt-6 inline-block rounded-xl px-5 py-3 font-semibold text-white"
                    style={{ backgroundColor: pageData.themeColor }}
                  >
                    Register Now
                  </Link>
                </div>

                {pageData.sections.map((section) => (
                  <section
                    key={section.id}
                    className="border-t border-slate-100 px-6 py-5"
                  >
                    <h2
                      className="mb-3 text-xl font-bold"
                      style={{ color: pageData.themeColor }}
                    >
                      {section.title}
                    </h2>

                    <p className="whitespace-pre-wrap text-sm leading-7 text-slate-600">
                      {section.content}
                    </p>
                  </section>
                ))}
              </div>
            </div>
          </div>
        ) : (
          /* Preview Mode */
          <div
            className="mx-auto max-w-4xl overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm"
            style={{ fontFamily: pageData.font }}
          >
            {pageData.banner && (
              <img
                src={pageData.banner}
                alt="Event banner"
                className="h-72 w-full object-cover"
              />
            )}

            <div className="p-8">
              <h1
                className="text-4xl font-bold"
                style={{ color: pageData.themeColor }}
              >
                {pageData.heading || event.name}
              </h1>

              <p className="mt-4 whitespace-pre-wrap text-slate-600">
                {pageData.description || event.description}
              </p>

              <p className="mt-4 text-sm text-slate-500">
                📅 {event.date} · 📍 {event.venue || "Venue TBA"}
              </p>

              {/* Register Now button */}
              <Link
                href={`/events/${encodeURIComponent(event.name)}/register`}
                className="mt-6 inline-block rounded-xl px-6 py-3 font-semibold text-white"
                style={{ backgroundColor: pageData.themeColor }}
              >
                Register Now
              </Link>
            </div>

            {pageData.sections.map((section) => (
              <section
                key={section.id}
                className="border-t border-slate-100 px-8 py-6"
              >
                <h2
                  className="mb-3 text-2xl font-bold"
                  style={{ color: pageData.themeColor }}
                >
                  {section.title}
                </h2>

                <p className="whitespace-pre-wrap leading-7 text-slate-600">
                  {section.content}
                </p>
              </section>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}

export default function LandingPageBuilderPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center bg-gray-50">
          <p className="text-gray-500">
            Loading landing page builder...
          </p>
        </div>
      }
    >
      <LandingPageBuilderContent />
    </Suspense>
  );
}