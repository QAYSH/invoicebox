import { createFileRoute } from "@tanstack/react-router";
import { Plus, ChevronDown, ChevronLeft, ChevronRight, Moon, Sun, Trash2, CalendarDays } from "lucide-react";
import { useEffect, useMemo, useRef, useState, type ChangeEvent, type FormEvent } from "react";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Invoice Management App" },
      {
        name: "description",
        content: "Create, edit, filter, delete, and manage invoices with local persistence.",
      },
    ],
  }),
  component: InvoiceApp,
});

type InvoiceStatus = "draft" | "pending" | "paid";
type FilterStatus = "all" | InvoiceStatus;

type Address = {
  street: string;
  city: string;
  postCode: string;
  country: string;
};

type InvoiceItem = {
  id: string;
  name: string;
  quantity: number;
  price: number;
};

type Invoice = {
  id: string;
  createdAt: string;
  paymentTerms: number;
  description: string;
  paymentDue: string;
  clientName: string;
  clientEmail: string;
  status: InvoiceStatus;
  senderAddress: Address;
  clientAddress: Address;
  items: InvoiceItem[];
};

type FormErrors = Partial<Record<string, string>>;

const STORAGE_KEY = "invoice-management-app:invoices";
const THEME_KEY = "invoice-management-app:theme";

const sampleInvoices: Invoice[] = [
  createInvoiceSeed("RT3080", "Jensen Huang", "jensen@mail.com", "2021-08-19", 1, "Re-branding", "paid", [
    { id: "rt-1", name: "Brand Guidelines", quantity: 1, price: 1800.9 },
  ]),
  createInvoiceSeed("XM9141", "Alex Grim", "alexgrim@mail.com", "2021-08-21", 30, "Graphic Design", "pending", [
    { id: "xm-1", name: "Banner Design", quantity: 1, price: 156 },
    { id: "xm-2", name: "Email Design", quantity: 2, price: 200 },
  ]),
  createInvoiceSeed("RG0314", "John Morrison", "john@mail.com", "2021-09-01", 30, "Website Redesign", "paid", [
    { id: "rg-1", name: "Landing Page", quantity: 1, price: 14002.33 },
  ]),
  createInvoiceSeed("RT2080", "Alysa Werner", "alysa@mail.com", "2021-09-12", 30, "Logo Concept", "pending", [
    { id: "rt2-1", name: "Logo Sketches", quantity: 1, price: 102.04 },
  ]),
  createInvoiceSeed("AA1449", "Melissa Clarke", "melissa@mail.com", "2021-09-14", 30, "Brand Identity", "pending", [
    { id: "aa-1", name: "Identity System", quantity: 1, price: 4032.33 },
  ]),
  createInvoiceSeed("TY9141", "Thomas Wayne", "thomas@mail.com", "2021-10-01", 30, "Print Design", "pending", [
    { id: "ty-1", name: "Brochure", quantity: 3, price: 2051.97 },
  ]),
  createInvoiceSeed("FV2353", "Anita Wainwright", "anita@mail.com", "2021-10-12", 30, "Illustration", "draft", [
    { id: "fv-1", name: "Cover Illustration", quantity: 1, price: 3102.04 },
  ]),
];

const emptyInvoice: Invoice = {
  id: "",
  createdAt: new Date().toISOString().slice(0, 10),
  paymentTerms: 30,
  description: "",
  paymentDue: "",
  clientName: "",
  clientEmail: "",
  status: "draft",
  senderAddress: { street: "", city: "", postCode: "", country: "" },
  clientAddress: { street: "", city: "", postCode: "", country: "" },
  items: [{ id: crypto.randomUUID(), name: "", quantity: 1, price: 0 }],
};

function createInvoiceSeed(
  id: string,
  clientName: string,
  clientEmail: string,
  createdAt: string,
  paymentTerms: number,
  description: string,
  status: InvoiceStatus,
  items: InvoiceItem[],
): Invoice {
  return {
    id,
    createdAt,
    paymentTerms,
    description,
    status,
    paymentDue: addDays(createdAt, paymentTerms),
    clientName,
    clientEmail,
    senderAddress: {
      street: "19 Union Terrace",
      city: "London",
      postCode: "E1 3EZ",
      country: "United Kingdom",
    },
    clientAddress: {
      street: "84 Church Way",
      city: "Bradford",
      postCode: "BD1 9PB",
      country: "United Kingdom",
    },
    items,
  };
}

