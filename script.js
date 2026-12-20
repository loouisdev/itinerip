const toggle = document.querySelector(".nav-toggle");
const navLinks = document.getElementById("navLinks");

const closeMenu = () => {
  if (!navLinks || !toggle) return;
  navLinks.classList.remove("open");
  toggle.setAttribute("aria-expanded", "false");
};

window.toggleMenu = function (btn) {
  if (!navLinks) return;
  const open = navLinks.classList.toggle("open");
  (btn || toggle)?.setAttribute("aria-expanded", String(open));
};

/* Dark mode */
const themeToggle = document.querySelector(".theme-toggle");
const applyTheme = (t) => {
  document.documentElement.setAttribute("data-theme", t);
  if (themeToggle) {
    const label = t === "dark" ? "Mode clair" : "Mode sombre";
    themeToggle.setAttribute("aria-label", label);
    themeToggle.title = label;
  }
};
applyTheme(localStorage.getItem("theme") || "light");
if (themeToggle) {
  themeToggle.addEventListener("click", () => {
    const next = document.documentElement.getAttribute("data-theme") === "dark" ? "light" : "dark";
    applyTheme(next);
    localStorage.setItem("theme", next);
  });
}

if (toggle && navLinks) {
  navLinks.querySelectorAll("a").forEach((a) => a.addEventListener("click", closeMenu));
  document.addEventListener("click", (e) => {
    if (!navLinks.classList.contains("open")) return;
    if (navLinks.contains(e.target) || e.target.closest?.(".nav-toggle")) return;
    closeMenu();
  });
  document.querySelector(".mobile-cta")?.addEventListener("click", closeMenu);
}

document.querySelectorAll('a[href^="#"]').forEach((a) => {
  a.addEventListener("click", (e) => {
    const id = a.getAttribute("href");
    if (id && id.length > 1) {
      const el = document.querySelector(id);
      if (el) {
        e.preventDefault();
        el.scrollIntoView({ behavior: "smooth" });
      }
    }
  });
});

