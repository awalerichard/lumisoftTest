import { NextResponse } from "next/server";
import { authorizeDashboardRequest } from "../../../../lib/server/dashboard-auth";

export async function GET(request) {
  const access = await authorizeDashboardRequest(request);
  if (access.response) return access.response;

  const { data, error } = await access.service
    .from("reservations")
    .select(
      "id, confirmation_code, status, booking_date, start_time, party_size, guest_name, guest_phone, notes, created_at",
    )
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
