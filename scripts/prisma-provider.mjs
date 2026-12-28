// Switches the Prisma datasource between SQLite (local) and PostgreSQL (production)
// depending on DATABASE_URL, so the same schema works in both places.
import fs from "node:fs";
import path from "node:path";

const root = process.cwd();
let url = process.env.DATABASE_URL;

if (!url) {
  const envFile = path.join(root, ".env");
  if (fs.existsSync(envFile)) {
    const m = fs.readFileSync(envFile, "utf8").match(/^DATABASE_URL\s*=\s*"?([^"\n]+)"?/m);
    if (m) url = m[1].trim();
  }
}

const provider = url && /^postgres(ql)?:\/\//.test(url) ? "postgresql" : "sqlite";
const schemaPath = path.join(root, "prisma", "schema.prisma");
const schema = fs.readFileSync(schemaPath, "utf8");
const next = schema.replace(/(datasource db \{[^}]*provider\s*=\s*")(\w+)(")/, `$1${provider}$3`);

if (next !== schema) {
  fs.writeFileSync(schemaPath, next);
  console.log(`[prisma-provider] datasource provider set to ${provider}`);
}
