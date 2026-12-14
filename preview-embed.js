/*
  Because Marketing — client preview custom element for Wix
  Tag name:   lakeside-preview (or leave Wix's default tag)
  Server URL: https://becausemarketing2025.github.io/lakeside-floors/preview-embed.js

  Shows the Lakeside Floors To Go concept site (and partner portal demo)
  inside a framed preview with page + device switching.
  Optional attributes (Wix: Set Attributes):
    src     base URL of the site to preview (default below)
    client  client name shown in the bar
    page    "site" (default) or "portal" — which page opens first
    height  optional, e.g. 900 or 90vh (default: full screen height)
*/
(function () {
  const BASE = "https://becausemarketing2025.github.io/lakeside-floors/";
  const ICONS = {
    desktop: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="2" y="4" width="20" height="13" rx="2"/><path d="M8 21h8M12 17v4"/></svg>',
    tablet: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="5" y="2" width="14" height="20" rx="2"/><path d="M11 18h2"/></svg>',
    mobile: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="7" y="2" width="10" height="20" rx="2"/><path d="M11 18h2"/></svg>',
    open: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M14 4h6v6"/><path d="M20 4l-9 9"/><path d="M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5"/></svg>',
    reload: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M20 11a8 8 0 1 0-2.3 5.7"/><path d="M20 4v7h-7"/></svg>'
  };
  const WIDTHS = { desktop: "100%", tablet: "820px", mobile: "390px" };

  class LakesidePreview extends HTMLElement {
    static get observedAttributes() { return ["src", "client", "page", "height"]; }
    constructor() {
      super();
      this.attachShadow({ mode: "open" });
      this.device = "desktop";
      this.page = "site";
    }
    connectedCallback() { this.page = this.getAttribute("page") === "portal" ? "portal" : "site"; this.render(); }
    attributeChangedCallback() { if (this.shadowRoot.innerHTML) this.render(); }

    get base() { let b = this.getAttribute("src") || BASE; return b.endsWith("/") ? b : b + "/"; }
    url() { return this.base + (this.page === "portal" ? "portal.html" : "index.html"); }

    render() {
      const h = this.getAttribute("height"); if (h) this.style.setProperty("--lp-h", /^\d+$/.test(h) ? h + "px" : h); else this.style.removeProperty("--lp-h");
      const client = this.getAttribute("client") || "Lakeside Floors To Go";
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
  .note{font-size:11px;color:#6b767c;text-align:center;padding:6px;background:#e9e5de}
  @media (max-width:760px){.seg.dev{display:none}.title span{display:none}.act span{display:none}}
</style>
<div class="shell">
  <div class="bar">
    <div class="dots"><i></i><i></i><i></i></div>
    <div class="title"><b>${client}</b><span>Website concept preview · by Because Marketing</span></div>
    <div class="seg pages" role="tablist" aria-label="Page">
      <button data-page="site" class="${this.page === "site" ? "on" : ""}">Website</button>
      <button data-page="portal" class="${this.page === "portal" ? "on" : ""}">Partner portal</button>
    </div>
    <div class="seg dev" aria-label="Device">
      ${["desktop", "tablet", "mobile"].map(d => `<button data-dev="${d}" class="${this.device === d ? "on" : ""}" title="${d}">${ICONS[d]}</button>`).join("")}
    </div>
    <button class="act ghost" data-reload title="Reload">${ICONS.reload}</button>
    <a class="act" data-open href="${this.url()}" target="_blank" rel="noopener">${ICONS.open}<span>Open full screen</span></a>
  </div>
  <div class="stage ${this.device === "desktop" ? "" : "framed"}">
    <div class="frame" style="width:${WIDTHS[this.device]}"><iframe title="${client} website preview" src="${this.url()}" loading="lazy"></iframe></div>
  </div>
  <div class="note">Concept preview for review purposes. Confidential. © Because Marketing. All rights reserved.</div>
</div>`;
      const sr = this.shadowRoot;
      sr.querySelectorAll("[data-page]").forEach(b => b.onclick = () => { this.page = b.dataset.page; this.render(); });
      sr.querySelectorAll("[data-dev]").forEach(b => b.onclick = () => { this.device = b.dataset.dev; this.render(); });
      sr.querySelector("[data-reload]").onclick = () => { const f = sr.querySelector("iframe"); f.src = this.url(); };
    }
  }
  if (!customElements.get("lakeside-preview")) customElements.define("lakeside-preview", LakesidePreview);
  // Also answer to Wix's default tag, so it works even if Tag Name is left as the default
  if (!customElements.get("wix-default-custom-element")) customElements.define("wix-default-custom-element", class extends LakesidePreview {});
})();
