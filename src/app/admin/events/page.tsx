import { RecordEditor } from "@/components/admin/record-editor";
import { adminRows } from "@/lib/admin-read";

export const dynamic = "force-dynamic";

export default async function Page() {
  const rows = await adminRows<Record<string, unknown>>("events", "starts_at", true);
  return (
    <RecordEditor
      table="events"
      title={"Events"}
      blurb={"Programmes, conventions and special services. An event with no date still shows — for \"dates to be announced\"."}
      orderBy="starts_at"
      rows={rows}
      fields={[
        { name: "title", label: "Title" },
        { name: "starts_at", label: "Starts", type: "datetime" as const },
        { name: "ends_at", label: "Ends", type: "datetime" as const },
        { name: "location", label: "Where" },
        { name: "description", label: "Details", type: "longtext" as const },
        { name: "image_public_id", label: "Flyer or photo", type: "image" as const },
        { name: "link_url", label: "Link", help: "Optional. A registration form, for instance." },
        { name: "published", label: "Show on the website", type: "bool" as const },
      ]}
    />
  );
}
