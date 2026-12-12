(() => {
  const ID = "block-mode-switcher";
  const STYLE_ID = `${ID}-style`;
  const NAVBAR_SRC = "https://cattymod.app/assets/classic-nav.js";

  const MODES = {
    stacked: {
      url: "https://studio.cattymod.app",
      aliases: ["stacked", "stacking", "stacking blocks", "studio"]
    },
    jr: {
      url: "https://jr.cattymod.app",
      aliases: ["jr", "horizontal", "horizontal blocks"]
    },
    code: {
      url: "https://code.cattymod.app",
      aliases: ["code", "text", "text coding"]
    }
  };

  const CSS = `
.cattymod-navbar-wrapper nav {
  position: relative;
}

#${ID} {
  position: absolute;
  left: 50%;
  top: 50%;
  transform: translate(-50%, -50%);
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 4px;
  flex-shrink: 0;
  z-index: 1;
}

#${ID} button {
  width: 36px;
  height: 36px;
  display: flex;
  align-items: center;
  justify-content: center;
  border: 0;
  border-radius: 6px;
  background: transparent;
  color: var(--bms-icon-color, #fff);
  cursor: pointer;
  opacity: .48;
  transition: background .15s, opacity .15s;
}

#${ID} button.active {
  opacity: 1;
  background: var(--bms-active-bg, rgba(255,255,255,.13));
}

#${ID} button:hover {
  opacity: 1;
  background: var(--bms-hover-bg, rgba(255,255,255,.10));
}

#${ID} svg {
  width: 24px;
  height: 24px;
}

#${ID} img {
  width: 20px;
  height: 20px;
  object-fit: contain;
  filter: var(--bms-image-filter, brightness(0) invert(1));
}

@media (max-width: 500px) {
  #${ID} {
    gap: 2px;
  }

  #${ID} button {
    width: 30px;
    height: 30px;
  }

  #${ID} svg {
    width: 18px;
    height: 18px;
  }

  #${ID} img {
    width: 16px;
    height: 16px;
  }
}
`;

  let observer = null;
  let syncTimer = null;

  function resolveSelectedMode() {
    const raw = window.cattymod && window.cattymod.navSelect;
    if (typeof raw !== "string") return null;

    const normalized = raw.trim().toLowerCase();
    if (!normalized) return null;

    for (const [key, config] of Object.entries(MODES)) {
      if (key === normalized || config.aliases.includes(normalized)) {
        return key;
      }
    }

    return null;
  }

  function syncSelection(switcher) {
    const selected = resolveSelectedMode();
    const buttons = switcher.querySelectorAll("button[data-mode]");

    buttons.forEach((btn) => {
      const isActive = selected !== null && btn.dataset.mode === selected;
      btn.classList.toggle("active", isActive);
      btn.setAttribute("aria-pressed", String(isActive));
    });
  }

  function updateTheme() {
    let theme = null;

    try {
      const data = JSON.parse(localStorage.getItem("tw:theme") || "{}");
      theme = data.gui;
    } catch (error) {}

    const dark =
      theme === "dark" ||
      theme === "midnight" ||
      (!["light", "dark", "midnight"].includes(theme) &&
        window.matchMedia("(prefers-color-scheme: dark)").matches);

    const root = document.documentElement;
    root.style.setProperty("--bms-icon-color", dark ? "#fff" : "#333");
    root.style.setProperty(
      "--bms-image-filter",
      dark ? "brightness(0) invert(1)" : "brightness(0) invert(.2)"
    );
    root.style.setProperty(
      "--bms-active-bg",
      dark ? "rgba(255,255,255,.13)" : "rgba(0,0,0,.10)"
    );
    root.style.setProperty(
      "--bms-hover-bg",
      dark ? "rgba(255,255,255,.10)" : "rgba(0,0,0,.07)"
    );
  }

  function createSwitcher() {
    const switcher = document.createElement("div");
    switcher.id = ID;
    switcher.setAttribute("role", "group");
    switcher.setAttribute("aria-label", "Block Mode Switcher");

    switcher.innerHTML = `
      <button
        data-mode="stacked"
        type="button"
        title="Stacked Blocks"
        aria-label="Stacked Blocks"
        aria-pressed="false"
      >
        <svg xmlns="http://www.w3.org/2000/svg"
          width="24" height="24" viewBox="0 0 24 24"
          fill="none" stroke="currentColor"
          stroke-width="2" stroke-linecap="round"
          stroke-linejoin="round">
          <path d="M19 5a2 2 0 0 1 2 2v11a2 2 0 0 1-2 2h-5.586a1 1 0 0 0-.707.293l-1.414 1.414a1 1 0 0 1-.707.293H8.414a1 1 0 0 1-.707-.293l-1.414-1.414A1 1 0 0 0 5.586 20H5a2 2 0 0 1-2-2V5.286c0-.394.11-.785.36-1.09a6 6 0 0 1 9.168-.133C12.996 4.6 13.637 5 14.35 5z"/>
          <path d="M21 12h-7.586a1 1 0 0 0-.707.293l-1.414 1.414a1 1 0 0 1-.707.293H8.414a1 1 0 0 1-.707-.293l-1.414-1.414A1 1 0 0 0 5.586 12H3"/>
        </svg>
      </button>

      <button
        data-mode="jr"
        type="button"
        title="Jr Blocks"
        aria-label="Jr Blocks"
        aria-pressed="false"
      >
        <img
          src="https://jr.cattymod.app/app/inapp/images/gohome.png"
          alt=""
        >
      </button>

      <button
        data-mode="code"
        type="button"
        title="Code"
        aria-label="Code"
        aria-pressed="false"
      >
        <svg xmlns="http://www.w3.org/2000/svg"
          width="24" height="24" viewBox="0 0 24 24"
          fill="none" stroke="currentColor"
          stroke-width="2" stroke-linecap="round"
          stroke-linejoin="round"
          class="lucide lucide-code-xml preview-icon">
          <path d="m18 16 4-4-4-4"/>
          <path d="m6 8-4 4 4 4"/>
          <path d="m14.5 4-5 16"/>
        </svg>
      </button>
    `;

    switcher.addEventListener("click", (event) => {
      const btn = event.target.closest("button[data-mode]");
      if (!btn) return;

      const mode = btn.dataset.mode;
      const targetUrl = MODES[mode] && MODES[mode].url;
      const selected = resolveSelectedMode();

      if (mode === selected || !targetUrl) return;
      window.location.href = targetUrl;
    });

    syncSelection(switcher);
    return switcher;
  }

  function install() {
    const navs = document.querySelectorAll(".cattymod-navbar-wrapper nav");
    navs.forEach((nav) => {
      let switcher = nav.querySelector(`#${ID}`);
      if (!switcher) {
        switcher = createSwitcher();
        nav.appendChild(switcher);
      } else {
        syncSelection(switcher);
      }
    });
  }

  function loadNavbarScript(callback) {
    const existing = document.querySelector(`script[src="${NAVBAR_SRC}"]`);
    if (existing) {
      if (document.querySelector(".cattymod-navbar-wrapper nav")) {
        callback();
      } else {
        existing.addEventListener("load", callback, { once: true });
      }
      return;
    }

    const script = document.createElement("script");
    script.src = NAVBAR_SRC;
    script.async = true;
    script.addEventListener("load", callback, { once: true });
    document.head.appendChild(script);
  }

  function init() {
    if (localStorage.getItem("cattymod:codeModeSwitch") === "false") {
      return;
    }

    if (!document.getElementById(STYLE_ID)) {
      const styleElement = document.createElement("style");
      styleElement.id = STYLE_ID;
      styleElement.textContent = CSS;
      document.head.appendChild(styleElement);
    }

    updateTheme();
    loadNavbarScript(install);
    install();

    if (!observer && document.body) {
      observer = new MutationObserver(() => {
        install();
      });
      observer.observe(document.body, {
        childList: true,
        subtree: true,
      });
    }

    if (!syncTimer) {
      syncTimer = setInterval(() => {
        updateTheme();
        install();
      }, 250);
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init, { once: true });
  } else {
    init();
  }
})();
