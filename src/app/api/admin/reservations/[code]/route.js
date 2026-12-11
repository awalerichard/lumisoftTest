import { NextResponse } from "next/server";
import { authorizeDashboardRequest } from "../../../../../lib/server/dashboard-auth";

const canManage = (role) =>
  ["owner", "admin"].includes(String(role || "").toLowerCase());

export async function PATCH(request, { params }) {
  const access = await authorizeDashboardRequest(request);
  if (access.response) return access.response;
  if (!canManage(access.role)) {
    return NextResponse.json({ message: "Not allowed" }, { status: 403 });
  }

  const { code } = await params;
  const body = await request.json().catch(() => ({}));
  const { guest_name, booking_date, start_time, party_size, notes } = body;

  if (!guest_name || !String(guest_name).trim()) {
    return NextResponse.json(
      { message: "Guest name is required" },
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

  const { data, error } = await access.service.rpc("modify_reservation", {
    p_restaurant_id: access.restaurantId,
    p_confirmation_code: String(code).trim(),
    p_guest_name: String(guest_name).trim(),
    p_booking_date: booking_date,
    p_booking_time: time,
    p_party_size: size,
    p_notes: cleanNotes || "no",
  });

  if (error) {
    console.error("modify_reservation error:", error);
    if (error.code === "P0001") {
      return NextResponse.json({ message: error.message }, { status: 400 });
    }
    const detail =
      process.env.NODE_ENV !== "production" ? ` (${error.message})` : "";
    return NextResponse.json(
      { message: `Unable to update reservation${detail}` },
      { status: 500 },
    );
  }
  if (!data || data.success !== true) {
    return NextResponse.json(
      { message: data?.message || "Reservation not found" },
      { status: 404 },
    );
  }

  return NextResponse.json({ ok: true, reservation: data.reservation });
}

export async function DELETE(request, { params }) {
  const access = await authorizeDashboardRequest(request);
  if (access.response) return access.response;
  if (!canManage(access.role)) {
    return NextResponse.json({ message: "Not allowed" }, { status: 403 });
  }

  const { code } = await params;

  const { data: matches, error: findError } = await access.service
    .from("reservations")
    .select("id")
    .eq("confirmation_code", code)
    .eq("restaurant_id", access.restaurantId);

  if (findError) {
    console.error("Delete lookup error:", findError);
    return NextResponse.json(
      { message: "Unable to delete reservation" },
      { status: 500 },
    );
  }
  if (!matches?.length) {
    return NextResponse.json(
      { message: "Reservation not found" },
      { status: 404 },
    );
  }
  if (matches.length > 1) {
    return NextResponse.json(
      { message: "Confirmation code is not unique" },
      { status: 409 },
    );
  }

  const { error } = await access.service
    .from("reservations")
    .delete()
    .eq("id", matches[0].id);

  if (error) {
    console.error("Delete reservation error:", error);
    return NextResponse.json(
      { message: "Unable to delete reservation" },
      { status: 500 },
    );
  }

  return NextResponse.json({ ok: true });
}
