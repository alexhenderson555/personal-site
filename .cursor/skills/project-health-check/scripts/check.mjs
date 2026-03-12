import { execSync } from "child_process";

const checks = [
  { name: "TypeScript", command: "npx tsc --noEmit", key: "typescript" },
  { name: "Lint", command: "npx next lint", key: "lint" },
  { name: "Build", command: "npm run build", key: "build" },
];

const results = [];

for (const check of checks) {
  try {
    const output = execSync(check.command, {
      encoding: "utf-8",
      stdio: "pipe",
      timeout: 120000,
    });
    results.push({ ...check, status: "PASS", output: output.trim() });
  } catch (error) {
    results.push({
      ...check,
      status: "FAIL",
      output: error.stdout?.trim() || error.stderr?.trim() || error.message,
    });
  }
}

console.log("\n## Health Check Results\n");
console.log("| Check | Status | Details |");
console.log("|-------|--------|---------|");

for (const r of results) {
  const details =
    r.status === "PASS"
      ? "No issues"
      : r.output.split("\n").slice(0, 3).join("; ");
  console.log(`| ${r.name} | ${r.status} | ${details} |`);
}

const allPass = results.every((r) => r.status === "PASS");
console.log(`\n**Overall: ${allPass ? "HEALTHY" : "NEEDS ATTENTION"}**\n`);

if (!allPass) {
  console.log("### Failures\n");
  for (const r of results.filter((r) => r.status === "FAIL")) {
    console.log(`#### ${r.name}\n\`\`\`\n${r.output}\n\`\`\`\n`);
  }
}
