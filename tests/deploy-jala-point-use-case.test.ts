import fs from "node:fs/promises";
import path from "node:path";
import { describe, expect, it } from "vitest";

const repoRoot = path.resolve(new URL("..", import.meta.url).pathname);
const recipePath = path.join(repoRoot, "skills/deploy-jala/references/use-cases/deploy-jala-point.md");

describe("deploy-jala point recipe", () => {
  it("uses main for production, not release/* or master", async () => {
    const raw = await fs.readFile(recipePath, "utf8");

    expect(raw).toContain("production uses `main`");
    expect(raw).not.toContain("production uses `release/*` or `master`");
  });

  it("pulls production main explicitly so a missing upstream cannot block the deploy", async () => {
    const raw = await fs.readFile(recipePath, "utf8");
    const production = raw.slice(raw.indexOf("### Production"), raw.indexOf("## Verify"));

    expect(production).toContain("git pull origin main");
  });

  it("builds under plain Node 20, then switches back to 20.13.1 before the pm2 restart", async () => {
    const raw = await fs.readFile(recipePath, "utf8");
    const production = raw.slice(raw.indexOf("### Production"), raw.indexOf("## Verify"));

    const switchIndex = production.indexOf("nvm use 20.13.1");
    const restartIndex = production.indexOf("pm2 restart jala-points");

    expect(switchIndex).toBeGreaterThan(-1);
    expect(restartIndex).toBeGreaterThan(switchIndex);
    expect(production).toContain("pm2 --version");
    expect(production).toContain("5.3.1");
  });

  it("never installs or upgrades pm2 as part of the deploy", async () => {
    const raw = await fs.readFile(recipePath, "utf8");

    expect(raw).not.toMatch(/npm install -g pm2|pnpm add -g pm2|yarn global add pm2/);
    expect(raw).toContain("Do not install or upgrade pm2");
  });

  it("recovery restarts pm2 only after switching back to Node 20.13.1", async () => {
    const raw = await fs.readFile(recipePath, "utf8");
    const recovery = raw.slice(raw.indexOf("## Recovery"));

    const switchIndex = recovery.indexOf("nvm use 20.13.1");
    const restartIndex = recovery.indexOf("pm2 restart jala-points");

    expect(switchIndex).toBeGreaterThan(-1);
    expect(restartIndex).toBeGreaterThan(switchIndex);
  });
});
