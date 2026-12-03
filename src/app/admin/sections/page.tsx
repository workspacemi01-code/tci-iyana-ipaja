import { RecordEditor } from "@/components/admin/record-editor";
import { adminRows } from "@/lib/admin-read";

export const dynamic = "force-dynamic";

export default async function Page() {
  const rows = await adminRows<Record<string, unknown>>("sections", "sort_order", true);
  return (
    <RecordEditor
      table="sections"
      title={"Page text"}
      blurb={"Every block of writing on the home, about and giving pages. Leave a blank line between paragraphs. Page is \"home\", \"about\" or \"giving\"."}
      orderBy="sort_order"
      rows={rows}
      fields={[
        { name: "page", label: "Which page", placeholder: "home" },
        { name: "heading", label: "Heading" },
        { name: "body", label: "Text", type: "longtext" as const },
        { name: "image_public_id", label: "Image", type: "image" as const },
        { name: "video_url", label: "Video link" },
        { name: "link_label", label: "Button text", placeholder: "Plan your visit" },
        { name: "link_url", label: "Button link", placeholder: "/contact" },
        { name: "sort_order", label: "Order", type: "number" as const },
        { name: "published", label: "Show on the website", type: "bool" as const },
      ]}
    />
  );
}