const modal = document.getElementById("destModal");
if (modal) {
  let step = 0;
  let maxUnlocked = 0;
  let lastTrigger = null;
  const panels = [...modal.querySelectorAll(".step-panel")];
  const tabs = [...modal.querySelectorAll(".step-tab")];
  const prevBtn = modal.querySelector("#prevBtn");
  const nextBtn = modal.querySelector("#nextBtn");
  const recap = modal.querySelector("#recap");
  const errorBox = modal.querySelector("#stepError");

  const validateStep = (n) => {
    if (n === 0) {
      return !!modal.querySelector('input[name="hotel"]:checked');
    }
    if (n === 1) {
      return modal.querySelectorAll('.step-panel[data-step="1"] input[type="checkbox"]:checked').length > 0;
    }
    if (n === 2) {
      return modal.querySelectorAll('.step-panel[data-step="2"] input[type="checkbox"]:checked').length > 0;
    }
    return true;
  };

  const updateTabs = () => {
    tabs.forEach((t, i) => {
      const locked = i > maxUnlocked;
      t.classList.toggle("locked", locked);
      t.disabled = locked;
      t.classList.toggle("done", i < step);
    });
  };

  const showStep = (n) => {
    if (n > maxUnlocked) return;
    step = n;
    panels.forEach((p, i) => { p.hidden = i !== n; });
    tabs.forEach((t, i) => { t.classList.toggle("active", i === n); });
    const cv = modal.querySelector("#confirmView");
    if (cv) cv.hidden = true;
    const sb = modal.querySelector(".steps-bar");
    if (sb) sb.hidden = false;
    const ma = modal.querySelector(".modal-actions");
    if (ma) ma.hidden = false;
    const sp = modal.querySelector("#stepProgress");
    if (sp) sp.textContent = "Étape " + (n + 1) + " sur " + panels.length;
    if (prevBtn) prevBtn.hidden = n === 0;
    if (nextBtn) {
      nextBtn.textContent = n === panels.length - 1 ? "Valider" : "Suivant";
    }
    if (errorBox) errorBox.textContent = "";
    if (n === panels.length - 1 && recap) {
      const hotel = modal.querySelector('input[name="hotel"]:checked');
      const restos = [...modal.querySelectorAll('.step-panel[data-step="1"] input[type="checkbox"]:checked')];
      const acts = [...modal.querySelectorAll('.step-panel[data-step="2"] input[type="checkbox"]:checked')];
      recap.innerHTML =
        '<div class="recap-row"><span class="recap-label">Hôtel</span><span class="recap-value">' + (hotel ? hotel.parentElement.textContent.trim() : "—") + '</span></div>' +
        '<div class="recap-row"><span class="recap-label">Restaurants</span><span class="recap-value">' + (restos.length ? restos.map(c => c.parentElement.textContent.trim()).join(", ") : "—") + '</span></div>' +
        '<div class="recap-row"><span class="recap-label">Activités</span><span class="recap-value">' + (acts.length ? acts.map(c => c.parentElement.textContent.trim()).join(", ") : "—") + '</span></div>';
    }
    updateTabs();
  };

  const saveState = () => {
    try {
      const state = {
        dateIn: modal.querySelector("#dateIn")?.value || "",
        dateOut: modal.querySelector("#dateOut")?.value || "",
        hotel: [...modal.querySelectorAll('input[name="hotel"]')].findIndex((i) => i.checked),
        restos: [...modal.querySelectorAll('.step-panel[data-step="1"] input[type="checkbox"]')].map((i) => i.checked),
        acts: [...modal.querySelectorAll('.step-panel[data-step="2"] input[type="checkbox"]')].map((i) => i.checked)
      };
      localStorage.setItem("itinerip_state", JSON.stringify(state));
    } catch (e) {}
  };
  const loadState = () => {
    try {
      const raw = localStorage.getItem("itinerip_state");
      if (!raw) return;
      modal.querySelectorAll('input[name="hotel"]').forEach((r) => { r.checked = false; });
      modal.querySelectorAll('.step-panel input[type="checkbox"]').forEach((c) => { c.checked = false; });
      const s = JSON.parse(raw);
      if (s.dateIn) { const el = modal.querySelector("#dateIn"); if (el) el.value = s.dateIn; }
      if (s.dateOut) { const el = modal.querySelector("#dateOut"); if (el) el.value = s.dateOut; }
      if (typeof s.hotel === "number" && s.hotel >= 0) {
        const radios = modal.querySelectorAll('input[name="hotel"]');
        if (radios[s.hotel]) radios[s.hotel].checked = true;
      }
      if (Array.isArray(s.restos)) {
        const cbs = modal.querySelectorAll('.step-panel[data-step="1"] input[type="checkbox"]');
        s.restos.forEach((v, i) => { if (cbs[i]) cbs[i].checked = !!v; });
      }
      if (Array.isArray(s.acts)) {
        const cbs = modal.querySelectorAll('.step-panel[data-step="2"] input[type="checkbox"]');
        s.acts.forEach((v, i) => { if (cbs[i]) cbs[i].checked = !!v; });
      }
      maxUnlocked = 0;
      if (validateStep(0)) maxUnlocked = Math.min(1, panels.length - 1);
      if (maxUnlocked >= 1 && validateStep(1)) maxUnlocked = Math.min(2, panels.length - 1);
      if (maxUnlocked >= 2 && validateStep(2)) maxUnlocked = Math.min(3, panels.length - 1);
      if (typeof updateTabs === "function") updateTabs();
    } catch (e) {}
  };

  const buildConfirm = () => {
    const recapEl = modal.querySelector("#confirmRecap");
    const hotel = modal.querySelector('input[name="hotel"]:checked');
    const restos = [...modal.querySelectorAll('.step-panel[data-step="1"] input[type="checkbox"]:checked')];
    const acts = [...modal.querySelectorAll('.step-panel[data-step="2"] input[type="checkbox"]:checked')];
    if (recapEl) {
      recapEl.innerHTML =
        '<div class="recap-row"><span class="recap-label">Hôtel</span><span class="recap-value">' + (hotel ? hotel.parentElement.textContent.trim() : "—") + '</span></div>' +
        '<div class="recap-row"><span class="recap-label">Restaurants</span><span class="recap-value">' + (restos.length ? restos.map((c) => c.parentElement.textContent.trim()).join(", ") : "—") + '</span></div>' +
        '<div class="recap-row"><span class="recap-label">Activités</span><span class="recap-value">' + (acts.length ? acts.map((c) => c.parentElement.textContent.trim()).join(", ") : "—") + '</span></div>';
    }
    const hotelPriceMatch = hotel ? hotel.parentElement.textContent.match(/(\d+)\s*€/) : null;
    const hotelNight = hotelPriceMatch ? parseInt(hotelPriceMatch[1], 10) : 0;
    const dateIn = modal.querySelector("#dateIn")?.value;
    const dateOut = modal.querySelector("#dateOut")?.value;
    let nights = 3;
    if (dateIn && dateOut) {
      const d1 = new Date(dateIn);
      const d2 = new Date(dateOut);
      const diff = (d2 - d1) / (1000 * 60 * 60 * 24);
      if (diff > 0) nights = Math.round(diff);
    }
    const total = hotelNight * nights + acts.length * 35;
    const bl = modal.querySelector("#budgetLine");
    if (bl) bl.textContent = "Estimation : ~" + total + " € pour " + nights + " nuits (hors vol).";
  };

  const openModal = (e) => {
    if (e && e.currentTarget) lastTrigger = e.currentTarget;
    step = 0;
    maxUnlocked = 0;
    modal.classList.add("open");
    modal.setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden";
    showStep(0);
    loadState();
    tabs.forEach((t, i) => t.setAttribute("aria-label", "Étape " + (i + 1)));
    const closeBtn = modal.querySelector(".modal-close");
    if (closeBtn) closeBtn.focus();
  };

  modal.addEventListener("keydown", (e) => {
    if (!modal.classList.contains("open")) return;
    if (e.key === "Escape") {
      e.preventDefault();
      closeModal();
      return;
    }
    if (e.key === "Tab") {
      const focusables = [...modal.querySelectorAll("button:not([disabled]), a[href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex=\"-1\"])")].filter((el) => el.offsetParent !== null || el === document.activeElement);
      if (focusables.length === 0) return;
      const first = focusables[0];
      const last = focusables[focusables.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    }
    if ((e.key === "ArrowRight" || e.key === "ArrowLeft") && document.activeElement && document.activeElement.classList.contains("step-tab")) {
      e.preventDefault();
      const idx = tabs.indexOf(document.activeElement);
      let next = e.key === "ArrowRight" ? idx + 1 : idx - 1;
      while (next >= 0 && next < tabs.length && tabs[next].disabled) next += e.key === "ArrowRight" ? 1 : -1;
      if (next >= 0 && next < tabs.length && !tabs[next].disabled) tabs[next].focus();
    }
  });
  const updateBudgetEstimate = () => {
    const el = modal.querySelector("#budgetEstimate");
    if (!el) return;
    const hotel = modal.querySelector('input[name="hotel"]:checked');
    const m = hotel?.parentElement?.textContent?.match(/(\d+)\s*€/);
    const price = m ? parseInt(m[1], 10) : 0;
    const di = modal.querySelector("#dateIn")?.value;
    const do2 = modal.querySelector("#dateOut")?.value;
    let nights = 0;
    if (di && do2) {
      const diff = (new Date(do2) - new Date(di)) / (1000 * 60 * 60 * 24);
      if (diff > 0) nights = Math.round(diff);
    }
    el.textContent = (nights > 0 && price > 0)
      ? ("Budget estimé : " + (price * nights + 70) + " € pour " + nights + " nuits (hors vol)")
      : "";
  };
  modal.querySelector("#dateIn")?.addEventListener("change", updateBudgetEstimate);
  modal.querySelector("#dateOut")?.addEventListener("change", updateBudgetEstimate);
  modal.querySelectorAll('input[name="hotel"]').forEach((r) => r.addEventListener("change", updateBudgetEstimate));
  updateBudgetEstimate();
  window.openModalFn = openModal;
  const closeModal = () => {
    if (lastTrigger && typeof lastTrigger.focus === "function") {
      lastTrigger.focus();
    } else if (document.activeElement) {
      document.activeElement.blur();
    }
    modal.classList.remove("open");
    modal.setAttribute("aria-hidden", "true");
    document.body.style.overflow = "";
  };

  document.querySelectorAll(".dest-open").forEach((b) => b.addEventListener("click", openModal));
  modal.querySelectorAll("[data-close]").forEach((el) => el.addEventListener("click", closeModal));

  if (prevBtn) prevBtn.addEventListener("click", () => showStep(Math.max(0, step - 1)));
  if (nextBtn) nextBtn.addEventListener("click", () => {
    if (!validateStep(step)) {
      if (errorBox) errorBox.textContent = "Veuillez faire un choix avant de continuer.";
      return;
    }
    if (step === panels.length - 1) {
      panels.forEach((p) => { p.hidden = true; });
      tabs.forEach((t) => t.classList.remove("active"));
      const cv = modal.querySelector("#confirmView");
      if (cv) cv.hidden = false;
      const sb = modal.querySelector(".steps-bar");
      if (sb) sb.hidden = true;
      const ma = modal.querySelector(".modal-actions");
      if (ma) ma.hidden = true;
      const sp = modal.querySelector("#stepProgress");
      if (sp) sp.textContent = "Terminé";
      buildConfirm();
      saveState();
      return;
    }
    maxUnlocked = Math.max(maxUnlocked, step + 1);
    showStep(step + 1);
    saveState();
  });
  tabs.forEach((t) => t.addEventListener("click", () => {
    const n = Number(t.dataset.step);
    if (n <= maxUnlocked) showStep(n);
  }));
  modal.querySelectorAll("input").forEach((inp) => inp.addEventListener("change", saveState));

  const downloadBtn = modal.querySelector("#downloadBtn");
  if (downloadBtn) downloadBtn.addEventListener("click", () => {
    const hotel = modal.querySelector('input[name="hotel"]:checked');
    const restos = [...modal.querySelectorAll('.step-panel[data-step="1"] input[type="checkbox"]:checked')];
    const acts = [...modal.querySelectorAll('.step-panel[data-step="2"] input[type="checkbox"]:checked')];
    const di = modal.querySelector("#dateIn")?.value || "";
    const do_ = modal.querySelector("#dateOut")?.value || "";
    const text = "Itinerip - Plan de voyage\n" +
      "Destination : " + (modal.querySelector("h2")?.textContent || "") + "\n" +
      "Dates : " + di + " au " + do_ + "\n" +
      "Hôtel : " + (hotel ? hotel.parentElement.textContent.trim() : "—") + "\n" +
      "Restaurants : " + (restos.length ? restos.map((c) => c.parentElement.textContent.trim()).join(", ") : "—") + "\n" +
      "Activités : " + (acts.length ? acts.map((c) => c.parentElement.textContent.trim()).join(", ") : "—") + "\n";
    const blob = new Blob([text], { type: "text/plain" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url; a.download = "plan-itinerip.txt";
    document.body.appendChild(a); a.click(); a.remove();
    URL.revokeObjectURL(url);
  });
  const copyBtn = modal.querySelector("#copyBtn");
  if (copyBtn) copyBtn.addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      copyBtn.textContent = "Copié !";
      setTimeout(() => { copyBtn.textContent = "Copier le lien"; }, 1500);
    } catch (e) {
      alert("Lien : " + window.location.href);
    }
  });
  const shareBtn = modal.querySelector("#shareBtn");
  if (shareBtn) shareBtn.addEventListener("click", async () => {
    if (navigator.share) {
      try { await navigator.share({ title: document.title, url: window.location.href }); } catch (e) {}
    } else {
      alert("Partage non supporté sur ce navigateur.");
    }
  });
  const printBtn = modal.querySelector("#printBtn");
  if (printBtn) printBtn.addEventListener("click", () => window.print());

  document.addEventListener("keydown", (e) => { if (e.key === "Escape") closeModal(); });
  document.addEventListener("keydown", (e) => {
    if (!modal.classList.contains("open")) return;
    const tag = (document.activeElement && document.activeElement.tagName) || "";
    if (tag === "INPUT" || tag === "TEXTAREA") return;
    if (e.key === "ArrowRight" && nextBtn && !nextBtn.hidden) nextBtn.click();
    if (e.key === "ArrowLeft" && prevBtn && !prevBtn.hidden) prevBtn.click();
  });
}