function InvoiceApp() {
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [filter, setFilter] = useState<FilterStatus>("all");
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [formMode, setFormMode] = useState<"new" | "edit" | null>(null);
  const [draft, setDraft] = useState<Invoice>(emptyInvoice);
  const [errors, setErrors] = useState<FormErrors>({});
  const [deleteTarget, setDeleteTarget] = useState<Invoice | null>(null);
  const [theme, setTheme] = useState<"light" | "dark">("light");
  const deleteDialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const storedTheme = localStorage.getItem(THEME_KEY) === "dark" ? "dark" : "light";
    setTheme(storedTheme);
    document.documentElement.classList.toggle("dark", storedTheme === "dark");

    const storedInvoices = localStorage.getItem(STORAGE_KEY);
    if (storedInvoices) {
      setInvoices(JSON.parse(storedInvoices) as Invoice[]);
    } else {
      setInvoices(sampleInvoices);
      localStorage.setItem(STORAGE_KEY, JSON.stringify(sampleInvoices));
    }
  }, []);

  useEffect(() => {
    if (invoices.length) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(invoices));
    }
  }, [invoices]);

  useEffect(() => {
    if (deleteTarget) {
      deleteDialogRef.current?.showModal();
    } else {
      deleteDialogRef.current?.close();
    }
  }, [deleteTarget]);

  const filteredInvoices = useMemo(
    () => invoices.filter((invoice) => filter === "all" || invoice.status === filter),
    [filter, invoices],
  );
  const selectedInvoice = invoices.find((invoice) => invoice.id === selectedId) ?? null;

  function persistTheme(nextTheme: "light" | "dark") {
    setTheme(nextTheme);
    localStorage.setItem(THEME_KEY, nextTheme);
    document.documentElement.classList.toggle("dark", nextTheme === "dark");
  }

  function openNewInvoice() {
    setDraft({ ...emptyInvoice, id: generateInvoiceId(), items: [{ id: crypto.randomUUID(), name: "", quantity: 1, price: 0 }] });
    setErrors({});
    setFormMode("new");
  }

  function openEditInvoice(invoice: Invoice) {
    setDraft(structuredClone(invoice));
    setErrors({});
    setFormMode("edit");
  }

  function closeForm() {
    setFormMode(null);
    setErrors({});
  }

  function saveInvoice(status: InvoiceStatus) {
    const nextDraft: Invoice = {
      ...draft,
      status: formMode === "edit" && draft.status === "paid" ? "paid" : status,
      paymentDue: addDays(draft.createdAt, Number(draft.paymentTerms)),
      items: draft.items.map((item) => ({
        ...item,
        quantity: Number(item.quantity),
        price: Number(item.price),
      })),
    };
    const validation = validateInvoice(nextDraft, status === "draft");
    setErrors(validation);
    if (Object.keys(validation).length > 0) return;

    setInvoices((current) => {
      if (formMode === "edit") {
        return current.map((invoice) => (invoice.id === nextDraft.id ? nextDraft : invoice));
      }
      return [nextDraft, ...current];
    });
    setSelectedId(nextDraft.id);
    closeForm();
  }

  function deleteInvoice(invoiceId: string) {
    setInvoices((current) => current.filter((invoice) => invoice.id !== invoiceId));
    setSelectedId(null);
    setDeleteTarget(null);
  }

  function markAsPaid(invoiceId: string) {
    setInvoices((current) =>
      current.map((invoice) => (invoice.id === invoiceId ? { ...invoice, status: "paid" } : invoice)),
    );
  }

  return (
    <main className="invoice-shell">
      <aside className="app-sidebar" aria-label="Application controls">
        <div className="brand-mark" aria-label="Invoice app home">
          <span />
        </div>
        <button
          type="button"
          className="theme-button"
          aria-label={`Switch to ${theme === "dark" ? "light" : "dark"} mode`}
          onClick={() => persistTheme(theme === "dark" ? "light" : "dark")}
        >
          {theme === "dark" ? <Sun aria-hidden="true" /> : <Moon aria-hidden="true" />}
        </button>
        <div className="avatar" aria-hidden="true" />
      </aside>

      <section className="invoice-workspace" aria-label="Invoice management">
        {selectedInvoice ? (
          <InvoiceDetail
            invoice={selectedInvoice}
            onBack={() => setSelectedId(null)}
            onEdit={() => openEditInvoice(selectedInvoice)}
            onDelete={() => setDeleteTarget(selectedInvoice)}
            onMarkPaid={() => markAsPaid(selectedInvoice.id)}
          />
        ) : (
          <>
            <header className="invoice-header">
              <div>
                <h1>Invoices</h1>
                <p>{filteredInvoices.length === 0 ? "No invoices" : `There are ${filteredInvoices.length} total invoices`}</p>
              </div>
              <div className="header-actions">
                <FilterControl filter={filter} onFilterChange={setFilter} />
                <button type="button" className="primary-action" onClick={openNewInvoice}>
                  <span><Plus aria-hidden="true" /></span>
                  <strong>New Invoice</strong>
                </button>
              </div>
            </header>

            {filteredInvoices.length ? (
              <ul className="invoice-list" aria-label="Invoices">
                {filteredInvoices.map((invoice) => (
                  <li key={invoice.id}>
                    <button type="button" className="invoice-row" onClick={() => setSelectedId(invoice.id)}>
                      <strong><span>#</span>{invoice.id}</strong>
                      <span>Due {formatDate(invoice.paymentDue)}</span>
                      <span>{invoice.clientName || "Unnamed client"}</span>
                      <b>{formatCurrency(getInvoiceTotal(invoice))}</b>
                      <StatusBadge status={invoice.status} />
                      <ChevronRight className="row-arrow" aria-hidden="true" />
                    </button>
                  </li>
                ))}
              </ul>
            ) : (
              <EmptyState />
            )}
          </>
        )}
      </section>

      {formMode && (
        <InvoiceForm
          mode={formMode}
          invoice={draft}
          errors={errors}
          onChange={setDraft}
          onClose={closeForm}
          onSaveDraft={() => saveInvoice("draft")}
          onSavePending={() => saveInvoice("pending")}
          onSaveChanges={() => saveInvoice(draft.status === "draft" ? "pending" : draft.status)}
        />
      )}

      <dialog ref={deleteDialogRef} className="delete-dialog" onCancel={() => setDeleteTarget(null)}>
        {deleteTarget && (
          <form method="dialog" className="delete-card" onSubmit={(event) => event.preventDefault()}>
            <h2>Confirm Deletion</h2>
            <p>
              Are you sure you want to delete invoice #{deleteTarget.id}? This action cannot be undone.
            </p>
            <div>
              <button type="button" className="soft-button" onClick={() => setDeleteTarget(null)}>
                Cancel
              </button>
              <button type="button" className="danger-button" onClick={() => deleteInvoice(deleteTarget.id)}>
                Delete
              </button>
            </div>
          </form>
        )}
      </dialog>
    </main>
  );
}

