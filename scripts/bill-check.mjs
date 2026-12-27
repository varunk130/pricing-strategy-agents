// Prints the bill increase figures quoted in the README. Run: npm run bill-check
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { tmpdir } from "node:os";
import { join } from "node:path";
import ts from "typescript";

const dir = mkdtempSync(join(tmpdir(), "bill-check-"));
try {
  for (const name of ["data", "pricing"]) {
    const src = readFileSync(new URL(`../src/lib/${name}.ts`, import.meta.url), "utf8");
    const { outputText } = ts.transpileModule(src, { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 } });
    writeFileSync(join(dir, `${name}.js`), outputText);
  }
  const { REFERENCE_MODEL, simulate } = createRequire(import.meta.url)(join(dir, "pricing.js"));
  const { accounts } = simulate(REFERENCE_MODEL);
  const pct = (v) => `${(v * 100).toFixed(1)}%`;
  const over = (limit) => accounts.filter((a) => a.fullBillPct > limit).length;
  console.log(`Customers: ${accounts.length}`);
  console.log(`Largest price increase, at today's usage: ${pct(Math.max(...accounts.map((a) => a.deltaPct)))}`);
  console.log(`Largest full bill increase, with usage growth: ${pct(Math.max(...accounts.map((a) => a.fullBillPct)))}`);
  console.log(`Paying over 15% more, with usage growth: ${over(0.15)}`);
  console.log(`Paying over 50% more, with usage growth: ${over(0.5)}`);
} finally {
  rmSync(dir, { recursive: true });
}
