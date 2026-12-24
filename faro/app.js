/* Faro: interacción de la landing. Sin dependencias externas. */
const REVIEWS_API_URL = "https://faro-relay.ferisland-41d5a1a3.workers.dev/v2/reviews?lang=es&limit=6";

const modules = {
  musica: {
    number: "01 / 08",
    title: "Tu música también tiene su lugar.",
    description: "Controla lo que escuchas sin cambiar de ventana. Sigue la letra sincronizada y deja que el visualizador acompañe el ritmo.",
    points: ["Spotify, Apple Music, YouTube Music y reproductores locales", "Letras sincronizadas, también palabra por palabra, y visualizador en tiempo real", "Volumen con la rueda del mouse sobre la isla, también sin música"],
    image: "img/modulo-musica.png?v=2",
    alt: "Módulo Música y Letras de Faro"
  },
  conversor: {
    number: "02 / 08",
    title: "Suelta un archivo. Sigue con lo tuyo.",
    description: "Arrastra archivos a la isla y conviértelos sin interrumpir tu trabajo. Faro se encarga del proceso en tu equipo.",
    points: ["Imágenes, PDF, documentos de Office y multimedia", "Conversión local con arrastrar y soltar", "Transcripción de audio y vídeo a texto en tu equipo"],
    image: "img/modulo-conversor.png",
    alt: "Conversor de archivos de Faro"
  },
  captura: {
    number: "03 / 08",
    title: "De la pantalla a una idea útil.",
    description: "Recorta, extrae texto con OCR local, traduce en tu equipo y graba la pantalla con controles flotantes.",
    points: [
      "Traducción en el equipo (español-inglés incluido; portugués, francés, alemán e italiano descargables) y DeepL, Microsoft o Google con clave propia",
      "Lectura de QR, cuentagotas de color y grabación con láser, foco y lápiz"
    ],
    image: "img/modulo-captura.png",
    alt: "Herramientas de captura, OCR y traducción de Faro"
  },
  enfoque: {
    number: "04 / 08",
    title: "Un tiempo para avanzar. Otro para respirar.",
    description: "Organiza sesiones Pomodoro y descansos con el ritmo que mejor te funcione.",
    points: ["Temporizador Pomodoro", "Sesiones de trabajo y descansos"],
    image: "img/modulo-enfoque.png?v=2",
    alt: "Temporizador Pomodoro de Faro"
  },
  agua: {
    number: "05 / 08",
    title: "Una pausa pequeña también cuenta.",
    description: "Recibe recordatorios de hidratación, registra lo que bebes y consulta tu avance sin abrir otra ventana.",
    points: ["Recordatorios inteligentes", "Registro diario y anillo de progreso en la isla"],
    image: "img/modulo-agua.png?v=2",
    alt: "Seguimiento de hidratación de Faro"
  },
  portapapeles: {
    number: "06 / 08",
    title: "Lo que copias, listo para volver.",
    description: "Recupera texto e imágenes del historial, guarda archivos temporalmente en el Estante y compártelos con tu móvil.",
    points: ["Buscador y copias fijadas para lo que más usas", "Envío al celular por QR en la misma Wi-Fi, sin subir archivos"],
    image: "img/modulo-portapapeles.png",
    alt: "Portapapeles y Estante de Faro"
  },
  notas: {
    number: "07 / 08",
    title: "Anótalo antes de que se escape.",
    description: "Escribe notas rápidas, mira el calendario mensual y crea recordatorios locales desde el mismo lugar.",
    points: ["Notas siempre a mano, con PIN si quieres protegerlas", "Calendario y recordatorios locales"],
    image: "img/modulo-notas.png?v=2",
    alt: "Notas y calendario de Faro"
  },
  sistema: {
    number: "08 / 08",
    title: "Tu equipo, a simple vista.",
    description: "Consulta avisos de Windows, el estado del equipo y los controles que sueles necesitar durante el día.",
    points: ["Centro de notificaciones y monitor de CPU, RAM, red y disco", "Audio, Wi-Fi, Bluetooth, energía y clima local"],
    image: "img/modulo-sistema.png?v=2",
    alt: "Panel de sistema de Faro"
  }
};

const root = document.documentElement;
const themeButton = document.querySelector(".theme-toggle");
const themeMeta = document.querySelector('meta[name="theme-color"]');

function updateThemeButton(theme) {
  if (!themeButton) return;
  const label = theme === "dark" ? "Activar tema claro" : "Activar tema oscuro";
  themeButton.setAttribute("aria-label", label);
  themeButton.title = label;
}

updateThemeButton(root.dataset.theme);

themeButton?.addEventListener("click", () => {
  const next = root.dataset.theme === "dark" ? "light" : "dark";
  root.dataset.theme = next;
  updateThemeButton(next);
  themeMeta?.setAttribute("content", next === "dark" ? "#161e2e" : "#f7f6f2");
  try {
    localStorage.setItem("faro-theme", next);
  } catch {
    // La preferencia sigue activa durante esta visita.
  }
});

