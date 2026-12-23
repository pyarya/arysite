// Resume links open the newest PDF from Overleaf (via https://github.com/NeverBehave/compile-overleaf), else the local copy.
const API = "https://compile-overleaf.vercel.app/api/read?token=jtfnyyspfxxz";
const LOCAL = "/Aryan_Aryal_Resume.pdf";
let latest; // promise of the PDF link, or null if Overleaf has none
let asked = 0;

function askOverleaf() {
  if (latest && Date.now() - asked < 60_000) return latest;
  asked = Date.now();
  latest = fetch(API, { headers: { Accept: "application/json" } })
    .then((r) => r.json())
    .then((j) => (j.link.pdf.startsWith("http") ? j.link.pdf : null))
    .catch(() => null);
  return latest;
}

const resumeLink = (e) => e.target.closest?.("a.resume");

// hover, touch or keyboard focus gives the request a head start on the click
for (const type of ["pointerover", "focusin"]) {
  document.addEventListener(type, (e) => {
    if (resumeLink(e)) askOverleaf();
  });
}

document.addEventListener("click", async (e) => {
  if (!resumeLink(e) || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
  // open the tab before waiting: Safari blocks window.open after an await
  const tab = window.open("", "_blank");
  if (!tab) return; // blocked: the link itself opens the local copy
  e.preventDefault();
  tab.opener = null;
  tab.document.title = "Resume.pdf";
  tab.document.body.innerHTML = `Opening <a href="${LOCAL}">Resume.pdf</a>...`;
  const link = await Promise.race([askOverleaf(), new Promise((done) => setTimeout(done, 5000))]);
  tab.location.replace(link || new URL(LOCAL, location.href));
});
