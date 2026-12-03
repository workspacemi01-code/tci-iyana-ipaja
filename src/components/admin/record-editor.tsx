"use client";

/**
 * One editor, every list.
 *
 * Service times, leaders, sermons, events, page sections and giving accounts are
 * all the same job: show the rows, change a field, add one, delete one. Written
 * once and configured per table, so there is a single place where "save" is
 * correct rather than seven places where it is nearly correct.
 *
 * Writes go through the browser client with the anon key. That is not a
 * loophole: schema.sql grants writes only to a user whose id is in `admins`, so
 * Postgres refuses anybody else regardless of what this component does. The
 * admin layout's check is a courtesy; this is the enforcement.
 */
import * as React from "react";
import { browserClient } from "@/lib/supabase-browser";
import { ImageField } from "./image-field";

export type FieldSpec = {
  name: string;
  label: string;
  type?: "text" | "longtext" | "number" | "date" | "datetime" | "bool" | "image" | "kobo-list";
  placeholder?: string;
  help?: string;
};

type Row = Record<string, unknown> & { id?: string };

export function RecordEditor({
  table,
  fields,
  rows,
  title,
  blurb,
  orderBy = "sort_order",
}: {
  table: string;
  fields: FieldSpec[];
  rows: Row[];
  title: string;
  blurb?: string;
  orderBy?: string;
}) {
  const [items, setItems] = React.useState<Row[]>(rows);
  const [savingId, setSavingId] = React.useState<string | null>(null);
  const [error, setError] = React.useState<string | null>(null);
  const [dirty, setDirty] = React.useState<Set<string>>(new Set());

  const sb = React.useMemo(() => browserClient(), []);

  function edit(id: string, name: string, value: unknown) {
    setItems((list) => list.map((r) => (r.id === id ? { ...r, [name]: value } : r)));
    setDirty((d) => new Set(d).add(id));
  }

  async function save(row: Row) {
    if (!row.id) return;
    setSavingId(row.id);
    setError(null);
    const { id, ...rest } = row;
    const { error } = await sb.from(table).update(rest).eq("id", id);
    if (error) setError(error.message);
    else
      setDirty((d) => {
        const next = new Set(d);
        next.delete(id);
        return next;
      });
    setSavingId(null);
  }

  async function add() {
    setError(null);
    /* A blank row with the next sort order, saved immediately so it has an id
       and every later edit is a plain update. A "new" row held only in memory
       is a row somebody loses by navigating away. */
    const next = {
      ...Object.fromEntries(
        fields
          .filter((f) => f.type !== "image" && f.type !== "bool")
          .map((f) => [f.name, f.type === "number" ? 0 : ""]),
      ),
      [orderBy]: (items.length + 1) * 10,
    };
    const { data, error } = await sb.from(table).insert(next).select().single();
    if (error) setError(error.message);
    else if (data) setItems((list) => [...list, data as Row]);
  }

  async function remove(id: string) {
    setError(null);
    const { error } = await sb.from(table).delete().eq("id", id);
    if (error) setError(error.message);
    else setItems((list) => list.filter((r) => r.id !== id));
  }

  return (
    <section style={{ display: "grid", gap: 16 }}>
      <div>
        <h2 style={{ fontSize: 20 }}>{title}</h2>
        {blurb && (
          <p style={{ margin: "6px 0 0", color: "var(--ink-2)", fontSize: 14, maxWidth: "70ch", lineHeight: 1.6 }}>
            {blurb}
          </p>
        )}
      </div>

      {error && (
        <p className="card" style={{ padding: 12, margin: 0, color: "#b3261e", fontSize: 14 }}>
          {error}
        </p>
      )}

      {items.length === 0 && (
        <p style={{ color: "var(--ink-2)", fontSize: 14 }}>
          Nothing here yet. Use &ldquo;Add&rdquo; below.
        </p>
      )}

      {items.map((row) => {
        const id = String(row.id);
        return (
          <div key={id} className="card" style={{ padding: 18, display: "grid", gap: 14 }}>
            {fields.map((f) => (
              <Field key={f.name} spec={f} value={row[f.name]} onChange={(v) => edit(id, f.name, v)} />
            ))}

            <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
              <button
                type="button"
                className="btn btn-brand"
                disabled={savingId === id || !dirty.has(id)}
                onClick={() => save(row)}
              >
                {savingId === id ? "Saving…" : dirty.has(id) ? "Save changes" : "Saved"}
              </button>
              <button
                type="button"
                className="btn btn-ghost"
                onClick={() => {
                  /* Named, not "Are you sure?". A confirm that does not say
                     what it is about to destroy is a confirm people click
                     through without reading. */
                  const label = String(row.title ?? row.name ?? row.label ?? row.heading ?? "this entry");
                  if (confirm(`Delete "${label}"? This cannot be undone.`)) remove(id);
                }}
              >
                Delete
              </button>
            </div>
          </div>
        );
      })}

      <div>
        <button type="button" className="btn btn-ghost" onClick={add}>
          Add
        </button>
      </div>
    </section>
  );
}

function Field({
  spec,
  value,
  onChange,
}: {
  spec: FieldSpec;
  value: unknown;
  onChange: (v: unknown) => void;
}) {
  const id = `f-${spec.name}-${React.useId()}`;
  const str = value == null ? "" : String(value);

  if (spec.type === "image") {
    return <ImageField label={spec.label} value={str} onChange={onChange} />;
  }

  if (spec.type === "bool") {
    return (
      <label style={{ display: "flex", gap: 8, alignItems: "center", fontSize: 14, fontWeight: 600 }}>
        <input type="checkbox" checked={Boolean(value)} onChange={(e) => onChange(e.target.checked)} />
        {spec.label}
      </label>
    );
  }

  if (spec.type === "kobo-list") {
    /* Stored as kobo in an int[]; typed as naira, because nobody editing a
       church website thinks in kobo. */
    const naira = Array.isArray(value) ? (value as number[]).map((k) => k / 100).join(", ") : "";
    return (
      <div style={{ display: "grid", gap: 6 }}>
        <label htmlFor={id} style={{ fontSize: 14, fontWeight: 600 }}>
          {spec.label}
        </label>
        <input
          id={id}
          className="field"
          defaultValue={naira}
          placeholder="5000, 10000, 20000"
          onBlur={(e) =>
            onChange(
              e.target.value
                .split(",")
                .map((n) => Math.round(Number(n.trim()) * 100))
                .filter((n) => Number.isFinite(n) && n > 0),
            )
          }
        />
        <span style={{ fontSize: 13, color: "var(--ink-2)" }}>
          Amounts in naira, separated by commas. These become the quick-pick
          buttons on the giving page.
        </span>
      </div>
    );
  }

  const common = {
    id,
    className: "field",
    value: str,
    placeholder: spec.placeholder,
  };

  return (
    <div style={{ display: "grid", gap: 6 }}>
      <label htmlFor={id} style={{ fontSize: 14, fontWeight: 600 }}>
        {spec.label}
      </label>
      {spec.type === "longtext" ? (
        <textarea {...common} rows={5} onChange={(e) => onChange(e.target.value)} />
      ) : (
        <input
          {...common}
          type={
            spec.type === "number"
              ? "number"
              : spec.type === "date"
                ? "date"
                : spec.type === "datetime"
                  ? "datetime-local"
                  : "text"
          }
          onChange={(e) =>
            onChange(spec.type === "number" ? Number(e.target.value) : e.target.value)
          }
        />
      )}
      {spec.help && <span style={{ fontSize: 13, color: "var(--ink-2)" }}>{spec.help}</span>}
    </div>
  );
}
