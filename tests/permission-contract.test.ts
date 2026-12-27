import fs from "node:fs/promises";
import path from "node:path";
import { describe, expect, it } from "vitest";

const migrated = ["aws-jala", "crisp", "crisp-jala", "deploy-jala", "github", "github-jala", "gitlab", "gitlab-jala",
  "mailgun", "mailgun-jala", "mailjet", "mailjet-jala", "onesignal", "onesignal-jala", "posthog", "posthog-jala",
  "software-development-jala", "vercel", "vercel-jala"];

describe("runtime permission contract", () => {
  it.each(migrated)("uses check-and-request with the correct namespace in %s", async skill => {
    const raw = await fs.readFile(path.resolve("skills", skill, "SKILL.md"), "utf8");
    expect(raw).toContain("`PERMISSIONS.md`");
    expect(raw).toContain(`skill: "${skill}"`);
    expect(raw).toContain("`authorized`");
    expect(raw).toContain("`pending`");
    expect(raw).toContain("Permission pause notice");
  });

  it("keeps every skill independent of prompt grant lists and retired markers", async () => {
    async function inspect(dir: string): Promise<void> {
      for (const entry of await fs.readdir(dir, { withFileTypes: true })) {
        const file = path.join(dir, entry.name);
        if (entry.isDirectory()) await inspect(file);
        else if (entry.name.endsWith(".md")) {
          const raw = await fs.readFile(file, "utf8");
          for (const retired of ["permissions_per_skill", "have=[", "need=[", "PERMISSION_REQUIRED"]) {
            expect(raw, file).not.toContain(retired);
          }
        }
      }
    }
    await inspect(path.resolve("skills"));
  });
});
