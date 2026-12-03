/**
 * Giving, both halves: the bank accounts printed on the page, and the funds the
 * card buttons offer.
 */
import { RecordEditor } from "@/components/admin/record-editor";
import { adminRows } from "@/lib/admin-read";

export const dynamic = "force-dynamic";

export default async function Page() {
  const [accounts, funds] = await Promise.all([
    adminRows<Record<string, unknown>>("giving_accounts", "sort_order"),
    adminRows<Record<string, unknown>>("giving_funds", "sort_order"),
  ]);

  return (
    <div style={{ display: "grid", gap: 36 }}>
      <RecordEditor
        table="giving_accounts"
        title="Bank accounts"
        blurb="Printed on the giving page exactly as entered. Check every digit — somebody will send money to whatever is shown here."
        rows={accounts}
        fields={[
          { name: "label", label: "What it is for", placeholder: "Tithes & Offerings" },
          { name: "bank_name", label: "Bank" },
          { name: "account_name", label: "Account name" },
          { name: "account_number", label: "Account number" },
          { name: "note", label: "Note" },
          { name: "sort_order", label: "Order", type: "number" },
          { name: "published", label: "Show on the website", type: "bool" },
        ]}
      />

      <RecordEditor
        table="giving_funds"
        title="Card giving options"
        blurb="What the dropdown on the giving page offers, and the quick-pick amounts beside it."
        rows={funds}
        fields={[
          { name: "label", label: "Name", placeholder: "Building Project" },
          { name: "description", label: "Description", type: "longtext" },
          { name: "suggested_kobo", label: "Suggested amounts", type: "kobo-list" },
          { name: "sort_order", label: "Order", type: "number" },
          { name: "published", label: "Show on the website", type: "bool" },
        ]}
      />
    </div>
  );
}
