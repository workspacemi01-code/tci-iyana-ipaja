import { RecordEditor } from "@/components/admin/record-editor";
import { adminRows } from "@/lib/admin-read";

export const dynamic = "force-dynamic";

export default async function Page() {
  const rows = await adminRows<Record<string, unknown>>("hero_slides", "sort_order");
  return (
    <RecordEditor
      table="hero_slides"
      title={"Home page banner"}
      blurb={"The big banner at the top. One row is a still banner; two or more rotate every six seconds."}
      rows={rows}
      fields={[
        { name: "heading", label: "Heading" },
        { name: "subheading", label: "Subheading", type: "longtext" as const },
        { name: "image_url", label: "Background image", type: "image" as const },
        { name: "link_label", label: "Button text" },
        { name: "link_url", label: "Button link", placeholder: "/contact" },
        { name: "sort_order", label: "Order", type: "number" as const },
        { name: "published", label: "Show on the website", type: "bool" as const },
      ]}
    />
  );
}
