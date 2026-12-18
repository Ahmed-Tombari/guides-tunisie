export type FieldType = "text" | "url" | "image" | "number" | "select" | "i18n" | "i18n-area" | "checkbox" | "list" | "date" | "slugs" | "relation";

export interface Field {
  name: string;
  label: string;
  type: FieldType;
  required?: boolean;
  options?: string[];
  help?: string;
  lockedAfterCreate?: boolean;
  maxLength?: number;
  section?: "destinations" | "tours";   // slugs: which URL section the preview shows
  optionsPath?: string;                 // relation: where to load the choices from
  rows?: number;
}

export interface Schema {
  title: string;
  listPath?: string;   // GET all
  itemPath: string;    // POST here to create; PATCH itemPath/:id to update
  single?: boolean;    // profile: one record, PATCH itemPath
  fields: Field[];
  defaults: Record<string, any>;
}

const STATUS = ["PUBLISHED", "DRAFT", "HIDDEN"];

export const SCHEMAS: Record<string, Schema> = {
  destinations: {
    title: "Destination", listPath: "/destinations/all", itemPath: "/destinations",
    defaults: { status: "DRAFT", featured: true, order: 0, fromPrice: 0 },
    fields: [
      { name: "slug", label: "URL name", type: "text", required: true, lockedAfterCreate: true, help: "Lowercase letters, digits and hyphens, e.g. sidi-bou-said. Cannot be changed later because it is part of the page address." },
      { name: "slugs", label: "Public address per language", type: "slugs", section: "destinations", help: "Leave a language empty to use the URL name above. fr/en/de: lowercase a–z, digits, hyphens (write ue for ü, e for é). Arabic letters are allowed for Arabic. Old addresses stop working when you change one, but the permanent URL name always redirects to the current address." },
      { name: "name", label: "Name", type: "i18n", required: true },
      { name: "summary", label: "Short summary", type: "i18n", required: true },
      { name: "description", label: "Full description", type: "i18n-area" },
      { name: "region", label: "Region", type: "text", required: true },
      { name: "image", label: "Cover image", type: "image", required: true },
      { name: "fromPrice", label: "Starting price (€)", type: "number", required: true },
      { name: "order", label: "Display order", type: "number", help: "Lower numbers appear first." },
      { name: "status", label: "Status", type: "select", options: STATUS, help: "Only Published items appear on the public site." },
      { name: "featured", label: "Featured on homepage", type: "checkbox" },
    ],
  },
  tours: {
    title: "Tour", listPath: "/tours/all", itemPath: "/tours",
    defaults: { status: "DRAFT", featured: true, order: 0, price: 0, currency: "EUR", groupSize: "1-6", destinationId: "" },
    fields: [
      { name: "slug", label: "URL name", type: "text", required: true, lockedAfterCreate: true, help: "Lowercase letters, digits and hyphens. Cannot be changed later." },
      { name: "slugs", label: "Public address per language", type: "slugs", section: "tours", help: "Leave a language empty to use the URL name above. fr/en/de: lowercase a–z, digits, hyphens (write ue for ü, e for é). Arabic letters are allowed for Arabic. Old addresses stop working when you change one, but the permanent URL name always redirects to the current address." },
      { name: "title", label: "Title", type: "i18n", required: true },
      { name: "summary", label: "Short summary", type: "i18n", required: true },
      { name: "description", label: "Full description", type: "i18n-area" },
      { name: "destinationId", label: "Destination", type: "relation", optionsPath: "/destinations/all", help: "The tour appears on this destination's page." },
      { name: "duration", label: "Duration", type: "text", required: true, help: "e.g. 1 day, 4 h" },
      { name: "groupSize", label: "Group size", type: "text" },
      { name: "price", label: "Starting price", type: "number", required: true },
      { name: "currency", label: "Currency", type: "select", options: ["EUR", "USD", "TND"] },
      { name: "image", label: "Cover image", type: "image", required: true },
      { name: "order", label: "Display order", type: "number" },
      { name: "status", label: "Status", type: "select", options: STATUS },
      { name: "featured", label: "Featured on homepage", type: "checkbox" },
    ],
  },
  gallery: {
    title: "Photo", listPath: "/gallery/all", itemPath: "/gallery",
    defaults: { status: "DRAFT", consent: "PENDING", order: 0 },
    fields: [
      { name: "url", label: "Photo", type: "image", required: true },
      { name: "alt", label: "Alternative text (describe what the photo shows)", type: "i18n", required: true, help: "Read aloud by screen readers. French is required." },
      { name: "caption", label: "Caption (shown under the photo)", type: "i18n" },
      { name: "destination", label: "Destination", type: "text", help: "e.g. Carthage" },
      { name: "credit", label: "Photographer credit", type: "text" },
      { name: "takenAt", label: "Date taken", type: "date" },
      { name: "consent", label: "Consent of people shown", type: "select", options: ["PENDING", "OBTAINED", "NOT_REQUIRED", "DENIED"], help: "Obtained = people in the photo agreed to publication. Not required = no identifiable people (landscapes, monuments). Photos cannot be published while Pending or Denied." },
      { name: "order", label: "Display order", type: "number" },
      { name: "status", label: "Status", type: "select", options: STATUS },
    ],
  },
  legal: {
    title: "Legal page", listPath: "/legal", itemPath: "/legal", defaults: {},
    fields: [
      { name: "title", label: "Title", type: "i18n", required: true },
      { name: "body", label: "Text", type: "i18n-area", maxLength: 30000, rows: 16,
        help: "Plain text. Start a line with \"## \" for a heading, with \"- \" for a bullet. A blank line starts a new paragraph. Replace the [bracketed placeholders] before launch." },
    ],
  },
  profile: {
    title: "Profile", listPath: "/profile", itemPath: "/profile", single: true, defaults: {},
    fields: [
      { name: "fullName", label: "Full name", type: "text", required: true },
      { name: "title", label: "Professional title", type: "i18n" },
      { name: "heroLead", label: "Homepage introduction", type: "i18n-area" },
      { name: "about", label: "Biography", type: "i18n-area" },
      { name: "years", label: "Years of experience", type: "number" },
      { name: "languages", label: "Languages spoken", type: "list", help: "Separate with commas." },
      { name: "email", label: "Public email", type: "text" },
      { name: "phone", label: "Public phone", type: "text" },
      { name: "whatsapp", label: "WhatsApp number", type: "text" },
      { name: "photo", label: "Portrait photo", type: "image" },
    ],
  },
};
