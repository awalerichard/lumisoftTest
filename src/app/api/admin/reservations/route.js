import { NextResponse } from "next/server";
import { authorizeDashboardRequest } from "../../../../lib/server/dashboard-auth";

const canManage = (role) =>
  ["owner", "admin"].includes(String(role || "").toLowerCase());

export async function GET(request) {
  const access = await authorizeDashboardRequest(request);
  if (access.response) return access.response;

  const { data, error } = await access.service
    .from("reservations")
    .select(
      "id, confirmation_code, status, booking_date, start_time, party_size, guest_name, guest_phone, notes, created_at",
    )
    .eq("restaurant_id", access.restaurantId)
    .order("booking_date", { ascending: false, nullsFirst: false })
    .order("start_time", { ascending: false });

  if (error) {
    console.error("List reservations error:", error);
    return NextResponse.json(
      { message: "Failed to load reservations" },
      { status: 500 },
    );
  }

  return NextResponse.json({ reservations: data });
}

export async function POST(request) {
  const access = await authorizeDashboardRequest(request);
  if (access.response) return access.response;
  if (!canManage(access.role)) {
    return NextResponse.json({ message: "Not allowed" }, { status: 403 });
  }

  const body = await request.json().catch(() => ({}));
  const {
    guest_name,
    guest_phone,
    booking_date,
    start_time,
    party_size,
    notes,
  } = body;

  const name = String(guest_name ?? "").trim();
  const phone = String(guest_phone ?? "").trim();
  if (!name) {
    return NextResponse.json(
      { message: "Guest name is required" },
      { status: 400 },
    );
  }
  if (!phone || phone.length > 30) {
    return NextResponse.json(
      { message: "A phone number is required" },
      { status: 400 },
    );
  }
  if (!/^\d{4}-\d{2}-\d{2}$/.test(String(booking_date || ""))) {
    return NextResponse.json(
      { message: "Date must be YYYY-MM-DD" },
      { status: 400 },
    );
  }
  const time = String(start_time || "").slice(0, 5);
  if (!/^([01]\d|2[0-3]):[0-5]\d$/.test(time)) {
    return NextResponse.json(
      { message: "Time must be HH:MM" },
      { status: 400 },
    );
  }
  const size = Number(party_size);
  if (!Number.isInteger(size) || size < 1) {
    return NextResponse.json(
      { message: "Party size must be a positive whole number" },
      { status: 400 },
    );
  }
  const cleanNotes = String(notes ?? "").trim();

  const { data, error } = await access.service.rpc("create_reservation", {
    p_restaurant_id: access.restaurantId,
    p_guest_name: name,
    p_guest_phone: phone,
    p_booking_date: booking_date,
    p_start_time: time,
    p_party_size: size,
    p_notes: cleanNotes || "no",
  });

  if (error) {
    console.error("create_reservation error:", error);
    if (error.code === "P0001") {
      return NextResponse.json({ message: error.message }, { status: 400 });
    }
    const detail =
      process.env.NODE_ENV !== "production" ? ` (${error.message})` : "";
    return NextResponse.json(
      { message: `Unable to create reservation${detail}` },
      { status: 500 },
    );
  }
  if (!data || data.success !== true) {
    return NextResponse.json(
      { message: data?.message || "Could not create the reservation" },
      { status: 400 },
    );
  }

  return NextResponse.json({ ok: true, result: data }, { status: 201 });
}
