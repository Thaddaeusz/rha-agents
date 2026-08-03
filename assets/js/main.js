/* RHA — FWA-style fan + interactions */
(function () {
  const AGENTS = [
    { id: 0, name: "Hood Trader", type: "Executor", rarity: "Core", value: "—", img: "assets/images/agent-0.jpg" },
    { id: 1, name: "Visor Analyst", type: "Analyst", rarity: "Rare", value: "—", img: "assets/images/agent-1.jpg" },
    { id: 2, name: "Pulse Bot", type: "Scout", rarity: "Common", value: "—", img: "assets/images/agent-2.jpg" },
    { id: 3, name: "Mask Operative", type: "Stealth", rarity: "Epic", value: "—", img: "assets/images/agent-3.jpg" },
    { id: 4, name: "Chrome Bull", type: "Executor", rarity: "Rare", value: "—", img: "assets/images/agent-4.jpg" },
    { id: 5, name: "Neural Muse", type: "Strategist", rarity: "Legendary", value: "—", img: "assets/images/agent-5.jpg" },
    { id: 6, name: "Fox Runner", type: "Scout", rarity: "Rare", value: "—", img: "assets/images/agent-6.jpg" },
  ];

  let center = 0;
  let qty = 1;

  function posFor(index) {
    let d = index - center;
    const n = AGENTS.length;
    if (d > n / 2) d -= n;
    if (d < -n / 2) d += n;
    return d;
  }

  function renderFan() {
    const fan = document.getElementById("fan");
    if (!fan) return;
    fan.innerHTML = "";

    AGENTS.forEach((agent, i) => {
      const d = posFor(i);
      if (d < -3 || d > 3) return;

      const card = document.createElement("article");
      card.className = "prize-card" + (d === 0 ? " active" : "");
      card.dataset.pos = String(d);
      card.dataset.index = String(i);
      card.setAttribute("role", "button");
      card.setAttribute("tabindex", "0");
      card.setAttribute("aria-label", agent.name);

      card.innerHTML = `
        <div class="prize-card-frame">
          <img src="${agent.img}" alt="${agent.name}" loading="lazy" draggable="false" />
          <div class="prize-meta">
            <div class="prize-name-row">
              <span class="prize-name">${agent.name}</span>
              <span class="prize-id">#${agent.id}</span>
            </div>
            <div class="prize-stats">
              <div class="prize-stat">
                <span class="k">Type</span>
                <span class="v">${agent.type}</span>
              </div>
              <div class="prize-stat">
                <span class="k">Rarity</span>
                <span class="v green">${agent.rarity}</span>
              </div>
            </div>
          </div>
        </div>
      `;

      card.addEventListener("click", () => {
        center = i;
        renderFan();
      });
      card.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          center = i;
          renderFan();
        }
      });

      fan.appendChild(card);
    });
  }

  function renderActivity() {
    const body = document.getElementById("activity-body");
    if (!body) return;
    body.innerHTML = AGENTS.map(
      (a) => `
      <tr>
        <td>
          <div class="cell-agent">
            <img src="${a.img}" alt="" />
            <div>
              <div class="name">${a.name}</div>
              <div class="sub">#${a.id}</div>
            </div>
          </div>
        </td>
        <td>${a.type}</td>
        <td><span class="badge">Live Soon</span></td>
        <td class="muted">Robinhood</td>
        <td class="soon-text">Coming Soon</td>
      </tr>`
    ).join("");
  }

  function setupQty() {
    const input = document.getElementById("qty");
    const label = document.getElementById("qty-label");
    const minus = document.getElementById("qty-minus");
    const plus = document.getElementById("qty-plus");
    if (!input) return;

    function sync() {
      input.value = String(qty);
      if (label) label.textContent = String(qty);
    }

    minus?.addEventListener("click", () => {
      qty = Math.max(1, qty - 1);
      sync();
    });
    plus?.addEventListener("click", () => {
      qty = Math.min(1, qty + 1); // safe batch max 1 like FWA
      sync();
    });
  }

  function setupCopy() {
    const btn = document.getElementById("copy-ca");
    const input = document.getElementById("contract-address");
    if (!btn || !input) return;
    btn.addEventListener("click", async () => {
      const val = input.value;
      if (!val || /^coming soon$/i.test(val)) return;
      try {
        await navigator.clipboard.writeText(val);
      } catch (_) {
        input.select();
      }
    });
  }

  function setupMenu() {
    const btn = document.getElementById("menu-btn");
    const nav = document.getElementById("mobile-nav");
    if (!btn || !nav) return;
    btn.addEventListener("click", () => {
      const open = btn.getAttribute("aria-expanded") === "true";
      btn.setAttribute("aria-expanded", String(!open));
      nav.classList.toggle("open", !open);
    });
  }

  function setupKeyboard() {
    document.addEventListener("keydown", (e) => {
      if (e.target && (e.target.tagName === "INPUT" || e.target.tagName === "TEXTAREA")) return;
      if (e.key === "ArrowLeft") {
        center = (center - 1 + AGENTS.length) % AGENTS.length;
        renderFan();
      } else if (e.key === "ArrowRight") {
        center = (center + 1) % AGENTS.length;
        renderFan();
      }
    });
  }

  function setupSwipe() {
    const fan = document.getElementById("fan");
    if (!fan) return;
    let startX = null;
    fan.addEventListener(
      "touchstart",
      (e) => {
        startX = e.changedTouches[0].clientX;
      },
      { passive: true }
    );
    fan.addEventListener(
      "touchend",
      (e) => {
        if (startX == null) return;
        const dx = e.changedTouches[0].clientX - startX;
        if (Math.abs(dx) > 40) {
          center = dx < 0 ? (center + 1) % AGENTS.length : (center - 1 + AGENTS.length) % AGENTS.length;
          renderFan();
        }
        startX = null;
      },
      { passive: true }
    );
  }

  function setupTabs() {
    document.querySelectorAll(".tabs button").forEach((btn) => {
      btn.addEventListener("click", () => {
        document.querySelectorAll(".tabs button").forEach((b) => b.classList.remove("active"));
        btn.classList.add("active");
      });
    });
  }

  document.addEventListener("DOMContentLoaded", () => {
    renderFan();
    renderActivity();
    setupQty();
    setupCopy();
    setupMenu();
    setupKeyboard();
    setupSwipe();
    setupTabs();
  });
})();
