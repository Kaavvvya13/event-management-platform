
import { NextResponse } from "next/server";
import { prisma } from "@/prisma/lib/prisma";

// GET: Fetch registrations for an event
export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const eventName = searchParams.get("eventName");

    if (!eventName) {
      return NextResponse.json(
        { error: "Event name is required." },
        { status: 400 }
      );
    }

    const registrations = await prisma.registration.findMany({
      where: {
        eventName,
      },
      orderBy: {
        date: "desc",
      },
    });

    return NextResponse.json(registrations, { status: 200 });
  } catch (error) {
    console.error("Fetch registrations error:", error);

    return NextResponse.json(
      { error: "Unable to fetch registrations." },
      { status: 500 }
    );
  }
}

// POST: Create a registration
export async function POST(request: Request) {
  try {
    const body = await request.json();

    const { eventName, name, email, phone, ticket } = body;

    if (
      typeof eventName !== "string" ||
      !eventName.trim() ||
      typeof name !== "string" ||
      name.trim().length < 2 ||
      typeof email !== "string" ||
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim()) ||
      typeof phone !== "string" ||
      !/^[0-9]{10}$/.test(phone.trim())
    ) {
      return NextResponse.json(
        { error: "Please provide valid registration details." },
        { status: 400 }
      );
    }

    const normalizedEmail = email.trim().toLowerCase();

    const existingRegistration = await prisma.registration.findFirst({
      where: {
        eventName: eventName.trim(),
        email: normalizedEmail,
        status: { not: "Cancelled" },
      },
    });

    if (existingRegistration) {
      return NextResponse.json(
        { error: "This email is already registered for the event." },
        { status: 409 }
      );
    }

    const registration = await prisma.registration.create({
      data: {
        eventName: eventName.trim(),
        name: name.trim(),
        email: normalizedEmail,
        phone: phone.trim(),
        ticket: typeof ticket === "string" ? ticket : "General",
        status: "Confirmed",
      },
    });

    return NextResponse.json(
      {
        message: "Registration successful!",
        registration,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Registration API error:", error);

    return NextResponse.json(
      { error: "Something went wrong. Please try again." },
      { status: 500 }
    );
  }
}
