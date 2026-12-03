import { RecordEditor } from "@/components/admin/record-editor";
import { adminRows } from "@/lib/admin-read";

export const dynamic = "force-dynamic";

export default async function Page() {
  const rows = await adminRows<Record<string, unknown>>("leaders", "sort_order", true);
  return (
    <RecordEditor
      table="leaders"
      title={"Leadership"}
      blurb={"The pastor and the leadership team. Nothing appears on the About page until you add it here — no names were invented."}
      orderBy="sort_order"
      rows={rows}
      fields={[
        { name: "name", label: "Full name" },
        { name: "role", label: "Role", placeholder: "Senior Pastor" },
        { name: "bio", label: "Short biography", type: "longtext" as const },
        { name: "photo_public_id", label: "Photograph", type: "image" as const },
        { name: "sort_order", label: "Order", type: "number" as const },
        { name: "published", label: "Show on the website", type: "bool" as const },
      ]}
    />
  );
}