function FilterControl({ filter, onFilterChange }: { filter: FilterStatus; onFilterChange: (filter: FilterStatus) => void }) {
  const statuses: FilterStatus[] = ["all", "draft", "pending", "paid"];
  return (
    <details className="filter-menu">
      <summary>
        Filter by status <ChevronDown aria-hidden="true" />
      </summary>
      <fieldset>
        <legend>Status filter</legend>
        {statuses.map((status) => (
          <label key={status}>
            <input
              type="checkbox"
              checked={filter === status}
              onChange={() => onFilterChange(status)}
            />
            <span>{capitalize(status)}</span>
          </label>
        ))}
      </fieldset>
    </details>
  );
}

function InvoiceDetail({ invoice, onBack, onEdit, onDelete, onMarkPaid }: {
  invoice: Invoice;
  onBack: () => void;
  onEdit: () => void;
  onDelete: () => void;
  onMarkPaid: () => void;
}) {
  return (
    <article className="detail-view">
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
    </article>
  );
}

function InvoiceItems({ invoice }: { invoice: Invoice }) {
  return (
    <div className="items-table">
      <div className="items-head"><span>Item Name</span><span>QTY.</span><span>Price</span><span>Total</span></div>
      {invoice.items.map((item) => (
        <div className="items-row" key={item.id}>
          <strong>{item.name}</strong>
          <span>{item.quantity}</span>
          <span>{formatCurrency(item.price)}</span>
          <b>{formatCurrency(item.quantity * item.price)}</b>
        </div>
      ))}
      <div className="amount-due"><span>Amount Due</span><strong>{formatCurrency(getInvoiceTotal(invoice))}</strong></div>
    </div>
  );
}

