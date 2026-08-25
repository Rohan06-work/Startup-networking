import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

describe("company contact details", () => {
  it("keeps the public contact card linked to the canonical company details", () => {
    const contactPage = readFileSync(resolve(process.cwd(), "app/contact/page.tsx"), "utf8");

    expect(contactPage).toContain("companyContact");
    expect(contactPage).toContain("tel:");
    expect(contactPage).toContain("mailto:");
  });

  it("pins the repository to the latest Node.js release requested by the team", () => {
    expect(readFileSync(resolve(process.cwd(), ".nvmrc"), "utf8").trim()).toBe("26.7.0");
  });
});
