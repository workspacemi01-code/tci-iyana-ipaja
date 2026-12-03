import { RecordEditor } from "@/components/admin/record-editor";
import { adminRows } from "@/lib/admin-read";

export const dynamic = "force-dynamic";

export default async function Page() {
  const rows = await adminRows<Record<string, unknown>>("impact_stats", "sort_order");
  return (
    <RecordEditor
      table="impact_stats"
      title={"Impact numbers"}
      blurb={"The counters on the home page. These are CLAIMS — people ask about them, so use figures the church can stand behind. The seeded ones are round placeholders."}
      rows={rows}
      fields={[
        { name: "value", label: "Number", placeholder: "5,000+" },
        { name: "label", label: "What it counts", placeholder: "Lives touched" },
        { name: "sort_order", label: "Order", type: "number" as const },
        { name: "published", label: "Show on the website", type: "bool" as const },
      ]}
    />
  );
}