function loadSlot(slot) {
  const path = slot.dataset.image;
  if (!path) return;
  slot.querySelector("img")?.remove();
  slot.classList.remove("has-image");
  const image = new Image();
  image.alt = slot.dataset.alt || slot.getAttribute("aria-label") || "Imagen de Faro";
  image.loading = "eager";
  image.decoding = "async";
  image.onload = () => {
    if (slot.dataset.image !== path) return;
    slot.prepend(image);
    slot.classList.add("has-image");
  };
  image.src = path;
}

document.querySelectorAll(".image-slot").forEach(loadSlot);

const tabs = [...document.querySelectorAll(".module-tab")];
const panel = document.querySelector("#module-panel");
const moduleImage = panel?.querySelector(".module-image");

function selectModule(tab, focus = false) {
  const item = modules[tab.dataset.module];
  if (!item || !panel || !moduleImage) return;
  tabs.forEach((candidate) => {
    const selected = candidate === tab;
    candidate.setAttribute("aria-selected", String(selected));
    candidate.tabIndex = selected ? 0 : -1;
  });
  panel.setAttribute("aria-labelledby", tab.id);
  document.querySelector("#module-count").textContent = item.number;
  document.querySelector("#module-title").textContent = item.title;
  document.querySelector("#module-description").textContent = item.description;
  const list = document.querySelector("#module-points");
  list.replaceChildren(...item.points.map((point) => {
    const li = document.createElement("li");
    li.textContent = point;
    return li;
  }));
  moduleImage.dataset.image = item.image;
  moduleImage.dataset.alt = item.alt;
  moduleImage.setAttribute("aria-label", `Captura de ${tab.textContent}`);
  moduleImage.querySelector("code").textContent = item.image;
  loadSlot(moduleImage);
  if (focus) tab.focus();
}

tabs.forEach((tab, index) => {
  tab.addEventListener("click", () => selectModule(tab));
  tab.addEventListener("keydown", (event) => {
    let next;
    if (event.key === "ArrowRight" || event.key === "ArrowDown") next = (index + 1) % tabs.length;
    else if (event.key === "ArrowLeft" || event.key === "ArrowUp") next = (index - 1 + tabs.length) % tabs.length;
    else if (event.key === "Home") next = 0;
    else if (event.key === "End") next = tabs.length - 1;
    else return;
    event.preventDefault();
    selectModule(tabs[next], true);
    tabs[next].scrollIntoView({ block: "nearest", inline: "nearest" });
  });
});

/* Vídeo del Modo Fantasma: sin sonido; solo se reproduce solo si se ve en pantalla,
   el sistema no pide reducir el movimiento y no está activo el ahorro de datos.
   Si la persona lo pausa, no vuelve a arrancar solo. */
const ghostVideo = document.querySelector("#ghost-video");
if (ghostVideo) {
  const calm = window.matchMedia("(prefers-reduced-motion: reduce)");
  const saveData = navigator.connection?.saveData === true;
  let pausedByUser = false;
  let autoPausing = false;
  ghostVideo.addEventListener("pause", () => {
    if (!autoPausing && !ghostVideo.ended) pausedByUser = true;
    autoPausing = false;
  });
  ghostVideo.addEventListener("play", () => { pausedByUser = false; });
  if ("IntersectionObserver" in window && !saveData) {
    new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting && !calm.matches && !pausedByUser) {
          ghostVideo.play().catch(() => {});
        } else if (!entry.isIntersecting && !ghostVideo.paused) {
          autoPausing = true;
          ghostVideo.pause();
        }
      });
    }, { threshold: 0.5 }).observe(ghostVideo);
  }
}

/* Reseñas públicas desde la API. Si hay 0 reseñas o la API falla, el apartado permanece oculto.
   Todos los textos se pintan con textContent, nunca innerHTML. */
const reviewsSection = document.querySelector("#resenas");
const reviewsAvgStars = document.querySelector("#reviews-avg-stars");
const reviewsSummaryText = document.querySelector("#reviews-summary-text");
const reviewsList = document.querySelector("#reviews-list");

const reviewDateFormatter = new Intl.DateTimeFormat("es-ES", {
  day: "numeric",
  month: "short",
  year: "numeric"
});

function formatReviewDate(isoDate) {
  if (!isoDate) return "";
  const parsed = new Date(`${isoDate}T12:00:00`);
  if (Number.isNaN(parsed.getTime())) return String(isoDate);
  return reviewDateFormatter.format(parsed);
}

function createStarsNode(stars) {
  const filled = Math.max(0, Math.min(5, Math.round(Number(stars) || 0)));
  const span = document.createElement("span");
  span.className = "reviews-stars";
  span.setAttribute("aria-label", filled === 1 ? "1 estrella de 5" : `${filled} estrellas de 5`);
  const filledSpan = document.createElement("span");
  filledSpan.textContent = "★".repeat(filled);
  span.append(filledSpan);
  if (filled < 5) {
    const emptySpan = document.createElement("span");
    emptySpan.className = "reviews-stars-empty";
    emptySpan.textContent = "★".repeat(5 - filled);
    span.append(emptySpan);
  }
  return span;
}

