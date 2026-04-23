export type InvoiceStatus = "draft" | "pending" | "paid";
export type FilterStatus = "all" | InvoiceStatus;

export type Address = {
  street: string;
  city: string;
  postCode: string;
  country: string;
};

export type InvoiceItem = {
  id: string;
  name: string;
  quantity: number;
  price: number;
};

export type Invoice = {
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

export type FormErrors = Partial<Record<string, string>>;

export const STORAGE_KEY = "invoice-management-app:invoices";
export const THEME_KEY = "invoice-management-app:theme";

export function generateInvoiceId() {
  const letters = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
  return `${letters[Math.floor(Math.random() * 26)]}${letters[Math.floor(Math.random() * 26)]}${Math.floor(1000 + Math.random() * 9000)}`;
}

export function addDays(date: string, days: number) {
  const next = new Date(date);
  next.setDate(next.getDate() + days);
  return next.toISOString().slice(0, 10);
}

export const emptyInvoice: Invoice = {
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

export function createInvoiceSeed(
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

export const sampleInvoices: Invoice[] = [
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

export function validateInvoice(invoice: Invoice, allowDraft: boolean): FormErrors {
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

export function getInvoiceTotal(invoice: Invoice) {
  return invoice.items.reduce((sum, item) => sum + Number(item.quantity) * Number(item.price), 0);
}

export function formatCurrency(value: number) {
  return new Intl.NumberFormat("en-GB", { style: "currency", currency: "GBP" }).format(value);
}

export function formatDate(value: string) {
  return new Intl.DateTimeFormat("en-GB", { day: "2-digit", month: "short", year: "numeric" }).format(new Date(value));
}

export function capitalize(value: string) {
  return value.charAt(0).toUpperCase() + value.slice(1);
}