/* ===== Destination browser (map) ===== */
const DEST_DATA = {
  "Europe": {
    "France": ["Paris", "Lyon", "Nice"],
    "Italie": ["Rome", "Venise", "Florence"],
    "Espagne": ["Barcelone", "Madrid", "Séville"]
  },
  "Asie": {
    "Japon": ["Tokyo", "Kyoto", "Osaka"],
    "Thaïlande": ["Bangkok", "Chiang Mai", "Phuket"],
    "Vietnam": ["Hanoï", "Ho Chi Minh", "Hoi An"]
  },
  "Amérique du Nord": {
    "Mexique": ["Mexico", "Cancún", "Oaxaca"],
    "Canada": ["Montréal", "Toronto", "Vancouver"]
  },
  "Amérique du Sud": {
    "Brésil": ["Rio de Janeiro", "São Paulo", "Salvador"]
  },
  "Afrique": {
    "Maroc": ["Marrakech", "Fès", "Casablanca"],
    "Égypte": ["Le Caire", "Louxor", "Assouan"],
    "Afrique du Sud": ["Le Cap", "Johannesburg", "Durban"]
  },
  "Océanie": {
    "Australie": ["Sydney", "Melbourne", "Brisbane"],
    "Nouvelle-Zélande": ["Auckland", "Wellington", "Queenstown"]
  }
};

