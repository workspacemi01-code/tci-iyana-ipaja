import { RecordEditor } from "@/components/admin/record-editor";
import { adminRows } from "@/lib/admin-read";

export const dynamic = "force-dynamic";

export default async function Page() {
  const rows = await adminRows<Record<string, unknown>>("gallery", "sort_order");
  return (
    <RecordEditor
      table="gallery"
      title={"Gallery"}
      blurb={"Pictures of the church. Replace the stock photographs with real ones — this is the section a visitor uses to decide whether they would feel at home."}
      rows={rows}
      fields={[
        { name: "caption", label: "Caption" },
        { name: "image_url", label: "Photograph", type: "image" as const },
        { name: "sort_order", label: "Order", type: "number" as const },
        { name: "published", label: "Show on the website", type: "bool" as const },
      ]}
    />
  );
}
