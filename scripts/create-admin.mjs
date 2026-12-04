/**
 * Create the first admin user, or another one.
 *
 *   node scripts/create-admin.mjs you@example.com "Your Name" admin
 *
 * The password is read from the terminal without echoing, or from ADMIN_PASSWORD
 * when that is set — never from an argument, where it would sit in shell history
 * and in the process list for anyone on the machine to read.
 *
 * It imports the application's own hashing and storage rather than
 * reimplementing them, so this script cannot drift away from what the sign-in
 * form expects. Node strips the types at load; no build step.
 */
import { createInterface } from "node:readline";
import { hashPassword } from "../src/lib/admin/passwords.ts";
import { adminStore } from "../src/lib/admin/store.ts";
import { newUserId } from "../src/lib/admin/ids.ts";

const [email, name, role = "admin"] = process.argv.slice(2);

if (!email || !name) {
  console.error(
    'Usage: node scripts/create-admin.mjs <email> "<name>" [admin|editor]',
  );
  process.exit(1);
}
if (role !== "admin" && role !== "editor") {
  console.error(`Unknown role "${role}". Use "admin" or "editor".`);
  process.exit(1);
}

async function readPassword() {
  if (process.env.ADMIN_PASSWORD) return process.env.ADMIN_PASSWORD;
  if (!process.stdin.isTTY) {
    const chunks = [];
    for await (const chunk of process.stdin) chunks.push(chunk);
    return Buffer.concat(chunks).toString("utf8").trim();
  }
  const rl = createInterface({ input: process.stdin, output: process.stdout });
  // Mute the echo so the password is not left on screen or in a scrollback.
  const muted = (s) => {
    rl.output.write("\u001b[2K\u001b[200D" + "Password: " + "*".repeat(s.length));
  };
  rl.output.write("Password: ");
  rl.input.on("keypress", () => muted(rl.line || ""));
  const answer = await new Promise((resolve) => rl.question("", resolve));
  rl.output.write("\n");
  rl.close();
  return answer;
}

const password = await readPassword();
if (password.length < 12) {
  console.error(
    "Use at least 12 characters. This account can read every enquiry the " +
      "website has ever received.",
  );
  process.exit(1);
}

const user = {
  id: newUserId(),
  email: email.trim().toLowerCase(),
  name: name.trim(),
  role,
  passwordHash: await hashPassword(password),
  createdAt: new Date().toISOString(),
};

await adminStore().createUser(user);
console.log(`Created ${user.role} "${user.name}" <${user.email}>.`);
console.log("Sign in at /admin/login");
