"use client";

import { useCallback, useEffect, useState } from "react";
import { getAccessToken } from "../../lib/supabaseClient";
import { useTheme } from "../../contexts";
import styles from "./ReservationsTable.module.css";

// fetch() that automatically attaches the login token
async function authedFetch(url, options = {}) {
  const token = await getAccessToken();
  if (!token) throw new Error("You are not signed in");
  return fetch(url, {
    cache: "no-store",
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...(options.headers || {}),
      Authorization: `Bearer ${token}`,
    },
  });
}

async function readError(res) {
  const body = await res.json().catch(() => ({}));
  return body.message || `Request failed (${res.status})`;
}

// Today's date in the browser's own time zone, as YYYY-MM-DD
function todayLocal() {
  const d = new Date();
  d.setMinutes(d.getMinutes() - d.getTimezoneOffset());
  return d.toISOString().slice(0, 10);
}

const emptyForm = () => ({
  mode: "add",
  guest_name: "",
  guest_phone: "",
  booking_date: "",
  start_time: "",
  party_size: 2,
  notes: "",
});

export default function ReservationsTable() {
  const { theme } = useTheme();
  const [reservations, setReservations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [query, setQuery] = useState("");
  const [form, setForm] = useState(null); // null = dialog closed
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState(null); // { text, isError }

  const load = useCallback(async (silent = false) => {
    if (!silent) setLoading(true);
    try {
      const res = await authedFetch("/api/admin/reservations");
      if (!res.ok) throw new Error(await readError(res));
      const json = await res.json();
      setReservations(json.reservations || []);
      setError("");
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  // ----- Find: filter the loaded rows -----
  const q = query.trim().toLowerCase();
  const visible = q
    ? reservations.filter((r) =>
        [r.confirmation_code, r.guest_name, r.guest_phone, r.booking_date].some(
          (v) =>
            String(v ?? "")
              .toLowerCase()
              .includes(q),
        ),
      )
    : reservations;

  // ----- Open the dialog -----
  const startAdd = () => {
    setNotice(null);
    setForm(emptyForm());
  };

  const startEdit = (r) => {
    setNotice(null);
    setForm({
      mode: "edit",
      confirmation_code: r.confirmation_code,
      guest_name: r.guest_name,
      booking_date: r.booking_date || "",
      start_time: r.start_time ? r.start_time.slice(0, 5) : "",
      party_size: r.party_size,
      notes: r.notes === "no" ? "" : r.notes || "",
    });
  };

  // ----- Save (add or edit) -----
  const submitForm = async (e) => {
    e.preventDefault();
    const isAdd = form.mode === "add";
    setBusy(true);
    setNotice(null);
    try {
      const url = isAdd
        ? "/api/admin/reservations"
        : `/api/admin/reservations/${encodeURIComponent(form.confirmation_code)}`;

      const res = await authedFetch(url, {
        method: isAdd ? "POST" : "PATCH",
        body: JSON.stringify(form),
      });
      if (!res.ok) throw new Error(await readError(res));

      const json = await res.json().catch(() => ({}));
      const code =
        json.result?.confirmation_code ||
        json.result?.reservation?.confirmation_code;

      setForm(null);
      setNotice({
        text: isAdd
          ? `Reservation created${code ? ` (code ${code})` : ""}.`
          : "Reservation updated.",
        isError: false,
      });
      await load(true);
    } catch (err) {
      setNotice({ text: err.message, isError: true });
    } finally {
      setBusy(false);
    }
  };

  // ----- Delete -----
  const remove = async (r) => {
    const ok = window.confirm(
      `Permanently delete the reservation for ${r.guest_name} (${r.confirmation_code})?`,
    );
    if (!ok) return;
    setBusy(true);
    setNotice(null);
    try {
      const res = await authedFetch(
        `/api/admin/reservations/${encodeURIComponent(r.confirmation_code)}`,
        { method: "DELETE" },
      );
      if (!res.ok) throw new Error(await readError(res));
      setNotice({ text: "Reservation deleted.", isError: false });
      await load(true);
    } catch (err) {
      setNotice({ text: err.message, isError: true });
    } finally {
      setBusy(false);
    }
  };

  if (loading) return <p className={styles.message}>Loading reservations…</p>;
  if (error)
    return <p className={styles.error}>Could not load reservations: {error}</p>;

  const isAdd = form?.mode === "add";

  return (
    <section>
      <div className={styles.toolbar}>
        <input
          className={styles.search}
          type="search"
          placeholder="Search by code, name, phone or date"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
        <span>
          {visible.length} of {reservations.length}
        </span>
        <button
          className={styles.btn}
          onClick={() => load(true)}
          disabled={busy}
        >
          Refresh
        </button>
        <button
          className={`${styles.btn} ${styles.btnPrimary}`}
          onClick={startAdd}
          disabled={busy}
        >
          + Add reservation
        </button>
      </div>

      {notice && (
        <div
          className={`${styles.notice} ${notice.isError ? styles.noticeError : ""}`}
        >
          {notice.text}
        </div>
      )}

      {visible.length === 0 ? (
        <p className={styles.message}>
          {reservations.length === 0
            ? "No reservations yet."
            : "No reservations match your search."}
        </p>
      ) : (
        <div className={styles.wrapper}>
          <table className={styles.table}>
            <thead>
              <tr>
                <th>Code</th>
                <th>Date</th>
                <th>Time</th>
                <th>Guest</th>
                <th>Phone</th>
                <th>Party</th>
                <th>Status</th>
                <th>Notes</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {visible.map((r) => (
                <tr key={r.id}>
                  <td>{r.confirmation_code}</td>
                  <td>{r.booking_date || "—"}</td>
                  <td>{r.start_time ? r.start_time.slice(0, 5) : "—"}</td>
                  <td>{r.guest_name}</td>
                  <td>{r.guest_phone}</td>
                  <td>{r.party_size}</td>
                  <td>
                    <span className={styles.status}>{r.status}</span>
                  </td>
                  <td className={styles.notes}>{r.notes}</td>
                  <td>
                    <div className={styles.actions}>
                      <button
                        className={styles.btn}
                        onClick={() => startEdit(r)}
                        disabled={busy}
                      >
                        Edit
                      </button>
                      <button
                        className={`${styles.btn} ${styles.btnDanger}`}
                        onClick={() => remove(r)}
                        disabled={busy}
                      >
                        Delete
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {form && (
        <div className={styles.overlay} onClick={() => !busy && setForm(null)}>
          <form
            className={`${styles.modal} ${theme === "dark" ? styles.modalDark : styles.modalLight}`}
            onClick={(e) => e.stopPropagation()}
            onSubmit={submitForm}
          >
            <h3>
              {isAdd
                ? "New reservation"
                : `Edit reservation ${form.confirmation_code}`}
            </h3>

            <label className={styles.field}>
              Guest name
              <input
                type="text"
                required
                value={form.guest_name}
                disabled={!isAdd}
                onChange={(e) =>
                  setForm({ ...form, guest_name: e.target.value })
                }
              />
              {!isAdd && (
                <div className={styles.hint}>
                  Used to identify the booking, so it can’t be changed here.
                </div>
              )}
            </label>

            {isAdd && (
              <label className={styles.field}>
                Phone
                <input
                  type="tel"
                  required
                  value={form.guest_phone}
                  onChange={(e) =>
                    setForm({ ...form, guest_phone: e.target.value })
                  }
                />
              </label>
            )}

            <label className={styles.field}>
              Date
              <input
                type="date"
                required
                min={isAdd ? todayLocal() : undefined}
                value={form.booking_date}
                onChange={(e) =>
                  setForm({ ...form, booking_date: e.target.value })
                }
              />
            </label>

            <label className={styles.field}>
              Time
              <input
                type="time"
                required
                value={form.start_time}
                onChange={(e) =>
                  setForm({ ...form, start_time: e.target.value })
                }
              />
            </label>

            <label className={styles.field}>
              Party size
              <input
                type="number"
                min="1"
                step="1"
                required
                value={form.party_size}
                onChange={(e) =>
                  setForm({ ...form, party_size: e.target.value })
                }
              />
            </label>

            <label className={styles.field}>
              Notes
              <textarea
                rows={3}
                value={form.notes}
                onChange={(e) => setForm({ ...form, notes: e.target.value })}
              />
            </label>

            <div className={styles.modalActions}>
              <button
                type="button"
                className={styles.btn}
                onClick={() => setForm(null)}
                disabled={busy}
              >
                Cancel
              </button>
              <button
                type="submit"
                className={`${styles.btn} ${styles.btnPrimary}`}
                disabled={busy}
              >
                {busy
                  ? "Saving…"
                  : isAdd
                    ? "Create reservation"
                    : "Save changes"}
              </button>
            </div>
          </form>
        </div>
      )}
    </section>
  );
}
