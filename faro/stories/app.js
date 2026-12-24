/* ==========================================================================
   CONFIGURACIÓN RÁPIDA DE FARO STORIES
   Edita estos valores antes de subir a GitHub Pages.
   ========================================================================== */
const FARO_CONFIG = {
  // Enlace oficial de Faro en Microsoft Store.
  storeUrl: "https://apps.microsoft.com/detail/9P4DD78ZZ1D3",

  // Enlace para comprar Faro Pro.
  proGumroadUrl: "https://faro-relay.ferisland-41d5a1a3.workers.dev/comprar",

  // Endpoint público de reseñas aprobadas.
  reviewsApiUrl: "https://faro-relay.ferisland-41d5a1a3.workers.dev/v2/reviews?lang=es&limit=6",

  // Mensaje que se precarga al compartir por WhatsApp
  shareMessage:
    "Mira Faro: más de 15 herramientas en una isla para Windows 10 y 11 (captura y OCR, traducción, grabación, conversor de archivos, firma de PDF, karaoke y compañeros). Pruébala gratis 7 días:",

  // Opcional: coloca aquí tus capturas o GIFs reales en assets/demos/
  // Si dejas "" (vacío), se mostrará la simulación interactiva integrada.
  demos: {
    ocr: "",        // Ej: "assets/demos/ocr.gif"
    traduccion: "", // Ej: "assets/demos/traduccion.gif"
    grabar: ""      // Ej: "assets/demos/grabar.gif"
  }
};

/* ==========================================================================
   DATOS DE COMPAÑEROS ANIMADOS (Edición Microsoft Store)
   ========================================================================== */
const COMPANIONS = {
  farito: {
    name: "Farito",
    role: "Guardián original",
    img: "assets/mascotas/farito.png",
    accent: "#ffd580",
    status: "Farito · En reposo activo",
    bubble: "Iluminando tu jornada sin estorbar.",
    greetBubble: "¡Listo! Marca el rumbo de tu próximo bloque.",
    desc: "Proyecta un haz cálido desde la isla y celebra cada descanso o tarea completada."
  },
  shiro: {
    name: "Shiro",
    role: "Gato shinobi",
    img: "assets/mascotas/shiro.png",
    accent: "#ff6b6b",
    status: "Shiro · Sigilo en la isla",
    bubble: "Baja en cuerda ninja cuando terminas un Pomodoro.",
    greetBubble: "¡Shhh! Aparecí justo a tiempo para saludarte.",
    desc: "Gato ninja blanco de ojos esmeralda que desciende en cuerda o planea con sombrilla."
  },
  capi: {
    name: "Capi",
    role: "Shiba aviador",
    img: "assets/mascotas/capi.png",
    accent: "#60a5fa",
    status: "Capi · Listo para despegar",
    bubble: "Gafas puestas y avioncito de papel preparado.",
    greetBubble: "¡Guau! Despegando a toda productividad.",
    desc: "Cachorro Shiba con gafas doradas que vuela en avioncito de papel o baja en bufanda."
  },
  "bit-0": {
    name: "Bit-0",
    role: "Robot CRT retro",
    img: "assets/mascotas/bit-0.png",
    accent: "#38bdf8",
    status: "Bit-0 · Señal LED estable",
    bubble: "Ojos turquesa siguiendo tu foco de trabajo.",
    greetBubble: "BEEP-BOOP: ¡Sistema optimizado y saludando!",
    desc: "Robot retro con pantalla CRT, cable en espiral y propulsores jetpack para tus metas."
  },
  coral: {
    name: "Coral",
    role: "Ajolote marino",
    img: "assets/mascotas/coral.png",
    accent: "#f472b6",
    status: "Coral · Flotando en calma",
    bubble: "Recuerda tomar agua entre cada bloque de trabajo.",
    greetBubble: "¡Glu-glu! Un respiro fresco te mantiene enfocado.",
    desc: "Ajolote marino con branquias fucsia que flota en burbujas y te recuerda hidratarte."
  }
};

