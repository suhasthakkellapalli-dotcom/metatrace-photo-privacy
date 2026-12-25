"use strict";
const $ = (id) => document.getElementById(id);
const show = (message) => ($("status").textContent = message);
function element(tag, text, cls = "") {
  const node = document.createElement(tag);
  node.textContent = text;
  node.className = cls;
  return node;
}
function bind(id, fn) {
  const node = $(id);
  node.addEventListener(
    node.tagName === "FORM" ? "submit" : "click",
    async (event) => {
      event.preventDefault();
      const button = event.submitter || node;
      button.disabled = true;
      show("Working…");
      try {
        await fn();
        if ($("status").textContent === "Working…") show("");
      } catch (error) {
        show(error.message);
      } finally {
        button.disabled = false;
      }
    },
  );
}

function clearReport() {
  $("download").hidden = true;
  $("view").hidden = true;
  $("report").textContent = "Ready to inspect.";
}
$("photo").onchange = clearReport;
async function inspect(file) {
  clearReport();
  const form = new FormData();
  form.append("photo", file);
  const response = await fetch("/api/inspect", { method: "POST", body: form });
  const data = await response.json();
  if (!response.ok) throw Error(data.error);
  $("report").replaceChildren();
  for (const [name, value] of Object.entries(data.fields)) {
    const row = element("div", name, "row item");
    row.append(element("b", value));
    $("report").append(row);
  }
  URL.revokeObjectURL($("view").src);
  $("view").src = URL.createObjectURL(file);
  $("view").hidden = false;
  $("download").href = "data:image/png;base64," + data.png;
  $("download").hidden = false;
}
bind("example", async () => {
  $("inspect").reset();
  await inspect(await (await fetch("/example")).blob());
});
bind("inspect", () => inspect($("photo").files[0]));
