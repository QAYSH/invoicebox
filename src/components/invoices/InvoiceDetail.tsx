import { ChevronLeft } from "lucide-react";
import { Invoice, getInvoiceTotal, formatCurrency, formatDate, Address } from "@/lib/invoiceUtils";
import { StatusBadge } from "./StatusBadge";
import { motion } from "framer-motion";

function AddressBlock({ address, align }: { address: Address; align?: "right" }) {
  return <address className={align === "right" ? "align-right" : ""}>{address.street}<br />{address.city}<br />{address.postCode}<br />{address.country}</address>;
}

function InvoiceItems({ invoice }: { invoice: Invoice }) {
  return (
    <div className="items-table">
      <div className="items-head">
        <span>Item Name</span>
        <span>QTY.</span>
        <span>Price</span>
        <span>Total</span>
      </div>
      {invoice.items.map((item) => (
        <div className="items-row" key={item.id}>
          <div className="item-main">
            <strong>{item.name}</strong>
            <span className="mobile-only">
              {item.quantity} x {formatCurrency(item.price)}
            </span>
          </div>
          <span className="desktop-only">{item.quantity}</span>
          <span className="desktop-only">{formatCurrency(item.price)}</span>
          <b>{formatCurrency(item.quantity * item.price)}</b>
        </div>
      ))}
      <div className="amount-due">
        <span>Amount Due</span>
        <strong>{formatCurrency(getInvoiceTotal(invoice))}</strong>
      </div>
    </div>
  );
}

export function InvoiceDetail({ invoice, onBack, onEdit, onDelete, onMarkPaid }: {
  invoice: Invoice;
  onBack: () => void;
  onEdit: () => void;
  onDelete: () => void;
  onMarkPaid: () => void;
}) {
  return (
    <motion.article 
      className="detail-view"
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -20 }}
      transition={{ duration: 0.3 }}
    >
      <button type="button" className="back-link" onClick={onBack}>
        <ChevronLeft aria-hidden="true" /> Go back
      </button>
      <header className="detail-actions-card">
        <div className="status-wrap"><span>Status</span><StatusBadge status={invoice.status} /></div>
        <div className="detail-buttons">
          <button type="button" className="soft-button" onClick={onEdit}>Edit</button>
          <button type="button" className="danger-button" onClick={onDelete}>Delete</button>
          {invoice.status !== "paid" && <button type="button" className="primary-pill" onClick={onMarkPaid}>Mark as Paid</button>}
        </div>
      </header>

      <section className="invoice-paper">
        <div className="paper-top">
          <div>
            <h2><span>#</span>{invoice.id}</h2>
            <p>{invoice.description}</p>
          </div>
          <AddressBlock address={invoice.senderAddress} align="right" />
        </div>
        <div className="paper-grid">
          <div>
            <p>Invoice Date</p>
            <strong>{formatDate(invoice.createdAt)}</strong>
            <p>Payment Due</p>
            <strong>{formatDate(invoice.paymentDue)}</strong>
          </div>
          <div>
            <p>Bill To</p>
            <strong>{invoice.clientName}</strong>
            <AddressBlock address={invoice.clientAddress} />
          </div>
          <div>
            <p>Sent to</p>
            <strong>{invoice.clientEmail}</strong>
          </div>
        </div>
        <InvoiceItems invoice={invoice} />
      </section>
    </motion.article>
  );
}
