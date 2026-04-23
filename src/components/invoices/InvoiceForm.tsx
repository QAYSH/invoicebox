import { type ChangeEvent, type FormEvent } from "react";
import { Trash2, CalendarDays } from "lucide-react";
import { Invoice, FormErrors, formatCurrency, InvoiceItem, Address } from "@/lib/invoiceUtils";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Calendar } from "@/components/ui/calendar";
import { formatDate } from "@/lib/invoiceUtils";
import { motion } from "framer-motion";

function InputBlock({ label, value, onChange, error, type = "text", icon }: { label: string; value: string; onChange: (value: string) => void; error?: string; type?: string; icon?: React.ReactNode }) {
  return (
    <label className={`field-block ${error ? "has-error" : ""}`}>
      <span>{label}</span>
      <div className="field-shell">
        <input type={type} value={value} min={type === "number" ? "0" : undefined} step={type === "number" ? "0.01" : undefined} onChange={(event: ChangeEvent<HTMLInputElement>) => onChange(event.target.value)} />
        {icon}
      </div>
      {error && <small>{error}</small>}
    </label>
  );
}

export function InvoiceForm({ mode, invoice, errors, onChange, onClose, onSaveDraft, onSavePending, onSaveChanges }: {
  mode: "new" | "edit";
  invoice: Invoice;
  errors: FormErrors;
  onChange: (invoice: Invoice) => void;
  onClose: () => void;
  onSaveDraft: () => void;
  onSavePending: () => void;
  onSaveChanges: () => void;
}) {
  function setField<K extends keyof Invoice>(field: K, value: Invoice[K]) {
    onChange({ ...invoice, [field]: value });
  }

  function setAddress(kind: "senderAddress" | "clientAddress", field: keyof Address, value: string) {
    onChange({ ...invoice, [kind]: { ...invoice[kind], [field]: value } });
  }

  function setItem(index: number, field: keyof InvoiceItem, value: string | number) {
    onChange({
      ...invoice,
      items: invoice.items.map((item, itemIndex) => itemIndex === index ? { ...item, [field]: value } : item),
    });
  }

  function submit(event: FormEvent) {
    event.preventDefault();
    if (mode === "edit") onSaveChanges();
    else onSavePending();
  }

  return (
    <motion.div 
      className="form-overlay" 
      role="presentation"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <motion.form 
        className="invoice-form" 
        aria-label={mode === "edit" ? `Edit invoice ${invoice.id}` : "New invoice"} 
        onSubmit={submit}
        initial={{ x: "-100%" }}
        animate={{ x: 0 }}
        exit={{ x: "-100%" }}
        transition={{ type: "spring", damping: 25, stiffness: 200 }}
      >
        <div className="form-scroll">
          <h2>{mode === "edit" ? <>Edit <span>#{invoice.id}</span></> : "New Invoice"}</h2>
          <section>
            <h3>Bill From</h3>
            <InputBlock label="Street Address" value={invoice.senderAddress.street} error={errors.senderStreet} onChange={(value) => setAddress("senderAddress", "street", value)} />
            <div className="three-col">
              <InputBlock label="City" value={invoice.senderAddress.city} error={errors.senderCity} onChange={(value) => setAddress("senderAddress", "city", value)} />
              <InputBlock label="Post Code" value={invoice.senderAddress.postCode} error={errors.senderPostCode} onChange={(value) => setAddress("senderAddress", "postCode", value)} />
              <InputBlock label="Country" value={invoice.senderAddress.country} error={errors.senderCountry} onChange={(value) => setAddress("senderAddress", "country", value)} />
            </div>
          </section>
          <section>
            <h3>Bill To</h3>
            <InputBlock label="Client’s Name" value={invoice.clientName} error={errors.clientName} onChange={(value) => setField("clientName", value)} />
            <InputBlock label="Client’s Email" type="email" value={invoice.clientEmail} error={errors.clientEmail} onChange={(value) => setField("clientEmail", value)} />
            <InputBlock label="Street Address" value={invoice.clientAddress.street} error={errors.clientStreet} onChange={(value) => setAddress("clientAddress", "street", value)} />
            <div className="three-col">
              <InputBlock label="City" value={invoice.clientAddress.city} error={errors.clientCity} onChange={(value) => setAddress("clientAddress", "city", value)} />
              <InputBlock label="Post Code" value={invoice.clientAddress.postCode} error={errors.clientPostCode} onChange={(value) => setAddress("clientAddress", "postCode", value)} />
              <InputBlock label="Country" value={invoice.clientAddress.country} error={errors.clientCountry} onChange={(value) => setAddress("clientAddress", "country", value)} />
            </div>
          </section>
          <section>
            <div className="two-col">
              <div className={`field-block ${errors.createdAt ? "has-error" : ""}`}>
                <span>Invoice Date</span>
                <Popover>
                  <PopoverTrigger asChild>
                    <button
                      type="button"
                      className="w-full min-h-[48px] border border-[var(--input)] bg-[var(--card)] text-[var(--foreground)] font-bold px-5 rounded flex items-center justify-between hover:border-[var(--invoice-purple)] focus:border-[var(--invoice-purple)] focus:ring-1 focus:ring-[var(--invoice-purple)]"
                    >
                      {invoice.createdAt ? formatDate(invoice.createdAt) : <span>Pick a date</span>}
                      <CalendarDays className="w-[18px] h-[18px] text-[var(--invoice-purple)]" aria-hidden="true" />
                    </button>
                  </PopoverTrigger>
                  <PopoverContent className="w-auto p-0 border-none shadow-2xl bg-popover rounded-lg" align="start">
                    <Calendar
                      mode="single"
                      selected={invoice.createdAt ? new Date(invoice.createdAt) : undefined}
                      onSelect={(date) => {
                        if (date) {
                          const year = date.getFullYear();
                          const month = String(date.getMonth() + 1).padStart(2, '0');
                          const day = String(date.getDate()).padStart(2, '0');
                          setField("createdAt", `${year}-${month}-${day}`);
                        }
                      }}
                      initialFocus
                      className="p-3"
                    />
                  </PopoverContent>
                </Popover>
                {errors.createdAt && <small>{errors.createdAt}</small>}
              </div>

              <label className="field-block">
                <span>Payment Terms</span>
                <Select value={String(invoice.paymentTerms)} onValueChange={(val) => setField("paymentTerms", Number(val))}>
                  <SelectTrigger className="w-full min-h-[48px] border-[var(--input)] bg-[var(--card)] text-[var(--foreground)] font-bold px-5 rounded hover:border-[var(--invoice-purple)] focus:border-[var(--invoice-purple)] focus:ring-1 focus:ring-[var(--invoice-purple)]">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent className="border-none shadow-2xl bg-popover rounded-lg">
                    <SelectItem value="1" className="font-bold text-[13px] cursor-pointer hover:text-[var(--invoice-purple)]">Net 1 Day</SelectItem>
                    <SelectItem value="7" className="font-bold text-[13px] cursor-pointer hover:text-[var(--invoice-purple)]">Net 7 Days</SelectItem>
                    <SelectItem value="14" className="font-bold text-[13px] cursor-pointer hover:text-[var(--invoice-purple)]">Net 14 Days</SelectItem>
                    <SelectItem value="30" className="font-bold text-[13px] cursor-pointer hover:text-[var(--invoice-purple)]">Net 30 Days</SelectItem>
                  </SelectContent>
                </Select>
              </label>
            </div>
            <InputBlock label="Project Description" value={invoice.description} error={errors.description} onChange={(value) => setField("description", value)} />
          </section>
          <section>
            <h4>Item List</h4>
            {invoice.items.map((item, index) => (
              <div className="item-edit-row" key={item.id}>
                <InputBlock label="Item Name" value={item.name} error={errors[`itemName-${index}`]} onChange={(value) => setItem(index, "name", value)} />
                <InputBlock label="Qty." type="number" value={String(item.quantity)} error={errors[`itemQuantity-${index}`]} onChange={(value) => setItem(index, "quantity", Number(value))} />
                <InputBlock label="Price" type="number" value={String(item.price)} error={errors[`itemPrice-${index}`]} onChange={(value) => setItem(index, "price", Number(value))} />
                <div className="item-total"><span>Total</span><strong>{formatCurrency((Number(item.quantity) || 0) * (Number(item.price) || 0))}</strong></div>
                <button type="button" className="trash-button" aria-label={`Remove ${item.name || "item"}`} onClick={() => onChange({ ...invoice, items: invoice.items.filter((_, itemIndex) => itemIndex !== index) })}><Trash2 aria-hidden="true" /></button>
              </div>
            ))}
            {errors.items && <p className="field-error">{errors.items}</p>}
            <button type="button" className="add-item" onClick={() => onChange({ ...invoice, items: [...invoice.items, { id: crypto.randomUUID(), name: "", quantity: 1, price: 0 }] })}>+ Add New Item</button>
          </section>
        </div>
        <footer className="form-actions">
          <button type="button" className="soft-button" onClick={onClose}>{mode === "edit" ? "Cancel" : "Discard"}</button>
          {mode === "new" ? (
            <><button type="button" className="dark-button" onClick={onSaveDraft}>Save as Draft</button><button type="submit" className="primary-pill">Save & Send</button></>
          ) : (
            <button type="submit" className="primary-pill">Save Changes</button>
          )}
        </footer>
      </motion.form>
    </motion.div>
  );
}
