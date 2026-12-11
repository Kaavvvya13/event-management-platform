
"use client";

import { useParams } from "next/navigation";
import { useState } from "react";

export default function RegisterPage() {
  const params = useParams();
  const eventName = decodeURIComponent(params.id as string);

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [ticket, setTicket] = useState("General");
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError("");
    setSuccess(false);

    if (!name.trim() || !email.trim() || !phone.trim()) {
      setError("Please fill in all the fields.");
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError("Please enter a valid email address.");
      return;
    }

    if (!/^[0-9]{10}$/.test(phone.trim())) {
      setError("Please enter a valid 10-digit phone number.");
      return;
    }

    try {
      const response = await fetch("/api/registrations", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          eventName,
          name: name.trim(),
          email: email.trim().toLowerCase(),
          phone: phone.trim(),
          ticket,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        setError(data.error || "Registration failed.");
        return;
      }

      setSuccess(true);
      setName("");
      setEmail("");
      setPhone("");
      setTicket("General");
    } catch (error) {
      console.error("Registration error:", error);
      setError("Unable to connect to the server. Please try again.");
    }
  };

  return (
    <main className="min-h-screen bg-gradient-to-br from-purple-100 via-white to-indigo-100 px-4 py-12">
      <div className="mx-auto max-w-lg rounded-3xl bg-white p-8 shadow-xl sm:p-10">
        <div className="mb-8 text-center">
          <div className="mb-4 text-5xl">🎟️</div>

          <h1 className="text-3xl font-bold text-gray-900">
            Event Registration
          </h1>

          <p className="mt-3 text-gray-500">
            Register for{" "}
            <span className="font-semibold text-purple-600">
              {eventName}
            </span>
          </p>
        </div>

        {success && (
          <div className="mb-6 rounded-xl bg-green-100 p-4 text-center text-green-700">
            🎉 Registration successful! You're all set.
          </div>
        )}

        {error && (
          <div className="mb-6 rounded-xl bg-red-100 p-4 text-center text-red-600">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label className="mb-2 block text-sm font-medium text-gray-700">
              Full Name
            </label>

            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Enter your full name"
              className="w-full rounded-xl border border-gray-300 px-4 py-3 outline-none transition focus:border-purple-500 focus:ring-2 focus:ring-purple-100"
            />
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium text-gray-700">
              Email Address
            </label>

            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              className="w-full rounded-xl border border-gray-300 px-4 py-3 outline-none transition focus:border-purple-500 focus:ring-2 focus:ring-purple-100"
            />
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium text-gray-700">
              Phone Number
            </label>

            <input
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="Enter your phone number"
              className="w-full rounded-xl border border-gray-300 px-4 py-3 outline-none transition focus:border-purple-500 focus:ring-2 focus:ring-purple-100"
            />
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium text-gray-700">
              Ticket Type
            </label>

            <select
              value={ticket}
              onChange={(e) => setTicket(e.target.value)}
              className="w-full rounded-xl border border-gray-300 bg-white px-4 py-3 outline-none focus:border-purple-500"
            >
              <option value="General">General Admission</option>
              <option value="VIP">VIP</option>
              <option value="Student">Student</option>
            </select>
          </div>

          <button
            type="submit"
            className="w-full rounded-xl bg-purple-600 py-3.5 font-semibold text-white shadow-md transition hover:bg-purple-700 active:scale-[0.98]"
          >
            Complete Registration
          </button>
        </form>

        <p className="mt-6 text-center text-xs text-gray-400">
          Your details will be used for event registration.
        </p>
      </div>
    </main>
  );
}
