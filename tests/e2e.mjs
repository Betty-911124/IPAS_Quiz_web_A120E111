import { chromium } from "playwright-core";
import { spawn, execFileSync } from "node:child_process";
import { once } from "node:events";
import { copyFileSync, mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { resolve } from "node:path";
import { setTimeout as delay } from "node:timers/promises";
import assert from "node:assert/strict";

const dir = mkdtempSync(resolve(tmpdir(), "ipas-browser-"));
const schema = resolve(dir, "schema.prisma");
process.env.QUIZ_TEST_URL = "file:" + resolve(dir, "dev.db").replaceAll("\\", "/");
const url = "http://127.0.0.1:32917";
let browser, server;
try {
  copyFileSync("prisma/schema.prisma", schema);
  const run = (...args) => execFileSync(process.execPath, args);
  run("node_modules/prisma/build/index.js", "db", "push", "--schema", schema, "--skip-generate");
  run("--import", "tsx", "prisma/seed.ts");
  server = spawn(process.execPath, [
    "node_modules/next/dist/bin/next", "start", "-H", "127.0.0.1", "-p", "32917"
  ], {stdio:"inherit"});
  for (let i = 0; i < 100; i++) {
    if (server.exitCode !== null) throw Error("Next.js 啟動失敗");
    if (await fetch(url).then(r=>r.ok).catch(()=>false)) break;
    await delay(150);
  }
  assert.equal(server.exitCode,null);
  browser = await chromium.launch({channel:process.env.BROWSER_CHANNEL || "chrome"});
  const page = await browser.newPage();
  page.setDefaultTimeout(8000);
  page.on("pageerror", e=>console.error(e));
  page.on("dialog", dialog=>dialog.accept());
  await page.goto(url);
  const button = name => page.getByRole("button", {name}).first();
  await button("開始測驗").click();
  await page.waitForURL("**/quiz/*");
  await button(/辨識垃圾郵件/).click();
  await page.locator('button[aria-pressed="true"]').waitFor();
  await page.reload();
  await page.getByText("已答 1 / 6").waitFor();
  await button("上一題").click();
  await page.locator('button[aria-pressed="true"]').waitFor();
  await button("下一題").click();
  await button("確認交卷").click();
  await page.waitForURL("**/result/*");
  await page.getByText(/16\.7 分/).waitFor();
  assert.equal(await page.locator("article").count(),7);
  await button("僅看錯題").click();
  await page.getByText(/分類模型從標記/).waitFor({state:"hidden"});
  assert.equal(await page.locator("article").count(),6);
  await page.getByRole("link",{name:"錯題本"}).click();
  await button("移除錯題").waitFor();
  assert.equal(await page.locator("article").count(),5);
  await button("移除錯題").click();
  await page.locator("article").nth(4).waitFor({state:"hidden"});
  await page.reload();
  assert.equal(await page.locator("article").count(),4);
  console.log("Chrome 作答、重整、交卷、篩選及移除通過");
} finally {
  await browser?.close();
  if (server && server.exitCode === null) {
    const closed = once(server,"close");
    server.kill();
    await closed;
  }
  rmSync(dir,{recursive:true,force:true,maxRetries:5});
}