function renderReviews(data) {
  if (!reviewsSection || !reviewsList || !reviewsAvgStars || !reviewsSummaryText) return;
  const count = Number(data?.count) || 0;
  const items = Array.isArray(data?.reviews) ? data.reviews.slice(0, 6) : [];
  if (!data?.ok || count <= 0 || items.length === 0) {
    reviewsSection.hidden = true;
    return;
  }

  const avg = Number(data.average) || 0;
  const rounded = Math.max(0, Math.min(5, Math.round(avg)));
  reviewsAvgStars.textContent = "★".repeat(rounded) + "☆".repeat(5 - rounded);
  reviewsSummaryText.textContent = `${avg.toFixed(1).replace(".", ",")} de 5 · ${count} ${count === 1 ? "reseña" : "reseñas"}`;

  const fragment = document.createDocumentFragment();
  for (const review of items) {
    const li = document.createElement("li");
    li.className = "review-card";

    const head = document.createElement("div");
    head.className = "review-card-head";
    head.append(createStarsNode(review.stars));

    if (review.gift === true) {
      const badge = document.createElement("span");
      badge.className = "review-gift-badge";
      badge.textContent = "Con licencia de regalo";
      head.append(badge);
    }

    const body = document.createElement("p");
    body.className = "review-card-text";
    body.textContent = typeof review.text === "string" ? review.text : "";

    const foot = document.createElement("div");
    foot.className = "review-card-foot";

    const author = document.createElement("span");
    author.className = "review-card-author";
    author.textContent = review.name ? String(review.name) : "Anónimo";
    foot.append(author);

    const dateStr = formatReviewDate(review.date);
    if (dateStr) {
      const dateEl = document.createElement("span");
      dateEl.textContent = dateStr;
      foot.append(dateEl);
    }

    li.append(head, body, foot);
    fragment.append(li);
  }

  reviewsList.replaceChildren(fragment);
  reviewsSection.hidden = false;
}

async function loadPublicReviews() {
  if (!reviewsSection) return;
  const controller = new AbortController();
  const timeoutId = window.setTimeout(() => controller.abort(), 5000);
  try {
    const response = await fetch(REVIEWS_API_URL, { signal: controller.signal });
    window.clearTimeout(timeoutId);
    if (!response.ok) return;
    const data = await response.json();
    renderReviews(data);
  } catch {
    window.clearTimeout(timeoutId);
    reviewsSection.hidden = true;
  }
}

void loadPublicReviews();

const yearEl = document.querySelector("#year");
if (yearEl) yearEl.textContent = String(new Date().getFullYear());

/* Compartir: menú del sistema si existe; si no, copia el enlace de esta página. */
const shareStatus = document.querySelector("#share-status");
document.querySelectorAll("[data-share]").forEach((button) => {
  const label = button.textContent;
  let timer;
  const say = (text) => {
    button.textContent = text;
    if (shareStatus) shareStatus.textContent = text;
    window.clearTimeout(timer);
    timer = window.setTimeout(() => { button.textContent = label; }, 2500);
  };
  button.addEventListener("click", async () => {
    const url = document.querySelector('link[rel="canonical"]')?.href ?? window.location.href;
    try {
      if (navigator.share) {
        await navigator.share({ title: "Faro", text: "Faro, una isla de productividad para Windows", url });
        return;
      }
      await navigator.clipboard.writeText(url);
      say("Enlace copiado");
    } catch (error) {
      if (error?.name !== "AbortError") say("No se pudo copiar");
    }
  });
});

/* Al descargar Faro Pro: la descarga sigue su curso y se explica la pantalla azul de Windows. */
const windowsNotice = document.querySelector("#pantalla-azul");
if (windowsNotice && typeof HTMLDialogElement === "function") {
  const dialog = document.createElement("dialog");
  dialog.className = "download-dialog";
  dialog.setAttribute("aria-labelledby", "download-dialog-title");
  const title = document.createElement("h2");
  title.id = "download-dialog-title";
  title.textContent = "Tu descarga de Faro Pro está empezando.";
  const notice = windowsNotice.cloneNode(true);
  notice.removeAttribute("id");
  const close = document.createElement("button");
  close.type = "button";
  close.className = "button button-gold";
  close.textContent = "Entendido";
  close.addEventListener("click", () => dialog.close());
  dialog.append(title, notice, close);
  dialog.addEventListener("click", (event) => {
    if (event.target === dialog) dialog.close();
  });
  document.body.append(dialog);
  document.querySelectorAll('a[href$="/descargar"]').forEach((link) => {
    link.addEventListener("click", () => {
      if (!dialog.open) dialog.showModal();
      dialog.scrollTop = 0;
    });
  });
}
