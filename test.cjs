const { chromium } = require("playwright-core");
const assert = require("node:assert/strict");
const { spawn } = require("node:child_process");
(async () => {
  const child = spawn(...[".venv/Scripts/python.exe", ["app.py"]], {
    stdio: "inherit",
    env: { ...process.env, ...{} },
  });
  let browser;
  try {
    browser = await chromium.launch({ channel: "msedge" });
    const p = await browser.newPage();
    p.setDefaultTimeout(12000);
    const errors = [];
    p.on("pageerror", (err) => errors.push(err.message));
    const url = "http://127.0.0.1:4316";
    for (let i = 0; i < 60; i++) {
      if (child.exitCode !== null) throw Error("Server stopped");
      try {
        await p.goto(url);
        break;
      } catch {
        await new Promise((r) => setTimeout(r, 200));
      }
    }
    const click = (id) => p.click("#" + id),
      fill = (id, v) => p.fill("#" + id, v),
      see = (t) => p.getByText(t, { exact: false }).first().waitFor();
    await click("example");
    await see("Demo Camera");
    await see("12.5, 77.0");
    await p.screenshot({ path: "preview.png", fullPage: true });
    const [file] = await Promise.all([
      p.waitForEvent("download"),
      click("download"),
    ]);
    await p.setInputFiles("#photo", {
      name: "clean.png",
      mimeType: "image/png",
      buffer: require("fs").readFileSync(await file.path()),
    });
    await click("inspect button");
    await see("No GPS tags");
    await see("No model tag");
    await see("No date tag");
    await see("0 → 0");
    require("node:child_process").execFileSync(".venv/Scripts/python.exe", [
      "-c",
      "from app import location;assert location({1:'S',2:(1,30,0),3:'W',4:(45,0,0)})=='-1.5, -45.0';assert 'unreadable' in location({1:'N',2:(91,0,0),3:'E',4:(0,0,0)})",
    ]);
    assert.equal(
      (
        await p.request.post(url + "/api/inspect", {
          multipart: {
            photo: {
              name: "bad.png",
              mimeType: "image/png",
              buffer: Buffer.from("bad"),
            },
          },
        })
      ).status(),
      400,
    );
    await p.setViewportSize({ width: 390, height: 844 });
    assert(
      await p.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    );
    assert.equal(child.exitCode, null);
    assert.deepEqual(errors, []);
    console.log("PASS MetaTrace");
  } finally {
    child.kill();
    await browser?.close();
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