/* ==========================================================================
   MOTOR DE NAVEGACIÓN ESTILO WEB STORIES
   ========================================================================== */
document.addEventListener("DOMContentLoaded", () => {
  const slidesTrack = document.getElementById("slides-track");
  const slides = Array.from(document.querySelectorAll(".slide"));
  const progressSegs = Array.from(document.querySelectorAll(".progress-seg"));
  const slideCounter = document.getElementById("slide-counter");
  const deskPrev = document.getElementById("desk-prev");
  const deskNext = document.getElementById("desk-next");
  const storyViewport = document.getElementById("story-viewport");
  const toastEl = document.getElementById("story-toast");

  const TOTAL_SLIDES = slides.length;
  let currentSlide = 0;
  let toastTimer = null;
  let suppressNextClick = false;
  slides.forEach((slide, i) => (slide.inert = i !== currentSlide));

  function showToast(message) {
    if (!toastEl) return;
    toastEl.textContent = message;
    toastEl.classList.add("is-visible");
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => {
      toastEl.classList.remove("is-visible");
    }, 2800);
  }

  function goToSlide(index) {
    const nextIndex = Math.max(0, Math.min(TOTAL_SLIDES - 1, index));
    if (nextIndex === currentSlide && slides[nextIndex].classList.contains("is-active")) {
      return;
    }

    currentSlide = nextIndex;
    slidesTrack.style.transform = `translate3d(-${currentSlide * 100}%, 0, 0)`;
    if (storyViewport) storyViewport.scrollLeft = 0;

    slides.forEach((slide, i) => {
      const isActive = i === currentSlide;
      slide.classList.toggle("is-active", isActive);
      slide.setAttribute("aria-hidden", String(!isActive));
      // Sin esto, el tabulador llega a botones de diapositivas que no se ven.
      slide.inert = !isActive;
    });

    progressSegs.forEach((seg, i) => {
      seg.classList.toggle("is-done", i < currentSlide);
      seg.classList.toggle("is-active", i === currentSlide);
      if (i === currentSlide) {
        seg.setAttribute("aria-current", "step");
      } else {
        seg.removeAttribute("aria-current");
      }
    });

    if (slideCounter) {
      slideCounter.textContent = `${currentSlide + 1} / ${TOTAL_SLIDES}`;
    }

    if (deskPrev) deskPrev.disabled = currentSlide === 0;
    if (deskNext) deskNext.disabled = currentSlide === TOTAL_SLIDES - 1;

    document.dispatchEvent(new CustomEvent("faro:slide", { detail: currentSlide }));
  }

  // Botones de progreso superior y accesos directos [data-go] / [data-next]
  document.querySelectorAll("[data-go]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const target = Number(btn.getAttribute("data-go"));
      if (!Number.isNaN(target)) goToSlide(target);
    });
  });

  document.querySelectorAll("[data-next]").forEach((btn) => {
    btn.addEventListener("click", () => goToSlide(currentSlide + 1));
  });

  if (deskPrev) deskPrev.addEventListener("click", () => goToSlide(currentSlide - 1));
  if (deskNext) deskNext.addEventListener("click", () => goToSlide(currentSlide + 1));

  // Gestos táctiles (swipe izquierda/derecha)
  let touchStartX = 0;
  let touchStartY = 0;
  let isTrackingTouch = false;

  storyViewport.addEventListener(
    "touchstart",
    (e) => {
      if (e.touches.length !== 1) return;
      touchStartX = e.touches[0].clientX;
      touchStartY = e.touches[0].clientY;
      isTrackingTouch = true;
    },
    { passive: true }
  );

  storyViewport.addEventListener(
    "touchend",
    (e) => {
      if (!isTrackingTouch || e.changedTouches.length === 0) return;
      isTrackingTouch = false;
      const dx = e.changedTouches[0].clientX - touchStartX;
      const dy = e.changedTouches[0].clientY - touchStartY;

      if (Math.abs(dx) > 42 && Math.abs(dx) > Math.abs(dy) * 1.2) {
        suppressNextClick = true;
        window.setTimeout(() => {
          suppressNextClick = false;
        }, 320);
        if (dx < 0) {
          goToSlide(currentSlide + 1);
        } else {
          goToSlide(currentSlide - 1);
        }
      }
    },
    { passive: true }
  );

  // Clics en los bordes izquierdo/derecho sin interferir con controles interactivos
  storyViewport.addEventListener("click", (e) => {
    if (suppressNextClick) return;
    if (e.target.closest("[data-interactive], button, a, input, [role='tab'], [role='radio']")) {
      return;
    }

    const rect = storyViewport.getBoundingClientRect();
    const xRatio = (e.clientX - rect.left) / rect.width;

    if (xRatio <= 0.24) {
      goToSlide(currentSlide - 1);
    } else if (xRatio >= 0.76) {
      goToSlide(currentSlide + 1);
    }
  });

  // Navegación por teclado
  document.addEventListener("keydown", (e) => {
    const tag = document.activeElement?.tagName;
    if (e.key === "ArrowRight") {
      e.preventDefault();
      goToSlide(currentSlide + 1);
    } else if (e.key === "ArrowLeft") {
      e.preventDefault();
      goToSlide(currentSlide - 1);
    } else if (e.key === "Home") {
      e.preventDefault();
      goToSlide(0);
    } else if (e.key === "End") {
      e.preventDefault();
      goToSlide(TOTAL_SLIDES - 1);
    } else if (e.key === " " && tag !== "BUTTON" && tag !== "A") {
      e.preventDefault();
      goToSlide(currentSlide + 1);
    } else if (/^[1-9]$/.test(e.key)) {
      goToSlide(Number(e.key) - 1);
    }
  });

  /* ========================================================================
     SLIDES 2 Y 3: LA ISLA EN TU PANTALLA (fija con la hora)  Y  MODO KARAOKE
     ======================================================================== */
  const KARAOKE_SLIDE = 3;
  const heroIsland = document.getElementById("hero-island");
  const islandToggle = document.getElementById("island-toggle");
  const islandDrawer = document.getElementById("island-drawer");
  const heroPlayBtn = document.getElementById("hero-play-btn");
  const heroEq = document.getElementById("hero-eq");
  const karaokeLines = document.getElementById("karaoke-lines");
  const LYRICS = [
    "Y despeja el cielo al caminar",
    "Brilla el faro sobre el mar en calma",
    "Gira el haz entre la bruma azul",
    "Cada nota marca el rumbo a casa",
    "Mientras duerme toda la ciudad",
    "Suben olas suaves a la orilla",
  ];
  let lyricIndex = 2;
  let karaokeTimers = [];
  let lyricInterval = null;

  // Reloj real del visitante en la isla y en la barra de tareas
  function pad(n) {
    return String(n).padStart(2, "0");
  }

  function tickClocks() {
    const now = new Date();
    const h = now.getHours();
    const m = pad(now.getMinutes());
    const h12 = h % 12 || 12;
    const ampm = h < 12 ? "a.m." : "p.m.";
    document.querySelectorAll('[data-clock="island-rest"]').forEach((el) => (el.textContent = `${h12}:${m} ${ampm}`));
    document.querySelectorAll('[data-clock="island"], [data-clock="taskbar"]').forEach((el) => (el.textContent = `${h}:${m}`));
    document.querySelectorAll('[data-date="taskbar"]').forEach(
      (el) => (el.textContent = `${pad(now.getDate())}/${pad(now.getMonth() + 1)}/${now.getFullYear()}`)
    );
  }
  tickClocks();
  window.setInterval(tickClocks, 15000);

  function setIslandExpanded(expanded) {
    if (!heroIsland || !islandToggle || !islandDrawer) return;
    heroIsland.classList.toggle("is-expanded", expanded);
    islandToggle.setAttribute("aria-expanded", String(expanded));
    islandDrawer.setAttribute("aria-hidden", String(!expanded));
    const sub = islandToggle.querySelector(".island-sub");
    if (sub) {
      sub.textContent = expanded ? "Toca para contraer" : "Toca para expandir la isla";
    }
  }

  // La letra avanza línea por línea mientras suena la canción
  function renderLyrics() {
    if (!karaokeLines) return;
    const at = (i) => LYRICS[(i + LYRICS.length) % LYRICS.length];
    const [dim, live, next] = karaokeLines.querySelectorAll("span");
    karaokeLines.classList.remove("is-advancing");
    void karaokeLines.offsetWidth;
    karaokeLines.classList.add("is-advancing");
    if (dim) dim.textContent = at(lyricIndex - 1);
    if (live) live.textContent = at(lyricIndex);
    if (next) next.textContent = at(lyricIndex + 1);
  }

  function isPlaying() {
    return !heroPlayBtn || heroPlayBtn.getAttribute("aria-pressed") === "true";
  }

  function stopKaraoke() {
    karaokeTimers.forEach((t) => window.clearTimeout(t));
    karaokeTimers = [];
    if (lyricInterval) window.clearInterval(lyricInterval);
    lyricInterval = null;
  }

  function startKaraoke() {
    stopKaraoke();
    setIslandExpanded(false);
    karaokeTimers.push(window.setTimeout(() => setIslandExpanded(true), 450));
    lyricInterval = window.setInterval(() => {
      if (!isPlaying() || !heroIsland.classList.contains("is-expanded")) return;
      lyricIndex = (lyricIndex + 1) % LYRICS.length;
      renderLyrics();
    }, 2600);
  }

  document.addEventListener("faro:slide", (e) => {
    if (e.detail === KARAOKE_SLIDE) {
      startKaraoke();
    } else {
      stopKaraoke();
    }
  });

  if (islandToggle) {
    islandToggle.addEventListener("click", () => {
      karaokeTimers.forEach((t) => window.clearTimeout(t));
      const expanded = heroIsland.classList.contains("is-expanded");
      setIslandExpanded(!expanded);
    });
  }

  if (heroPlayBtn && heroEq) {
    heroPlayBtn.addEventListener("click", () => {
      const isPlaying = heroPlayBtn.getAttribute("aria-pressed") === "true";
      const nextPlaying = !isPlaying;
      heroPlayBtn.setAttribute("aria-pressed", String(nextPlaying));
      heroEq.classList.toggle("is-paused", !nextPlaying);
    });
  }

  /* ========================================================================
     SLIDE 4: FUNCIONES CLAVE INTERACTIVAS + SOPORTE PARA GIFs REALES
     ======================================================================== */
  const featureTabs = Array.from(document.querySelectorAll(".feature-tab"));
  const featurePanels = Array.from(document.querySelectorAll(".feature-panel"));

  // Si el usuario configuró GIFs/capturas reales en FARO_CONFIG.demos, los inyecta en el panel
  Object.entries(FARO_CONFIG.demos).forEach(([key, mediaPath]) => {
    if (!mediaPath || typeof mediaPath !== "string") return;
    const panel = document.querySelector(`.feature-panel[data-demo-slot="${key}"]`);
    const demoWindow = panel?.querySelector(".demo-window");
    if (!panel || !demoWindow) return;

    const img = document.createElement("img");
    img.src = mediaPath;
    img.alt = `Demostración real de ${key} en Faro`;
    img.className = "demo-custom-media";
    demoWindow.replaceWith(img);
  });

  featureTabs.forEach((tab) => {
    tab.addEventListener("click", () => {
      const targetFeature = tab.getAttribute("data-feature");
      featureTabs.forEach((t) => {
        const active = t === tab;
        t.classList.toggle("is-active", active);
        t.setAttribute("aria-selected", String(active));
      });
      featurePanels.forEach((panel) => {
        const match = panel.id === `panel-${targetFeature}`;
        panel.classList.toggle("is-active", match);
        panel.hidden = !match;
      });
    });
  });

  // Mini acción OCR: copiar texto extraído
  const btnOcrCopy = document.getElementById("btn-demo-ocr-copy");
  const ocrExtracted = document.getElementById("ocr-extracted");
  if (btnOcrCopy && ocrExtracted) {
    btnOcrCopy.addEventListener("click", async () => {
      await copyTextSafe(ocrExtracted.textContent || "Factura #0421 · Total: $148.00");
      btnOcrCopy.textContent = "Copiado";
      btnOcrCopy.classList.add("is-done");
      window.setTimeout(() => {
        btnOcrCopy.textContent = "Copiar";
        btnOcrCopy.classList.remove("is-done");
      }, 1800);
    });
  }

  // Mini acción Traducción: alternar ES <-> EN
  const btnDemoSwap = document.getElementById("btn-demo-swap");
  const trLangLabel = document.getElementById("tr-lang-label");
  const trSource = document.getElementById("tr-source-text");
  const trTarget = document.getElementById("tr-target-text");
  let isEsToEn = true;

  if (btnDemoSwap && trLangLabel && trSource && trTarget) {
    btnDemoSwap.addEventListener("click", () => {
      isEsToEn = !isEsToEn;
      if (isEsToEn) {
        trLangLabel.textContent = "Español → Inglés";
        trSource.textContent = "Recorta cualquier texto en pantalla y tradúcelo directo en tu equipo.";
        trTarget.textContent = "Crop any text on screen and translate it directly on your PC.";
      } else {
        trLangLabel.textContent = "Inglés → Español";
        trSource.textContent = "Crop any text on screen and translate it directly on your PC.";
        trTarget.textContent = "Recorta cualquier texto en pantalla y tradúcelo directo en tu equipo.";
      }
    });
  }

  // Mini acción Grabación: alternar herramientas HUD (Láser / Foco / Dibujar)
  const recPreview = document.getElementById("rec-preview");
  const hudTools = Array.from(document.querySelectorAll(".hud-tool"));
  const recTimer = document.getElementById("rec-timer");
  let recSeconds = 14;

  hudTools.forEach((btn) => {
    btn.addEventListener("click", () => {
      const mode = btn.getAttribute("data-hud");
      hudTools.forEach((b) => b.classList.toggle("is-active", b === btn));
      if (recPreview && mode) {
        recPreview.classList.remove("is-laser", "is-foco", "is-dibujar");
        recPreview.classList.add(`is-${mode}`);
      }
    });
  });

  if (recTimer) {
    window.setInterval(() => {
      if (currentSlide === 3 && !document.getElementById("panel-grabar")?.hidden) {
        recSeconds = (recSeconds + 1) % 60;
        recTimer.textContent = `00:${String(recSeconds).padStart(2, "0")}`;
      }
    }, 1000);
  }

  /* ========================================================================
     SLIDE 5: COMPAÑEROS ANIMADOS INTERACTIVOS
     ======================================================================== */
  const companionStage = document.getElementById("companion-stage");
  const companionImg = document.getElementById("companion-img");
  const companionBubble = document.getElementById("companion-bubble");
  const companionPillStatus = document.getElementById("companion-pill-status");
  const companionName = document.getElementById("companion-name");
  const companionRole = document.getElementById("companion-role");
  const companionDesc = document.getElementById("companion-desc");
  const companionChips = Array.from(document.querySelectorAll(".companion-chip"));
  const companionSpriteBtn = document.getElementById("companion-sprite-btn");
  const btnGreet = document.getElementById("btn-greet");
  let activePetKey = "farito";

  function triggerGreeting() {
    const pet = COMPANIONS[activePetKey];
    if (!pet || !companionSpriteBtn) return;

    companionSpriteBtn.classList.remove("is-greeting");
    void companionSpriteBtn.offsetWidth;
    companionSpriteBtn.classList.add("is-greeting");

    if (companionBubble) {
      companionBubble.textContent = pet.greetBubble;
    }
  }

  function selectCompanion(key) {
    const pet = COMPANIONS[key];
    if (!pet) return;
    activePetKey = key;

    document.documentElement.style.setProperty("--pet-accent", pet.accent);
    if (companionImg) {
      companionImg.src = pet.img;
      companionImg.alt = pet.name;
    }
    if (companionBubble) companionBubble.textContent = pet.bubble;
    if (companionPillStatus) companionPillStatus.textContent = pet.status;
    if (companionName) companionName.textContent = pet.name;
    if (companionRole) companionRole.textContent = pet.role;
    if (companionDesc) companionDesc.textContent = pet.desc;
    if (companionStage) companionStage.style.borderColor = `${pet.accent}55`;

    companionChips.forEach((chip) => {
      const match = chip.getAttribute("data-pet") === key;
      chip.classList.toggle("is-active", match);
      chip.setAttribute("aria-checked", String(match));
    });
  }

  companionChips.forEach((chip) => {
    chip.addEventListener("click", () => {
      const petKey = chip.getAttribute("data-pet");
      if (petKey) selectCompanion(petKey);
    });
  });

  if (companionSpriteBtn) companionSpriteBtn.addEventListener("click", triggerGreeting);
  if (btnGreet) btnGreet.addEventListener("click", triggerGreeting);

  /* ========================================================================
     SLIDE 7: ¿STORE O PRO? (ENLACES REALES)
     ======================================================================== */
  const isConfiguredUrl = (url) =>
    typeof url === "string" &&
    /^https?:\/\//i.test(url);

  const btnEditionsStore = document.getElementById("btn-editions-store");
  const btnEditionsPro = document.getElementById("btn-editions-pro");

  if (btnEditionsStore && isConfiguredUrl(FARO_CONFIG.storeUrl)) {
    btnEditionsStore.href = FARO_CONFIG.storeUrl;
  }
  if (btnEditionsPro && isConfiguredUrl(FARO_CONFIG.proGumroadUrl)) {
    btnEditionsPro.href = FARO_CONFIG.proGumroadUrl;
  }

  /* ========================================================================
     SLIDE 8: RESEÑAS VERIFICADAS (GET /v2/reviews, SIN RESEÑAS INVENTADAS)
     ======================================================================== */
  const reviewsAvgStars = document.getElementById("reviews-avg-stars");
  const reviewsAvgText = document.getElementById("reviews-avg-text");
  const reviewsDemoBadge = document.getElementById("reviews-demo-badge");
  const reviewsCards = document.getElementById("reviews-cards");

  const reviewDateFmt = new Intl.DateTimeFormat("es-ES", {
    day: "numeric",
    month: "short",
    year: "numeric"
  });

  function formatReviewDate(isoDate) {
    if (!isoDate) return "";
    const parsed = new Date(`${isoDate}T12:00:00`);
    if (Number.isNaN(parsed.getTime())) return String(isoDate);
    return reviewDateFmt.format(parsed);
  }

  function buildStarsElement(starsCount) {
    const filled = Math.max(0, Math.min(5, Math.round(Number(starsCount) || 0)));
    const wrap = document.createElement("span");
    wrap.className = "reviews-stars";
    wrap.setAttribute("aria-label", filled === 1 ? "1 estrella de 5" : `${filled} estrellas de 5`);
    wrap.append(document.createTextNode("★".repeat(filled)));
    if (filled < 5) {
      const empty = document.createElement("span");
      empty.className = "reviews-stars-empty";
      empty.textContent = "★".repeat(5 - filled);
      wrap.append(empty);
    }
    return wrap;
  }

  function renderEmptyReviews(message) {
    if (!reviewsCards || !reviewsAvgText || !reviewsAvgStars) return;
    reviewsAvgStars.textContent = "";
    reviewsAvgText.textContent = "Sin reseñas todavía";
    if (reviewsDemoBadge) reviewsDemoBadge.hidden = true;
    while (reviewsCards.firstChild) reviewsCards.removeChild(reviewsCards.firstChild);

    const li = document.createElement("li");
    li.className = "review-story-card review-story-empty";
    const p = document.createElement("p");
    p.className = "review-story-text";
    p.textContent = message;
    li.append(p);
    reviewsCards.append(li);
  }

  function renderReviewsSlide(payload) {
    if (!reviewsCards || !reviewsAvgText || !reviewsAvgStars) return;
    const avg = Number(payload.average) || 0;
    const count = Number(payload.count) || 0;
    const avgLabel = avg.toFixed(1).replace(".", ",");
    reviewsAvgText.textContent = `${avgLabel} de 5 · ${count} ${count === 1 ? "reseña" : "reseñas"}`;

    const rounded = Math.max(0, Math.min(5, Math.round(avg)));
    reviewsAvgStars.textContent = "★".repeat(rounded) + "☆".repeat(5 - rounded);
    if (reviewsDemoBadge) {
      reviewsDemoBadge.hidden = true;
    }

    while (reviewsCards.firstChild) reviewsCards.removeChild(reviewsCards.firstChild);
    const items = Array.isArray(payload.reviews) ? payload.reviews.slice(0, 6) : [];
    for (const r of items) {
      const li = document.createElement("li");
      li.className = "review-story-card";

      const head = document.createElement("div");
      head.className = "review-story-head";
      head.append(buildStarsElement(r.stars));

      const meta = document.createElement("span");
      meta.className = "review-story-meta";
      const author = document.createElement("strong");
      author.textContent = r.name || "Anónimo";
      meta.append(author);
      const dateStr = formatReviewDate(r.date);
      if (dateStr) {
        meta.append(document.createTextNode(` · ${dateStr}`));
      }
      head.append(meta);

      const body = document.createElement("p");
      body.className = "review-story-text";
      body.textContent = String(r.text || "");

      li.append(head, body);
      if (r.gift === true) {
        const giftBadge = document.createElement("span");
        giftBadge.className = "review-story-gift";
        giftBadge.textContent = "Con licencia de regalo";
        li.append(giftBadge);
      }
      reviewsCards.append(li);
    }
  }

  async function loadPublicReviews() {
    if (!reviewsCards) return;
    const controller = new AbortController();
    const timer = window.setTimeout(() => controller.abort(), 5000);
    try {
      const res = await fetch(FARO_CONFIG.reviewsApiUrl, { signal: controller.signal });
      window.clearTimeout(timer);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = await res.json();
      if (!data?.ok || !Number(data.count) || !Array.isArray(data.reviews) || data.reviews.length === 0) {
        renderEmptyReviews("Todavía no hay reseñas publicadas. Aparecerán aquí cuando usuarios con licencia activa compartan su opinión desde Faro Pro.");
        return;
      }
      renderReviewsSlide(data);
    } catch {
      window.clearTimeout(timer);
      renderEmptyReviews("No se pudieron cargar las reseñas en este momento. Inténtalo de nuevo más tarde.");
    }
  }

  void loadPublicReviews();

  // Permite abrir una diapositiva concreta con ?slide=0..N sin arrastre de transición inicial.
  const slideParam = new URLSearchParams(window.location.search).get("slide");
  if (slideParam !== null) {
    const idx = Number.parseInt(slideParam, 10);
    if (Number.isInteger(idx) && idx >= 0 && idx < TOTAL_SLIDES) {
      slidesTrack.style.transition = "none";
      goToSlide(idx);
      void slidesTrack.offsetWidth;
      slidesTrack.style.transition = "";
    }
  }

  /* ========================================================================
     SLIDE 9: CTAs INTELIGENTES (STORE, COPIAR PARA PC, COMPARTIR WHATSAPP)
     ======================================================================== */
  const btnStore = document.getElementById("btn-store");
  const btnCopyPc = document.getElementById("btn-copy-pc");
  const copyPcLabel = document.getElementById("copy-pc-label");
  const btnShareWa = document.getElementById("btn-share-wa");

  const hasRealStoreUrl = isConfiguredUrl(FARO_CONFIG.storeUrl);

  if (btnStore && hasRealStoreUrl) {
    btnStore.href = FARO_CONFIG.storeUrl;
  }

  async function copyTextSafe(text) {
    if (navigator.clipboard && window.isSecureContext) {
      try {
        await navigator.clipboard.writeText(text);
        return true;
      } catch {
        // Fallback abajo
      }
    }
    const ta = document.createElement("textarea");
    ta.value = text;
    ta.setAttribute("readonly", "");
    ta.style.position = "fixed";
    ta.style.opacity = "0";
    document.body.appendChild(ta);
    ta.select();
    let ok = false;
    try {
      ok = document.execCommand("copy");
    } catch {
      ok = false;
    }
    document.body.removeChild(ta);
    return ok;
  }

  function getBestLinkForPc() {
    if (btnStore) {
      const hrefAttr = btnStore.getAttribute("href") || "";
      if (hrefAttr.startsWith("http")) {
        return hrefAttr;
      }
    }
    if (hasRealStoreUrl) return FARO_CONFIG.storeUrl;
    return window.location.href;
  }

  if (btnCopyPc && copyPcLabel) {
    btnCopyPc.addEventListener("click", async () => {
      const urlToCopy = getBestLinkForPc();
      const copied = await copyTextSafe(urlToCopy);
      if (copied) {
        btnCopyPc.classList.add("is-copied");
        copyPcLabel.textContent = "Copiado";
        showToast("Enlace copiado. Pégalo en tu PC para descargar Faro.");
        window.setTimeout(() => {
          btnCopyPc.classList.remove("is-copied");
          copyPcLabel.textContent = "Copiar enlace para abrir en mi PC";
        }, 2800);
      } else {
        showToast("No se pudo copiar automáticamente. Usa el botón de Microsoft Store.");
      }
    });
  }

  if (btnShareWa) {
    btnShareWa.addEventListener("click", async () => {
      const shareUrl = window.location.href;
      const text = `${FARO_CONFIG.shareMessage} ${shareUrl}`.trim();

      if (navigator.share) {
        try {
          await navigator.share({
            title: "Faro — Isla dinámica para Windows 10 y 11",
            text: FARO_CONFIG.shareMessage,
            url: shareUrl
          });
          return;
        } catch (err) {
          if (err && err.name === "AbortError") return;
          // Si falla la API nativa, continuamos al enlace wa.me
        }
      }

      const waUrl = `https://wa.me/?text=${encodeURIComponent(text)}`;
      window.open(waUrl, "_blank", "noopener,noreferrer");
    });
  }
  /* ========================================================================
     SLIDE 2: MAPA DE FUNCIONES (toca un icono para ver qué hace)
     ======================================================================== */
  const fnTiles = Array.from(document.querySelectorAll(".fn-tile"));
  const fnDetail = document.getElementById("fn-detail");
  fnTiles.forEach((tile) => {
    tile.setAttribute("aria-pressed", String(tile.classList.contains("is-active")));
    tile.addEventListener("click", () => {
      fnTiles.forEach((t) => {
        t.classList.toggle("is-active", t === tile);
        t.setAttribute("aria-pressed", String(t === tile));
      });
      if (fnDetail) {
        fnDetail.textContent = tile.dataset.desc || "";
        fnDetail.style.setProperty("--c", tile.style.getPropertyValue("--c"));
        fnDetail.classList.remove("is-fresh");
        void fnDetail.offsetWidth;
        fnDetail.classList.add("is-fresh");
      }
    });
  });
});
