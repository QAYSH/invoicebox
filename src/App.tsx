import { Plus, Moon, Sun } from "lucide-react";
import { useEffect, useRef, useState, useMemo } from "react";
import { AnimatePresence } from "framer-motion";

import { Invoice, FilterStatus, FormErrors, emptyInvoice, sampleInvoices, STORAGE_KEY, THEME_KEY, validateInvoice, addDays, generateInvoiceId } from "@/lib/invoiceUtils";
import { FilterControl } from "@/components/invoices/FilterControl";
import { InvoiceList } from "@/components/invoices/InvoiceList";
import { InvoiceDetail } from "@/components/invoices/InvoiceDetail";
import { InvoiceForm } from "@/components/invoices/InvoiceForm";

export default function App() {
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

  function saveInvoice(status: Invoice["status"]) {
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
          <img src="/logo.png" alt="Invoice box logo" />
        </div>
        <div className="sidebar-bottom">
          <button
            type="button"
            className="theme-button"
            aria-label={`Switch to ${theme === "dark" ? "light" : "dark"} mode`}
            onClick={() => persistTheme(theme === "dark" ? "light" : "dark")}
          >
            {theme === "dark" ? <Sun aria-hidden="true" /> : <Moon aria-hidden="true" />}
          </button>
          <div className="avatar" aria-hidden="true">
            <img src="/profile.png" alt="User profile" />
          </div>
        </div>
      </aside>

      <section className="invoice-workspace" aria-label="Invoice management">
        <AnimatePresence mode="wait">
          {selectedInvoice ? (
            <InvoiceDetail
              key="detail"
              invoice={selectedInvoice}
              onBack={() => setSelectedId(null)}
              onEdit={() => openEditInvoice(selectedInvoice)}
              onDelete={() => setDeleteTarget(selectedInvoice)}
              onMarkPaid={() => markAsPaid(selectedInvoice.id)}
            />
          ) : (
            <div key="list">
              <header className="invoice-header">
                <div>
                  <h1>Invoices</h1>
                  <p>{filteredInvoices.length === 0 ? "No invoices" : `There are ${filteredInvoices.length} total invoices`}</p>
                </div>
                <div className="header-actions">
                  <FilterControl filter={filter} onFilterChange={setFilter} />
                  <button type="button" className="primary-action" onClick={openNewInvoice}>
                    <span><Plus aria-hidden="true" /></span>
                    <strong>New <span className="desktop-only">Invoice</span></strong>
                  </button>
                </div>
              </header>

              <InvoiceList invoices={filteredInvoices} onSelect={setSelectedId} />
            </div>
          )}
        </AnimatePresence>
      </section>

      <AnimatePresence>
        {formMode && (
          <InvoiceForm
            key="form"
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
      </AnimatePresence>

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