const ALL_DESTS = [];
Object.keys(DEST_DATA).forEach((continent) => {
  Object.keys(DEST_DATA[continent]).forEach((country) => {
    DEST_DATA[continent][country].forEach((city) => {
      ALL_DESTS.push({ city, country, continent });
    });
  });
});

const destCountEl = document.getElementById("destCount");
if (destCountEl) destCountEl.textContent = ALL_DESTS.length + "+";

const db = document.getElementById("destBrowser");
if (db) {
  const listEl = db.querySelector("#dbList");
  const searchEl = db.querySelector("#dbSearch");
  const filtersEl = db.querySelector("#dbFilters");
  const sortEl = db.querySelector("#dbSort");
  if (searchEl) searchEl.setAttribute("aria-label", "Rechercher une destination, un pays");

  const continents = ["Tous"].concat(Object.keys(DEST_DATA));
  let activeFilter = "Tous";
  const budgetOptions = ["Tous", "Petit", "Moyen", "Élevé"];
  let activeBudget = "Tous";
  const budgetTier = (price) => price < 470 ? "Petit" : price < 620 ? "Moyen" : "Élevé";
  const durationOptions = ["Tous", "Court", "Moyen", "Long"];
  let activeDuration = "Tous";
  const durationTier = (price) => price < 500 ? "Court" : price < 650 ? "Moyen" : "Long";
  const typeOptions = ["Tous", "Culture", "Plage", "Aventure"];
  let activeType = "Tous";
  try {
    const p = new URLSearchParams(location.search);
    if (p.get("continent")) activeFilter = p.get("continent");
    if (p.get("budget")) activeBudget = p.get("budget");
    if (p.get("duree")) activeDuration = p.get("duree");
    if (p.get("type")) activeType = p.get("type");
    if (p.get("q") && searchEl) searchEl.value = p.get("q");
  } catch (e) {}
  const typeFor = (continent) => (continent === "Europe" ? "Culture" : continent === "Amérique du Nord" || continent === "Amérique du Sud" || continent === "Océanie" ? "Plage" : "Aventure");
  const cityImages = {};
  let favorites = new Set();
  try { favorites = new Set(JSON.parse(localStorage.getItem("itinerip_favorites") || "[]")); } catch (e) {}
  const CITY_IMAGE_FALLBACK = {
    "Phuket": "https://thumb.wikimedia.org/wikipedia/commons/thumb/6/60/Phuket_Aerial.jpg/330px-Phuket_Aerial.jpg",
    "Oaxaca": "https://thumb.wikimedia.org/wikipedia/commons/thumb/b/bd/Oaxaqa_%2841%29.jpg/330px-Oaxaqa_%2841%29.jpg",
    "Queenstown": "https://thumb.wikimedia.org/wikipedia/commons/thumb/c/c9/Queenstown_1_%288168013172%29.jpg/330px-Queenstown_1_%288168013172%29.jpg"
  };
  const renderFilters = () => {
    if (!filtersEl) return;
    filtersEl.innerHTML = "";
    const select = document.createElement("select");
    select.className = "db-select";
    select.setAttribute("aria-label", "Filtres");
    const placeholder = document.createElement("option");
    placeholder.value = "";
    placeholder.textContent = "Filtres";
    placeholder.disabled = true;
    placeholder.selected = true;
    select.appendChild(placeholder);

    const addGroup = (label, options, active) => {
      const group = document.createElement("optgroup");
      group.label = label;
      const key = label.toLowerCase();
      options.forEach((b) => {
        const opt = document.createElement("option");
        opt.value = key + ":" + b;
        opt.textContent = "  " + (b === "Tous" ? "Tous" : b) + (b === active && b !== "Tous" ? " ✓" : "");
        group.appendChild(opt);
      });
      // handle selection via value prefix
      group.dataset.key = label;
      select.appendChild(group);
    };

    addGroup("Continent", continents, activeFilter);
    addGroup("Budget", budgetOptions, activeBudget);
    addGroup("Durée", durationOptions, activeDuration);
    addGroup("Type", typeOptions, activeType);

    select.addEventListener("change", () => {
      const val = select.value;
      if (!val) return;
      const [group, value] = val.split(":");
      if (group === "continent") activeFilter = value;
      else if (group === "budget") activeBudget = value;
      else if (group === "durée") activeDuration = value;
      else if (group === "type") activeType = value;
      renderList();
      renderFilters();
      const newSelect = filtersEl.querySelector("select");
      if (newSelect) {
        newSelect.value = val;
        newSelect.focus();
      }
    });
    filtersEl.appendChild(select);
    const resetBtn = document.createElement("button");
    resetBtn.type = "button";
    resetBtn.className = "db-reset";
    resetBtn.textContent = "Réinitialiser";
    resetBtn.setAttribute("aria-label", "Réinitialiser les filtres");
    resetBtn.addEventListener("click", () => {
      activeFilter = "Tous";
      activeBudget = "Tous";
      activeDuration = "Tous";
      activeType = "Tous";
      if (searchEl) searchEl.value = "";
      renderList();
      renderFilters();
    });
    filtersEl.appendChild(resetBtn);
  };

  const placeholderSrc = (city) =>
    "data:image/svg+xml;utf8," +
    encodeURIComponent(
      '<svg xmlns="http://www.w3.org/2000/svg" width="400" height="160"><rect width="100%" height="100%" fill="#E5D3B3"/><text x="50%" y="50%" dominant-baseline="middle" text-anchor="middle" font-family="Epilogue, sans-serif" font-size="56" font-weight="600" fill="#2C2A29">' +
        city.charAt(0).toUpperCase() +
        '</text></svg>'
    );

  const syncURL = () => {
    try {
      const params = new URLSearchParams();
      if (activeFilter !== "Tous") params.set("continent", activeFilter);
      if (activeBudget !== "Tous") params.set("budget", activeBudget);
      if (activeDuration !== "Tous") params.set("duree", activeDuration);
      if (activeType !== "Tous") params.set("type", activeType);
      const q = (searchEl?.value || "").trim();
      if (q) params.set("q", q);
      const qs = params.toString();
      history.replaceState(null, "", qs ? "?" + qs : location.pathname);
    } catch (e) {}
  };

  const renderList = () => {
    const q = (searchEl.value || "").trim().toLowerCase();
    listEl.scrollTop = 0;
    listEl.innerHTML = "";
    const filtered = ALL_DESTS.filter((d) => {
      if (activeFilter !== "Tous" && d.continent !== activeFilter) return false;
      const price = 390 + ([...d.city].reduce((a, c) => a + c.charCodeAt(0), 0) % 360);
      if (activeBudget !== "Tous" && budgetTier(price) !== activeBudget) return false;
      if (activeDuration !== "Tous" && durationTier(price) !== activeDuration) return false;
      if (activeType !== "Tous" && typeFor(d.continent) !== activeType) return false;
      if (!q) return true;
      return (d.city + " " + d.country + " " + d.continent).toLowerCase().includes(q);
    });
    const popularSet = new Set(["Paris", "Tokyo", "Rio de Janeiro", "Marrakech"]);
    const nouveauSet = new Set(["Hoi An", "Queenstown", "Oaxaca", "Assouan"]);
    const priceOf = (city) => 390 + ([...city].reduce((a, c) => a + c.charCodeAt(0), 0) % 360);
    const mode = sortEl ? sortEl.value : "default";
    if (mode === "price-asc") filtered.sort((a, b) => priceOf(a.city) - priceOf(b.city));
    else if (mode === "price-desc") filtered.sort((a, b) => priceOf(b.city) - priceOf(a.city));
    else if (mode === "popular") filtered.sort((a, b) => {
      const ra = popularSet.has(a.city) ? 0 : nouveauSet.has(a.city) ? 1 : 2;
      const rb = popularSet.has(b.city) ? 0 : nouveauSet.has(b.city) ? 1 : 2;
      return ra - rb;
    });
    if (filtered.length === 0) {
      const empty = document.createElement("p");
      empty.className = "db-empty";
      empty.textContent = "Aucune destination trouvée.";
      listEl.appendChild(empty);
      return;
    }
    filtered.forEach((d) => {
      const card = document.createElement("article");
      card.className = "dest-card";
      const price = 390 + ([...d.city].reduce((a, c) => a + c.charCodeAt(0), 0) % 360);
      const popular = new Set(["Paris", "Tokyo", "Rio de Janeiro", "Marrakech"]);
      const nouveau = new Set(["Hoi An", "Queenstown", "Oaxaca", "Assouan"]);
      let badge = "";
      if (popular.has(d.city)) badge = "Populaire";
      else if (nouveau.has(d.city)) badge = "Nouveau";
      const isFav = favorites.has(d.city);
      card.innerHTML =
        (badge ? '<span class="dest-badge">' + badge + '</span>' : '') +
        '<img class="dest-img" alt="' + d.city + '" loading="lazy" decoding="async" src="' + (cityImages[d.city] || placeholderSrc(d.city)) + '">' +
        '<div class="dest-body">' +
        '<h3>' + d.city + '</h3>' +
        '<p>' + d.country + ' · ' + d.continent + '</p>' +
        '<span class="price">dès ' + price + ' €</span>' +
        '<p class="price-detail">pour 3 nuits · vol non inclus</p>' +
        '<button type="button" class="fav-btn" data-city="' + d.city + '" aria-label="' + (isFav ? 'Retirer ' + d.city + ' des favoris' : 'Ajouter ' + d.city + ' aux favoris') + '" aria-pressed="' + (isFav ? 'true' : 'false') + '"><svg class="icon" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><use href="#i-heart"/></svg></button>' +
        '<button type="button" class="btn btn-primary dest-open" data-dest="' + d.city + '" aria-label="Préparer ce voyage à ' + d.city + '">Préparer ce voyage</button>' +
        '</div>';
      listEl.appendChild(card);
    });
    listEl.querySelectorAll(".dest-open").forEach((b) => {
      b.addEventListener("click", () => {
        if (modal) {
          const title = modal.querySelector("h2");
          if (title) title.textContent = "Préparer votre voyage à " + b.dataset.dest;
        }
        if (typeof window.openModalFn === "function") {
          window.openModalFn({ currentTarget: b });
        }
      });
    });
    listEl.querySelectorAll(".fav-btn").forEach((b) => {
      b.addEventListener("click", () => {
        const city = b.dataset.city;
        const pressed = !favorites.has(city);
        if (pressed) favorites.add(city);
        else favorites.delete(city);
        try { localStorage.setItem("itinerip_favorites", JSON.stringify([...favorites])); } catch (e) {}
        b.setAttribute("aria-pressed", pressed ? "true" : "false");
        b.setAttribute("aria-label", (pressed ? "Retirer " : "Ajouter ") + city + (pressed ? " des favoris" : " aux favoris"));
      });
    });
    listEl.querySelectorAll(".dest-card").forEach((card) => imgObserver.observe(card));
    syncURL();
  };

  const loadImage = (img, city) => {
    if (city in cityImages) {
      if (cityImages[city] && img.src !== cityImages[city]) img.src = cityImages[city];
      return;
    }
    if (CITY_IMAGE_FALLBACK[city]) {
      cityImages[city] = CITY_IMAGE_FALLBACK[city];
      if (img.src !== cityImages[city]) img.src = cityImages[city];
      return;
    }
    cityImages[city] = null;
    fetch("https://fr.wikipedia.org/api/rest_v1/page/summary/" + encodeURIComponent(city))
      .then((r) => r.json())
      .then((j) => {
        const src = j?.thumbnail?.source || null;
        cityImages[city] = src;
        if (src) img.src = src;
      })
      .catch(() => {
        cityImages[city] = null;
      });
  };

  const imgObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      const img = entry.target.querySelector(".dest-img");
      const city = img?.alt;
      if (img && city) loadImage(img, city);
      imgObserver.unobserve(entry.target);
    });
  }, { root: listEl, threshold: 0.1 });

  searchEl.addEventListener("input", renderList);
  if (sortEl) sortEl.addEventListener("change", renderList);
  renderFilters();
  renderList();
}

