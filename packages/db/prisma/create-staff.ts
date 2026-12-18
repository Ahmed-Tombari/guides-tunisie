// Creates a back-office account.
//   STAFF_PASSWORD='a-long-password' pnpm staff -- someone@example.com "Full Name" EDITOR
// Roles: EDITOR (content), MODERATOR (reviews, messages, calls), SUPER_ADMIN (everything).
// Without STAFF_PASSWORD a random one is generated and printed once.
import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";
import { randomBytes } from "crypto";

const ROLES = ["EDITOR", "MODERATOR", "SUPER_ADMIN"];
const prisma = new PrismaClient();

async function main() {
  const args = process.argv.slice(2).filter((a) => a !== "--");
  const [emailRaw, name, role] = args;
  if (!emailRaw || !name || !ROLES.includes(role)) {
    console.error('Usage: pnpm staff -- <email> "<Full Name>" <EDITOR|MODERATOR|SUPER_ADMIN>');
    process.exit(1);
  }
  const email = emailRaw.toLowerCase();
  if (!/^\S+@\S+\.\S+$/.test(email)) { console.error("That email address doesn't look valid."); process.exit(1); }
  if (process.env.STAFF_PASSWORD && process.env.STAFF_PASSWORD.length < 12) { console.error("STAFF_PASSWORD must be at least 12 characters."); process.exit(1); }
  if (await prisma.user.findUnique({ where: { email } })) { console.error("An account with that email already exists."); process.exit(1); }

  const generated = !process.env.STAFF_PASSWORD;
  const password = process.env.STAFF_PASSWORD ?? randomBytes(12).toString("base64url");
  await prisma.user.create({ data: { name, email, role: role as any, password: await bcrypt.hash(password, 12), verified: true } });
  console.log(`Created ${role} account for ${email}.`);
  if (generated) console.log(`Temporary password (shown once): ${password}`);
  console.log("They should sign in, change the password and turn on two-factor authentication (Admin → Security).");
}

main().finally(() => prisma.$disconnect());
