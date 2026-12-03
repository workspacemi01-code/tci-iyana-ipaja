"use client";

/**
 * Pick or replace an image.
 *
 * Uploads straight from the browser to Cloudinary with an UNSIGNED preset, so
 * no image ever travels through our server and the API secret stays where it
 * belongs. An unsigned preset is the one Cloudinary credential that is safe to
 * publish: it can only create, into whatever folder the preset pins, and it
 * cannot read or delete anything.
 *
 * What gets stored is the public id, never the URL — lib/cloudinary.ts builds a
 * sized URL per use, so one photo serves a 2000px hero and a 96px avatar.
 */
import * as React from "react";
import { imageUrl } from "@/lib/cloudinary";
import { PUBLIC, uploadsReady } from "@/lib/env";

export function ImageField({
  label,
  value,
  onChange,
}: {
  label: string;
  value: string;
  onChange: (publicId: string) => void;
}) {
  const [busy, setBusy] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  const preview = imageUrl(value, { width: 240, height: 160 });

  async function upload(file: File) {
    setBusy(true);
    setError(null);
    try {
      const form = new FormData();
      form.append("file", file);
      form.append("upload_preset", PUBLIC.cloudinaryPreset);

      const res = await fetch(
        `https://api.cloudinary.com/v1_1/${PUBLIC.cloudinaryCloud}/image/upload`,
        { method: "POST", body: form },
      );
      const body = await res.json();
      if (!res.ok || !body.public_id) {
        throw new Error(body?.error?.message ?? "Cloudinary refused the upload.");
      }
      onChange(body.public_id as string);
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div style={{ display: "grid", gap: 6 }}>
      <span style={{ fontSize: 14, fontWeight: 600 }}>{label}</span>

      <div style={{ display: "flex", gap: 12, alignItems: "center", flexWrap: "wrap" }}>
        {preview && (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={preview}
            alt=""
            style={{ width: 120, height: 80, objectFit: "cover", borderRadius: 8, border: "1px solid var(--line)" }}
          />
        )}

        {uploadsReady() ? (
          <label className="btn btn-ghost" style={{ fontSize: 14, cursor: "pointer" }}>
            {busy ? "Uploading…" : value ? "Replace image" : "Upload image"}
            <input
              type="file"
              accept="image/*"
              hidden
              disabled={busy}
              onChange={(e) => {
                const f = e.target.files?.[0];
                if (f) upload(f);
                e.target.value = "";
              }}
            />
          </label>
        ) : (
          <span style={{ fontSize: 13, color: "var(--ink-2)" }}>
            Image upload is not set up yet. You can paste a Cloudinary id or a
            full image URL below.
          </span>
        )}

        {value && (
          <button type="button" className="btn btn-ghost" style={{ fontSize: 14 }} onClick={() => onChange("")}>
            Remove
          </button>
        )}
      </div>

      {/* Always editable by hand as well. Somebody who already has the image in
          Cloudinary should not have to re-upload it to use it here. */}
      <input
        className="field"
        placeholder="Cloudinary id or image URL"
        value={value}
        onChange={(e) => onChange(e.target.value)}
      />

      {error && <p style={{ margin: 0, fontSize: 13, color: "#b3261e" }}>{error}</p>}
    </div>
  );
}
