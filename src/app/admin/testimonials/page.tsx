import { RecordEditor } from "@/components/admin/record-editor";
import { adminRows } from "@/lib/admin-read";

export const dynamic = "force-dynamic";

export default async function Page() {
  const rows = await adminRows<Record<string, unknown>>("testimonials", "sort_order");
  return (
    <RecordEditor
      table="testimonials"
      title={"Testimonies"}
      blurb={"The seeded entries are WRITTEN EXAMPLES, not real people. Replace them with testimonies a member has given you permission to publish, and delete the rest."}
      rows={rows}
      fields={[
        { name: "name", label: "Name" },
        { name: "role", label: "Description", placeholder: "Member since 2019" },
        { name: "body", label: "Testimony", type: "longtext" as const },
        { name: "photo_url", label: "Photograph", type: "image" as const },
        { name: "sort_order", label: "Order", type: "number" as const },
        { name: "published", label: "Show on the website", type: "bool" as const },
      ]}
    />
  );
}
