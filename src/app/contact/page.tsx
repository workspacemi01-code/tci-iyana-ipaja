import type { Metadata } from "next";
import { Band, H2 } from "@/components/blocks";
import { ContactForm } from "@/components/contact-form";
import { getServiceTimes, getSettings } from "@/lib/content";

export const metadata: Metadata = { title: "Contact" };
export const revalidate = 60;

export default async function ContactPage() {
  const [settings, services] = await Promise.all([
    getSettings(),
    getServiceTimes(),
  ]);

  const details = (
    [
      ["Address", settings.address],
      ["Phone", settings.phone],
      ["WhatsApp", settings.whatsapp],
      ["Email", settings.email],
    ] as const
  ).filter(([, v]) => v.trim() !== "");

  return (
    <>
      <Band>
        <span className="eyebrow">Contact</span>
        <h1 style={{ fontSize: "clamp(28px, 5vw, 44px)", marginTop: 8 }}>
          Come and worship with us
        </h1>
      </Band>

      <Band tint>
        <div
          style={{
            display: "grid",
            gap: 28,
            gridTemplateColumns: "repeat(auto-fit, minmax(290px, 1fr))",
            alignItems: "start",
          }}
        >
          <div>
            <H2>Find us</H2>
            {details.length === 0 ? (
              /* Nothing plausible-looking is printed. A made-up address on a
                 church site sends somebody across Lagos to a locked gate. */
              <p style={{ color: "var(--ink-2)" }}>
                The church&rsquo;s address and phone number have not been added
                yet. They can be set in the admin dashboard.
              </p>
            ) : (
              <dl style={{ display: "grid", gap: 12, margin: 0 }}>
                {details.map(([label, value]) => (
                  <div key={label}>
                    <dt className="eyebrow">{label}</dt>
                    <dd style={{ margin: "3px 0 0", fontSize: 16 }}>
                      {label === "Phone" || label === "WhatsApp" ? (
                        <a href={`tel:${value.replace(/\s+/g, "")}`}>{value}</a>
                      ) : label === "Email" ? (
                        <a href={`mailto:${value}`}>{value}</a>
                      ) : (
                        value
                      )}
                    </dd>
                  </div>
                ))}
              </dl>
            )}

            {services.length > 0 && (
              <div style={{ marginTop: 24 }}>
                <div className="eyebrow" style={{ marginBottom: 8 }}>
                  Service times
                </div>
                <ul style={{ margin: 0, paddingLeft: 18, lineHeight: 1.9 }}>
                  {services.map((s) => (
                    <li key={s.id}>
                      {s.day ? `${s.day} — ` : ""}
                      {s.title}
                      {s.time_text ? `, ${s.time_text}` : ""}
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {settings.map_url && (
              <p style={{ marginTop: 20 }}>
                <a className="btn btn-ghost" href={settings.map_url} target="_blank" rel="noreferrer noopener">
                  Open in Maps
                </a>
              </p>
            )}
          </div>

          <div>
            <H2>Send a message</H2>
            <ContactForm />
          </div>
        </div>
      </Band>
    </>
  );
}
