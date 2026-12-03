import { RecordEditor } from "@/components/admin/record-editor";
import { adminRows } from "@/lib/admin-read";

export const dynamic = "force-dynamic";

export default async function Page() {
  const rows = await adminRows<Record<string, unknown>>("service_times", "sort_order", true);
  return (
    <RecordEditor
      table="service_times"
      title={"Service times"}
      blurb={"The most-asked question a church website answers. Times are free text, so \"First Sunday only\" is sayable."}
      orderBy="sort_order"
      rows={rows}
      fields={[
        { name: "title", label: "Name", placeholder: "Sunday Worship" },
        { name: "day", label: "Day", placeholder: "Sunday" },
        { name: "time_text", label: "Time", placeholder: "8:00 AM" },
        { name: "note", label: "Note", placeholder: "Communion on the first Sunday" },
        { name: "sort_order", label: "Order", type: "number" as const },
        { name: "published", label: "Show on the website", type: "bool" as const },
      ]}
    />
  );
}
