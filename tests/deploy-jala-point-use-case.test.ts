import fs from "node:fs/promises";
import path from "node:path";
import { describe, expect, it } from "vitest";

const repoRoot = path.resolve(new URL("..", import.meta.url).pathname);
const recipePath = path.join(repoRoot, "skills/deploy-jala/references/use-cases/deploy-jala-point.md");

const section = (raw: string, start: string, end?: string) =>
  raw.slice(raw.indexOf(start), end ? raw.indexOf(end, raw.indexOf(start)) : undefined);

const expectSwitchBeforeRestart = (text: string) => {
  const switchIndex = text.indexOf("nvm use 20.13.1");
  const restartIndex = text.indexOf("pm2 restart jala-points");
  expect(switchIndex).toBeGreaterThan(-1);
  expect(restartIndex).toBeGreaterThan(switchIndex);
};

describe("deploy-jala point recipe", () => {
  it("uses main for production and pulls it explicitly", async () => {
    const raw = await fs.readFile(recipePath, "utf8");

    expect(raw).toContain("production uses `main`");
    expect(section(raw, "### Production", "## Verify")).toContain("git pull origin main");
  });

  it("switches back to Node 20.13.1 before the pm2 restart in Production and Recovery", async () => {
    const raw = await fs.readFile(recipePath, "utf8");

    expectSwitchBeforeRestart(section(raw, "### Production", "## Verify"));
    expectSwitchBeforeRestart(section(raw, "## Recovery"));
    expect(raw).not.toMatch(/npm install -g pm2|pnpm add -g pm2|yarn global add pm2/);
  });
});
