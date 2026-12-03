import { RecordEditor } from "@/components/admin/record-editor";
import { adminRows } from "@/lib/admin-read";

export const dynamic = "force-dynamic";

export default async function Page() {
  const rows = await adminRows<Record<string, unknown>>("sermons", "created_at", false);
  return (
    <RecordEditor
      table="sermons"
      title={"Sermons"}
      blurb={"Paste a YouTube or Facebook link and the message plays on the website. No video is uploaded or stored here — hosting hours of video costs more than it is worth."}
      orderBy="created_at"
      rows={rows}
      fields={[
        { name: "title", label: "Title" },
        { name: "speaker", label: "Preacher" },
        { name: "preached_on", label: "Date preached", type: "date" as const },
        { name: "summary", label: "Summary", type: "longtext" as const },
        { name: "video_url", label: "Video link", placeholder: "https://youtube.com/watch?v=..." },
        { name: "audio_url", label: "Audio link", help: "Optional. For people on a slow connection." },
        { name: "thumb_public_id", label: "Cover image", type: "image" as const },
        { name: "published", label: "Show on the website", type: "bool" as const },
      ]}
    />
  );
}
