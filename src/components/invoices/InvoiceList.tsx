import { ChevronRight } from "lucide-react";
import { Invoice, getInvoiceTotal, formatCurrency, formatDate } from "@/lib/invoiceUtils";
import { StatusBadge } from "./StatusBadge";
import { EmptyState } from "./EmptyState";
import { motion, AnimatePresence } from "framer-motion";

export function InvoiceList({ invoices, onSelect }: { invoices: Invoice[]; onSelect: (id: string) => void }) {
  if (!invoices.length) return <EmptyState />;

  return (
    <motion.ul className="invoice-list" aria-label="Invoices" layout>
      <AnimatePresence>
        {invoices.map((invoice) => (
          <motion.li
            key={invoice.id}
            layout
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95 }}
            transition={{ duration: 0.2 }}
          >
            <button type="button" className="invoice-row w-full cursor-pointer" onClick={() => onSelect(invoice.id)}>
              <strong><span>#</span>{invoice.id}</strong>
              <span className="desktop-only">{formatDate(invoice.paymentDue)}</span>
              <span className="mobile-only">Due {formatDate(invoice.paymentDue)}</span>
              <span>{invoice.clientName || "Unnamed client"}</span>
              <b>{formatCurrency(getInvoiceTotal(invoice))}</b>
              <StatusBadge status={invoice.status} />
              <ChevronRight className="row-arrow" aria-hidden="true" />
            </button>
          </motion.li>
        ))}
      </AnimatePresence>
    </motion.ul>
  );
}
