"use client";

import { useCallback, useEffect, useState } from "react";
import { getAccessToken } from "../../lib/supabaseClient";
import styles from "./ReservationsTable.module.css";
import { useTheme } from "../../contexts";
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

export default function ReservationsTable() {
  const [reservations, setReservations] = useState([]);
  const { theme } = useTheme();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [query, setQuery] = useState("");
  const [editing, setEditing] = useState(null);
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

  // ----- Edit -----
  const startEdit = (r) =>
    setEditing({
      confirmation_code: r.confirmation_code,
      guest_name: r.guest_name,
      booking_date: r.booking_date || "",
      start_time: r.start_time ? r.start_time.slice(0, 5) : "",
      party_size: r.party_size,
      notes: r.notes === "no" ? "" : r.notes || "",
    });

  const saveEdit = async (e) => {
    e.preventDefault();
    setBusy(true);
    setNotice(null);
    try {
      const res = await authedFetch(
        `/api/admin/reservations/${encodeURIComponent(editing.confirmation_code)}`,
        { method: "PATCH", body: JSON.stringify(editing) },
      );
      if (!res.ok) throw new Error(await readError(res));
      setEditing(null);
      setNotice({ text: "Reservation updated.", isError: false });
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

      {editing && (
        <div
          className={styles.overlay}
          onClick={() => !busy && setEditing(null)}
        >
          <form
            className={`${styles.modal} ${theme === "dark" ? styles.modalDark : styles.modalLight}`}
            onClick={(e) => e.stopPropagation()}
            onSubmit={saveEdit}
          >
            <h3>Edit reservation {editing.confirmation_code}</h3>

            <label className={styles.field}>
              Guest name
              <input type="text" value={editing.guest_name} disabled />
              <div className={styles.hint}>
                Used to identify the booking, so it can’t be changed here.
              </div>
            </label>

            <label className={styles.field}>
              Date
              <input
                type="date"
                required
                value={editing.booking_date}
                onChange={(e) =>
                  setEditing({ ...editing, booking_date: e.target.value })
                }
              />
            </label>

            <label className={styles.field}>
              Time
              <input
                type="time"
                required
                value={editing.start_time}
                onChange={(e) =>
                  setEditing({ ...editing, start_time: e.target.value })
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
                value={editing.party_size}
                onChange={(e) =>
                  setEditing({ ...editing, party_size: e.target.value })
                }
              />
            </label>

            <label className={styles.field}>
              Notes
              <textarea
                rows={3}
                value={editing.notes}
                onChange={(e) =>
                  setEditing({ ...editing, notes: e.target.value })
                }
              />
            </label>

            <div className={styles.modalActions}>
              <button
                type="button"
                className={styles.btn}
                onClick={() => setEditing(null)}
                disabled={busy}
              >
                Cancel
              </button>
              <button
                type="submit"
                className={`${styles.btn} ${styles.btnPrimary}`}
                disabled={busy}
              >
                {busy ? "Saving…" : "Save changes"}
              </button>
            </div>
          </form>
        </div>
      )}
    </section>
  );
}