/* ===== i18n ===== */
const langToggle = document.querySelector(".lang-toggle");
const translations = {
  fr: {
    heroTitle: "Voyagez sans planifier.<br/>Nous préparons l'itinéraire.",
    heroSub: "Itinerip crée des plans de voyage jour par jour : logements, visites, transports et bonnes adresses. Vous n'avez qu'à partir.",
    heroCta1: "Réserver un voyage",
    heroCta2: "Comment ça marche",
    destTitle: "Destinations populaires",
    destSub: "Des itinéraires testés et approuvés par nos voyageurs.",
    howTitle: "Comment ça marche",
    howSub: "En trois étapes simples.",
    contactTitle: "Prêt à partir ?",
    contactSub: "Recevez votre premier plan de voyage dès aujourd'hui.",
    aboutTitle: "À propos",
    aboutSub: "Itinerip crée des plans de voyage jour par jour. Billets, hôtels et transports restent à la charge du voyageur.",
    legalTitle: "Mentions légales",
    legalSub: "Éditeur : Itinerip. Contact : contact@itinerip.fr. Hébergement : statique.",
    footerText: "© 2026 Itinerip. Tous droits réservés.",
    navDest: "Destinations",
    navHow: "Comment ça marche",
    navContact: "Contact"
  },
  en: {
    heroTitle: "Travel without planning.<br/>We prepare the itinerary.",
    heroSub: "Itinerip creates day-by-day travel plans: lodging, visits, transport and good addresses. You just go.",
    heroCta1: "Book a trip",
    heroCta2: "How it works",
    destTitle: "Popular destinations",
    destSub: "Itineraries tested and approved by our travelers.",
    howTitle: "How it works",
    howSub: "In three simple steps.",
    contactTitle: "Ready to go?",
    contactSub: "Get your first travel plan today.",
    aboutTitle: "About",
    aboutSub: "Itinerip creates day-by-day travel plans. Tickets, hotels and transport remain the traveler's responsibility.",
    legalTitle: "Legal notice",
    legalSub: "Publisher: Itinerip. Contact: contact@itinerip.fr. Hosting: static.",
    footerText: "© 2026 Itinerip. All rights reserved.",
    navDest: "Destinations",
    navHow: "How it works",
    navContact: "Contact"
  }
};
const applyLang = (lang) => {
  const dict = translations[lang] || translations.fr;
  document.querySelectorAll("[data-i18n]").forEach((el) => {
    const text = dict[el.dataset.i18n];
    if (text !== undefined) el.innerHTML = text;
  });
  document.documentElement.lang = lang;
  if (langToggle) langToggle.textContent = lang.toUpperCase();
  try { localStorage.setItem("itinerip_lang", lang); } catch (e) {}
};
applyLang(localStorage.getItem("itinerip_lang") || "fr");
if (langToggle) {
  langToggle.addEventListener("click", () => {
    const next = document.documentElement.lang === "en" ? "fr" : "en";
    applyLang(next);
  });
}

if ("serviceWorker" in navigator) {
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("/sw.js").catch(() => {});
  });
}
