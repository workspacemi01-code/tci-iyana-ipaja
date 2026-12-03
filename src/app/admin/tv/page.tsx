import { RecordEditor } from "@/components/admin/record-editor";
import { adminRows } from "@/lib/admin-read";

export const dynamic = "force-dynamic";

export default async function Page() {
  const rows = await adminRows<Record<string, unknown>>("videos", "sort_order");
  return (
    <RecordEditor
      table="videos"
      title={"TCI TV"}
      blurb={"The channel. Paste a YouTube or Facebook link and it plays on the site. Tick \"Live now\" on exactly one row — that is the one the home page leads with."}
      rows={rows}
      fields={[
        { name: "title", label: "Title" },
        { name: "description", label: "Description", type: "longtext" as const },
        { name: "video_url", label: "Video link", placeholder: "https://youtube.com/watch?v=..." },
        { name: "thumb_url", label: "Cover image", type: "image" as const },
        { name: "category", label: "Category", placeholder: "Service", help: "Service, Praise, Teaching or Testimony. Each becomes a row on the TCI TV page." },
        { name: "is_live", label: "Live now", type: "bool" as const },
        { name: "sort_order", label: "Order", type: "number" as const },
        { name: "published", label: "Show on the website", type: "bool" as const },
      ]}
    />
  );
}