function InvoiceForm({ mode, invoice, errors, onChange, onClose, onSaveDraft, onSavePending, onSaveChanges }: {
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
    <div className="form-overlay" role="presentation">
      <form className="invoice-form" aria-label={mode === "edit" ? `Edit invoice ${invoice.id}` : "New invoice"} onSubmit={submit}>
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
              <InputBlock label="Invoice Date" type="date" icon={<CalendarDays aria-hidden="true" />} value={invoice.createdAt} error={errors.createdAt} onChange={(value) => setField("createdAt", value)} />
              <label className="field-block">
                <span>Payment Terms</span>
                <div className="field-shell select-shell">
                  <select value={invoice.paymentTerms} onChange={(event) => setField("paymentTerms", Number(event.target.value))}>
                    <option value={1}>Net 1 Day</option>
                    <option value={7}>Net 7 Days</option>
                    <option value={14}>Net 14 Days</option>
                    <option value={30}>Net 30 Days</option>
                  </select>
                  <ChevronDown aria-hidden="true" />
                </div>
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
      </form>
    </div>
  );
}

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

function StatusBadge({ status }: { status: InvoiceStatus }) {
  return <span className={`status-badge status-${status}`}><i />{capitalize(status)}</span>;
}

function AddressBlock({ address, align }: { address: Address; align?: "right" }) {
  return <address className={align === "right" ? "align-right" : ""}>{address.street}<br />{address.city}<br />{address.postCode}<br />{address.country}</address>;
}

function EmptyState() {
  return (
    <section className="empty-state" aria-live="polite">
      <svg viewBox="0 0 240 190" role="img" aria-label="No invoices illustration">
        <path d="M52 88h136v78H52z" className="empty-paper" />
        <path d="M52 88l68 44 68-44M52 166l54-45M188 166l-54-45" className="empty-line" />
        <path d="M107 33c18-6 32 3 37 20l13 43-22 7-7-25-1 42-34-2 5-43-24 23-13-21 46-36z" className="empty-accent" />
        <circle cx="130" cy="45" r="18" className="empty-face" />
        <path d="M145 42c-10 3-19-1-24-11M65 65l-30 18 13 20 27-20M171 66l33 13-9 19-33-12M174 130l37-15-22-6" className="empty-line" />
      </svg>
      <h2>There is nothing here</h2>
      <p>Create an invoice by clicking the New Invoice button and get started</p>
    </section>
  );
}

function validateInvoice(invoice: Invoice, allowDraft: boolean): FormErrors {
  const errors: FormErrors = {};
  const required = (key: string, value: string, message = "can’t be empty") => {
    if (!value.trim()) errors[key] = message;
  };

  required("senderStreet", invoice.senderAddress.street);
  required("senderCity", invoice.senderAddress.city);
  required("senderPostCode", invoice.senderAddress.postCode);
  required("senderCountry", invoice.senderAddress.country);
  required("clientName", invoice.clientName);
  required("clientEmail", invoice.clientEmail);
  required("clientStreet", invoice.clientAddress.street);
  required("clientCity", invoice.clientAddress.city);
  required("clientPostCode", invoice.clientAddress.postCode);
  required("clientCountry", invoice.clientAddress.country);
  required("createdAt", invoice.createdAt);
  if (!allowDraft) required("description", invoice.description);
  if (invoice.clientEmail && !/^\S+@\S+\.\S+$/.test(invoice.clientEmail)) errors.clientEmail = "must be a valid email";
  if (!invoice.items.length) errors.items = "At least one invoice item is required";
  invoice.items.forEach((item, index) => {
    if (!item.name.trim()) errors[`itemName-${index}`] = "can’t be empty";
    if (Number(item.quantity) <= 0) errors[`itemQuantity-${index}`] = "must be positive";
    if (Number(item.price) <= 0) errors[`itemPrice-${index}`] = "must be positive";
  });
  return errors;
}

function getInvoiceTotal(invoice: Invoice) {
  return invoice.items.reduce((sum, item) => sum + Number(item.quantity) * Number(item.price), 0);
}

function formatCurrency(value: number) {
  return new Intl.NumberFormat("en-GB", { style: "currency", currency: "GBP" }).format(value);
}

function formatDate(value: string) {
  return new Intl.DateTimeFormat("en-GB", { day: "2-digit", month: "short", year: "numeric" }).format(new Date(value));
}

function addDays(date: string, days: number) {
  const next = new Date(date);
  next.setDate(next.getDate() + days);
  return next.toISOString().slice(0, 10);
}

function generateInvoiceId() {
  const letters = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
  return `${letters[Math.floor(Math.random() * 26)]}${letters[Math.floor(Math.random() * 26)]}${Math.floor(1000 + Math.random() * 9000)}`;
}

function capitalize(value: string) {
  return value.charAt(0).toUpperCase() + value.slice(1);
}
