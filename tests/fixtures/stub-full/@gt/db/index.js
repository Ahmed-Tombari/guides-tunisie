// In-memory stand-in for the Prisma client: just enough query semantics for the API's real queries.
const bcrypt = require("bcryptjs");
const rid = () => "c" + Array.from({ length: 24 }, () => Math.floor(Math.random() * 36).toString(36)).join("");
const DEFAULTS = {
  user: { role: "VISITOR", tokenVersion: 0, failedLogins: 0, lockedUntil: null, verified: false, totpEnabled: false, totpSecret: null, totpLastStep: null, locale: "fr", country: null, phone: null },
  destination: { status: "PUBLISHED", featured: true, order: 0, slugs: null, description: null },
  tour: { status: "PUBLISHED", featured: true, order: 0, slugs: null, description: null, destinationId: null, currency: "EUR", groupSize: "1-6" },
  review: { status: "PENDING", verified: false, userId: null },
  contactRequest: { status: "NEW", locale: "fr" }, callRequest: { status: "NEW", locale: "fr", method: "WhatsApp" },
  mediaItem: { consent: "PENDING", status: "DRAFT", order: 0 }, auditLog: { ok: true }, emailToken: { usedAt: null },
};
function match(row, where = {}) {
  return Object.entries(where).every(([k, v]) => {
    if (k === "OR") return v.some((c) => match(row, c));
    if (k === "AND") return v.every((c) => match(row, c));
    if (k === "slugs" && v && v.path) return (row.slugs ?? {})[v.path[0]] === v.equals;
    if (v && typeof v === "object" && !(v instanceof Date)) {
      if ("not" in v) return row[k] !== v.not;
      if ("in" in v) return v.in.includes(row[k]);
      if ("gte" in v) return row[k] >= v.gte;
      if ("lt" in v) return row[k] < v.lt;
      return true;
    }
    return row[k] === v;
  });
}
const apply = (o, d) => { for (const [k, v] of Object.entries(d)) o[k] = v && typeof v === "object" && "increment" in v ? o[k] + v.increment : v; return o; };
function table(name) {
  const rows = []; const def = DEFAULTS[name] ?? {};
  const uniq = { user: ["email"], destination: ["slug"], tour: ["slug"], legalPage: ["slug"], emailToken: ["tokenHash"] }[name] ?? [];
  const t = {
    rows,
    findMany: async ({ where, take } = {}) => rows.filter((r) => match(r, where)).slice(0, take ?? 1e9).map((r) => ({ ...r })),
    findFirst: async ({ where } = {}) => { const r = rows.find((x) => match(x, where)); return r ? { ...r, tours: [] } : null; },
    findUnique: async ({ where, include }) => { const r = rows.find((x) => Object.entries(where).every(([k, v]) => x[k] === v)); if (!r) return null; return { ...r, ...(include?.user ? { user: tables.user.rows.find((u) => u.id === r.userId) } : {}) }; },
    count: async ({ where } = {}) => rows.filter((r) => match(r, where)).length,
    create: async ({ data }) => {
      for (const u of uniq) if (rows.some((r) => r[u] === data[u])) { const e = new Error("Unique"); e.code = "P2002"; throw e; }
      const r = { id: rid(), createdAt: new Date(), updatedAt: new Date(), ...def, ...data }; rows.push(r); return { ...r };
    },
    update: async ({ where, data }) => { const r = rows.find((x) => Object.entries(where).every(([k, v]) => x[k] === v)); if (!r) { const e = new Error("nf"); e.code = "P2025"; throw e; } return { ...apply(r, data) }; },
    updateMany: async ({ where, data }) => { const hit = rows.filter((r) => match(r, where)); hit.forEach((r) => apply(r, data)); return { count: hit.length }; },
    delete: async ({ where }) => { const i = rows.findIndex((x) => Object.entries(where).every(([k, v]) => x[k] === v)); if (i < 0) { const e = new Error("nf"); e.code = "P2025"; throw e; } return rows.splice(i, 1)[0]; },
    deleteMany: async ({ where } = {}) => { let n = 0; for (let i = rows.length - 1; i >= 0; i--) if (match(rows[i], where)) { rows.splice(i, 1); n++; } return { count: n }; },
    upsert: async () => { throw new Error("not needed"); },
  };
  return t;
}
const tables = {};
for (const n of ["user", "destination", "tour", "review", "contactRequest", "callRequest", "mediaItem", "auditLog", "emailToken", "visitEvent", "legalPage", "profile"]) tables[n] = table(n);
const prisma = { ...tables, $queryRaw: async () => [{ "?column?": 1 }], __tables: tables };
// seed
const hash = (p) => bcrypt.hashSync(p, 12);
const mk = (role, email, pw, extra = {}) => tables.user.create({ data: { name: role, email, role, password: hash(pw), verified: true, ...extra } });
prisma.__seed = async () => {
  await mk("SUPER_ADMIN", "admin@x.tn", "Admin-pass-1234"); await mk("EDITOR", "editor@x.tn", "Editor-pass-1234"); await mk("MODERATOR", "mod@x.tn", "Moder-pass-12345");
  const L = (t) => ({ fr: t, en: t, de: t, ar: t });
  const d = await tables.destination.create({ data: { slug: "carthage", slugs: { fr: "carthage", en: "carthage", de: "karthago", ar: "قرطاج" }, name: L("Carthage"), summary: L("s"), region: "Tunis", image: "https://x.com/a.jpg", fromPrice: 50 } });
  await tables.tour.create({ data: { slug: "tour-1", title: L("T"), summary: L("s"), duration: "1 day", price: 60, image: "https://x.com/b.jpg", destinationId: d.id } });
  await tables.profile.create({ data: { id: 1, fullName: "Walid", title: L("Guide"), heroLead: L("x"), about: L("y") } });
  await tables.legalPage.create({ data: { slug: "privacy", title: L("P"), body: L("B") } });
};
prisma.__seed();
exports.prisma = prisma;
