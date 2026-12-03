import { RecordEditor } from "@/components/admin/record-editor";
import { adminRows } from "@/lib/admin-read";

export const dynamic = "force-dynamic";

export default async function Page() {
  const rows = await adminRows<Record<string, unknown>>("partnership_tiers", "sort_order");
  return (
    <RecordEditor
      table="partnership_tiers"
      title={"Partnership tiers"}
      blurb={"Regular giving commitments. Amounts are in naira."}
      rows={rows}
      fields={[
        { name: "name", label: "Name", placeholder: "Partner" },
        { name: "amount_kobo", label: "Amount (kobo)", type: "number" as const, help: "In kobo — 500000 is NGN 5,000." },
        { name: "cadence", label: "How often", placeholder: "monthly" },
        { name: "description", label: "Description", type: "longtext" as const },
        { name: "highlight", label: "Highlight this one", type: "bool" as const },
        { name: "sort_order", label: "Order", type: "number" as const },
        { name: "published", label: "Show on the website", type: "bool" as const },
      ]}
    />
  );
}
