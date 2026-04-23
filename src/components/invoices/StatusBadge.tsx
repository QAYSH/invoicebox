import { InvoiceStatus } from "@/lib/invoiceUtils";
import { capitalize } from "@/lib/invoiceUtils";

export function StatusBadge({ status }: { status: InvoiceStatus }) {
  return <span className={`status-badge status-${status}`}><i />{capitalize(status)}</span>;
}
