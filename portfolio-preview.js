/*
  Because Marketing — shared portfolio preview custom element for Wix
  Tag name:   bm-portfolio-preview (also works as lakeside-preview, cowboy-jack-preview or Wix's default tag)
  Server URL: https://becausemarketing2025.github.io/lakeside-floors/portfolio-preview.js

  One element for every portfolio page. The dynamic page's Velo code sets
  these attributes from the CMS "Portfolio" collection:
    src     base URL of the site to preview   (CMS: previewUrl)
    client  name shown in the bar             (CMS: title)
    tabs    page tabs, e.g.  "Website=index.html | Partner portal=portal.html"
            (one tab = no tab switcher shown) (CMS: tabs)
    page    optional: which tab opens first (tab label or file name)
    height  optional, e.g. 900 or 90vh (default: full screen height)
    passhash optional SHA-256 hex of a password (CMS: passwordHash). When set,
            a "Guest Area" password screen shows until the right password is
            entered; unlocking is remembered for the browser session.
*/
(function () {
  const ICONS = {
    desktop: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="2" y="4" width="20" height="13" rx="2"/><path d="M8 21h8M12 17v4"/></svg>',
    tablet: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="5" y="2" width="14" height="20" rx="2"/><path d="M11 18h2"/></svg>',
    mobile: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="7" y="2" width="10" height="20" rx="2"/><path d="M11 18h2"/></svg>',
    open: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M14 4h6v6"/><path d="M20 4l-9 9"/><path d="M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5"/></svg>',
    reload: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M20 11a8 8 0 1 0-2.3 5.7"/><path d="M20 4v7h-7"/></svg>'
  };
  const WIDTHS = { desktop: "100%", tablet: "820px", mobile: "390px" };
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

  async function sha256(text) {
    const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(text));
    return [...new Uint8Array(buf)].map(b => b.toString(16).padStart(2, "0")).join("");
  }
  const unlockKey = h => "bm-portfolio-unlocked:" + h;
  function isUnlocked(h) { try { return sessionStorage.getItem(unlockKey(h)) === "1"; } catch (e) { return false; } }
  function remember(h) { try { sessionStorage.setItem(unlockKey(h), "1"); } catch (e) {} }

  function parseTabs(raw) {
    const tabs = String(raw || "").split("|").map(s => s.trim()).filter(Boolean).map(s => {
      const i = s.indexOf("=");
      return i > -1 ? { label: s.slice(0, i).trim(), file: s.slice(i + 1).trim() } : { label: s, file: s };
    });
    return tabs.length ? tabs : [{ label: "Website", file: "index.html" }];
  }

  class PortfolioPreview extends HTMLElement {
    static get observedAttributes() { return ["src", "client", "tabs", "page", "height", "passhash"]; }
    constructor() {
      super();
      this.attachShadow({ mode: "open" });
      this.device = "desktop";
      this.tab = 0;
      this.pagePicked = false;
      this.unlockedNow = false;
    }
    connectedCallback() { this.render(); }
    attributeChangedCallback(name) {
      if (name === "page" || name === "tabs") this.pagePicked = false;
      this.render();
    }

    get base() { const b = this.getAttribute("src") || ""; return !b || b.endsWith("/") ? b : b + "/"; }
    get tabs() { return parseTabs(this.getAttribute("tabs")); }
    get passhash() { return (this.getAttribute("passhash") || "").trim().toLowerCase(); }
    get locked() { const h = this.passhash; return !!h && !this.unlockedNow && !isUnlocked(h); }
    url() {
      const t = this.tabs[this.tab] || this.tabs[0];
      return /^https?:\/\//.test(t.file) ? t.file : this.base + t.file;
    }

    render() {
      const h = this.getAttribute("height");
      if (h) this.style.setProperty("--lp-h", /^\d+$/.test(h) ? h + "px" : h); else this.style.removeProperty("--lp-h");
      if (this.locked) { this.renderLock(); return; }
      const tabs = this.tabs;
      if (!this.pagePicked) {
        const p = (this.getAttribute("page") || "").toLowerCase();
        const i = p ? tabs.findIndex(t => t.label.toLowerCase() === p || t.file.toLowerCase() === p || t.file.toLowerCase().startsWith(p)) : -1;
        this.tab = i > -1 ? i : 0;
        this.pagePicked = true;
      }
      if (this.tab >= tabs.length) this.tab = 0;
      const client = this.getAttribute("client") || "";
      const ready = !!this.base;

      this.shadowRoot.innerHTML = `
<style>
  :host{display:block;width:100%;height:var(--lp-h,100vh);height:var(--lp-h,100svh);min-height:640px;font-family:Manrope,system-ui,-apple-system,"Segoe UI",sans-serif;color:#121a1f}
  *{box-sizing:border-box}
  .shell{display:flex;flex-direction:column;width:100%;height:100%;background:#e9e5de;border-radius:18px;overflow:hidden;border:1px solid rgba(18,26,31,.12)}
  .bar{display:flex;align-items:center;gap:12px;flex-wrap:wrap;padding:10px 14px;background:#121a1f;color:#fff}
  .dots{display:flex;gap:6px}.dots i{width:11px;height:11px;border-radius:50%;background:#ff5f57}.dots i:nth-child(2){background:#febc2e}.dots i:nth-child(3){background:#28c840}
  .title{display:flex;flex-direction:column;line-height:1.2;margin-right:auto;min-width:0}
  .title b{font-size:14px}.title span{font-size:11.5px;color:#a8b4ba;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
  .seg{display:flex;background:rgba(255,255,255,.08);border-radius:999px;padding:3px;gap:2px}
  .seg button{display:inline-flex;align-items:center;gap:6px;border:0;background:none;color:#c9d3d8;font:inherit;font-size:12.5px;font-weight:700;padding:7px 12px;border-radius:999px;cursor:pointer}
  .seg button svg{width:16px;height:16px}
  .seg button.on{background:#fff;color:#121a1f}
  .seg button:hover:not(.on){color:#fff}
  .act{display:inline-flex;align-items:center;gap:6px;border:0;background:#d1222f;color:#fff;font:inherit;font-size:12.5px;font-weight:700;padding:8px 14px;border-radius:999px;cursor:pointer;text-decoration:none}
  .act.ghost{background:rgba(255,255,255,.08)}
  .act svg{width:15px;height:15px}
  .stage{flex:1 1 auto;min-height:0;display:flex;justify-content:center;align-items:stretch;padding:0;overflow:hidden;background:#e9e5de;transition:padding .3s}
  .stage.framed{padding:18px}
  .frame{display:flex;flex-direction:column;width:100%;max-width:100%;background:#fff;transition:width .45s cubic-bezier(.2,.7,.1,1)}
  .stage.framed .frame{border-radius:22px;box-shadow:0 30px 60px -30px rgba(0,0,0,.45);overflow:hidden;border:8px solid #121a1f}
  iframe{display:block;flex:1 1 auto;width:100%;min-height:0;border:0}
  .wait{flex:1;display:grid;place-items:center;color:#6b767c;font-size:13px}
  .note{font-size:11px;color:#6b767c;text-align:center;padding:6px;background:#e9e5de}
  @media (max-width:760px){.seg.dev{display:none}.title span{display:none}.act span{display:none}}
</style>
<div class="shell">
  <div class="bar">
    <div class="dots"><i></i><i></i><i></i></div>
    <div class="title"><b>${esc(client)}</b><span>Website concept preview · by Because Marketing</span></div>
    ${tabs.length > 1 ? `<div class="seg pages" role="tablist" aria-label="Page">
      ${tabs.map((t, i) => `<button data-tab="${i}" class="${i === this.tab ? "on" : ""}">${esc(t.label)}</button>`).join("")}
    </div>` : ""}
    <div class="seg dev" aria-label="Device">
      ${["desktop", "tablet", "mobile"].map(d => `<button data-dev="${d}" class="${this.device === d ? "on" : ""}" title="${d}">${ICONS[d]}</button>`).join("")}
    </div>
    <button class="act ghost" data-reload title="Reload">${ICONS.reload}</button>
    <a class="act" data-open href="${ready ? esc(this.url()) : "#"}" target="_blank" rel="noopener">${ICONS.open}<span>Open full screen</span></a>
  </div>
  <div class="stage ${this.device === "desktop" ? "" : "framed"}">
    <div class="frame" style="width:${WIDTHS[this.device]}">${ready
      ? `<iframe title="${esc(client)} website preview" src="${esc(this.url())}" loading="lazy"></iframe>`
      : `<div class="wait">Loading preview…</div>`}</div>
  </div>
  <div class="note">Concept preview for review purposes. Confidential. © Because Marketing. All rights reserved.</div>
</div>`;
      const sr = this.shadowRoot;
      sr.querySelectorAll("[data-tab]").forEach(b => b.onclick = () => { this.tab = +b.dataset.tab; this.render(); });
      sr.querySelectorAll("[data-dev]").forEach(b => b.onclick = () => { this.device = b.dataset.dev; this.render(); });
      sr.querySelector("[data-reload]").onclick = () => { const f = sr.querySelector("iframe"); if (f) f.src = this.url(); };
    }
  }
  PortfolioPreview.prototype.renderLock = function () {
    this.shadowRoot.innerHTML = `
<style>
  :host{display:block;width:100%;height:var(--lp-h,100vh);height:var(--lp-h,100svh);min-height:640px;font-family:"Helvetica Neue",Helvetica,Arial,sans-serif;color:#121a1f}
  *{box-sizing:border-box}
  .lock{width:100%;height:100%;display:grid;place-items:center;background:#fff}
  form{display:flex;flex-direction:column;align-items:center;gap:0;width:min(320px,86vw)}
  h1{font:700 40px/1.1 "Helvetica Neue",Helvetica,Arial,sans-serif;margin:0 0 14px;letter-spacing:-.01em}
  p{margin:0 0 34px;font-size:13px;color:#121a1f}
  input{width:100%;border:0;border-bottom:1px solid #121a1f;padding:8px 2px;font:inherit;font-size:14px;outline:0;background:transparent}
  input::placeholder{color:#9aa3a8}
  .err{min-height:18px;margin:8px 0 14px;font-size:12px;color:#d1222f;align-self:flex-start}
  button{width:100%;height:44px;border:0;background:#3c4ed6;color:#fff;font:inherit;font-size:14px;cursor:pointer}
  button:hover{background:#2f3fb8}
</style>
<div class="lock"><form autocomplete="off">
  <h1>Guest Area</h1>
  <p>Please enter the password below.</p>
  <input type="password" placeholder="Password" aria-label="Password" required>
  <div class="err" role="alert"></div>
  <button type="submit">Go</button>
</form></div>`;
    const form = this.shadowRoot.querySelector("form");
    const input = form.querySelector("input");
    const err = form.querySelector(".err");
    form.onsubmit = async (ev) => {
      ev.preventDefault();
      const ok = (await sha256(input.value)) === this.passhash;
      if (ok) { remember(this.passhash); this.unlockedNow = true; this.render(); }
      else { err.textContent = "Wrong password. Please try again."; input.select(); }
    };
  };

  if (!customElements.get("bm-portfolio-preview")) customElements.define("bm-portfolio-preview", PortfolioPreview);
  // Also answer to the older/default tag names, so the Wix Tag Name field never matters
  ["wix-default-custom-element", "lakeside-preview", "cowboy-jack-preview"].forEach(tag => {
    if (!customElements.get(tag)) customElements.define(tag, class extends PortfolioPreview {});
  });
})();
