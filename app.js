/* =====================================================
   TUS PROGRAMAS: copia un bloque { ... } para añadir más.
   url: ruta del archivo a descargar. Déjala en "" para
   mostrar el botón como "Próximamente".
   ===================================================== */
const PROGRAMS = [
  {
    icon: "💿",
    name: "DVD_Widgets",
    version: "1.0.0",
    size: "50 MB",
    description: "¡Un Programa Para Poder Tener Widgets por toda tu pantalla!",
    url: "https://github.com/RetroWebXp/RetroWebXp.github.io/releases/download/DVD_Widgets/DVD_Widgets.zip",
  },
  {
    icon: "📝",
    name: "NotaNube",
    version: "0.8.2",
    size: "4 MB",
    description: "Bloc de notas sencillo para apuntar ideas rápidas.",
    url: "",
  },
  {
    icon: "🗂️",
    name: "OrdenaTodo",
    version: "2.1.0",
    size: "7 MB",
    description: "Organiza tus archivos en carpetas según su tipo.",
    url: "",
  },
];

/* ===== ANDROID: app oficial (destacada). Pega en url el enlace del .apk ===== */
const APP_OFICIAL = {
  icon: "📱", name: "RetroWebXp App", version: "1.0.0", size: "5MB",
  description: "La app oficial de RetroWebXp para telefono, para que disfruten del contenido con un solo click :D.",
  url: "https://github.com/RetroWebXp/RetroWebXp.github.io/releases/download/RetroWebXpApp/RetroWebXp.apk",
};

/* ===== ANDROID: otras apps (copia un bloque para añadir más) ===== */
const ANDROID_APPS = [
  { icon: "📲", name: "DVD_Widgets_App", version: "1.0", size: "5MB", description: "Una app para tener widgets interactivos por todo tu telefono Android :DD", url: "https://github.com/RetroWebXp/RetroWebXp.github.io/releases/download/DVD_Widgets_App/DVD_Widgets.apk" },
  { icon: "🎮", name: "App de ejemplo 2", version: "1.0.0", size: "Por definir", description: "Describe aquí tu app.", url: "" },
];

/* true = 1:25 p. m.  |  false = 13:25 */
const RELOJ_12H = true;

(() => {
  "use strict";

  const $ = (selector) => document.querySelector(selector);

  function crear(etiqueta, clase, texto) {
    const el = document.createElement(etiqueta);
    if (clase) el.className = clase;
    if (texto !== undefined) el.textContent = texto;
    return el;
  }

  /* ---------- 1. Navegación entre secciones ---------- */
  const botonesNav = ["#nav-inicio", "#nav-programas", "#nav-android", "#nav-creador"]
    .map($)
    .filter(Boolean);

  function mostrarSeccion(idSeccion) {
    botonesNav.forEach((boton) => {
      const activo = boton.dataset.target === idSeccion;
      const seccion = document.getElementById(boton.dataset.target);

      boton.classList.toggle("is-active", activo);
      if (activo) boton.setAttribute("aria-current", "page");
      else boton.removeAttribute("aria-current");

      if (seccion) {
        seccion.hidden = !activo;
        seccion.classList.toggle("is-active", activo);
      }
    });
    window.scrollTo(0, 0);
  }

  botonesNav.forEach((boton) => {
    boton.addEventListener("click", () => mostrarSeccion(boton.dataset.target));
  });

  /* ---------- 2. Reloj ---------- */
  const reloj = $("#clock");

  function actualizarReloj() {
    const ahora = new Date();
    reloj.textContent = ahora.toLocaleTimeString("es-ES", {
      hour: RELOJ_12H ? "numeric" : "2-digit",
      minute: "2-digit",
      hour12: RELOJ_12H,
    });
    reloj.dateTime = ahora.toISOString();
    reloj.title = ahora.toLocaleDateString("es-ES", { dateStyle: "full" });
  }

  if (reloj) {
    actualizarReloj();
    setInterval(actualizarReloj, 1000);
  }

  /* ---------- 3. Tarjetas de programas ---------- */
  function crearTarjeta(programa) {
    const tarjeta = crear("article", "program-card glass");

    const icono = crear("div", "program-icon", programa.icon);
    icono.setAttribute("aria-hidden", "true");

    const datos = crear("dl", "program-meta");
    datos.append(
      crear("dt", "", "Versión"), crear("dd", "", programa.version),
      crear("dt", "", "Peso"), crear("dd", "", programa.size)
    );

    let boton;
    if (programa.url) {
      boton = crear("a", "btn btn-download", `Descargar ${programa.name}`);
      boton.href = programa.url;
      boton.download = "";
    } else {
      boton = crear("button", "btn btn-download", "Próximamente");
      boton.type = "button";
      boton.disabled = true;
      boton.style.cursor = "default";
      boton.style.color = "#666";
    }

    tarjeta.append(
      icono,
      crear("h3", "program-name", programa.name),
      datos,
      crear("p", "program-desc", programa.description),
      boton
    );
    return tarjeta;
  }

  const rejilla = $("#programs-grid");
  if (rejilla) rejilla.replaceChildren(...PROGRAMS.map(crearTarjeta));

  $("#android-destacada")?.replaceChildren(crearTarjeta(APP_OFICIAL));
  $("#android-grid")?.replaceChildren(...ANDROID_APPS.map(crearTarjeta));

  /* ---------- 4. Ventana de chat ---------- */
  const burbuja = $("#chat-bubble");
  const ventana = $("#chat-window");

  if (burbuja && ventana) {
    const entrada = $("#chat-input");

    function abrirChat() {
      ventana.hidden = false;
      burbuja.setAttribute("aria-expanded", "true");
      // Solo enfoca con ratón: en móvil abriría el teclado de golpe
      if (entrada && window.matchMedia("(pointer: fine)").matches) entrada.focus();
    }

    function minimizarChat() {
      ventana.hidden = true;
      burbuja.setAttribute("aria-expanded", "false");
      burbuja.focus();
    }

    // Cerrar, a diferencia de minimizar, descarta el borrador
    function cerrarChat() {
      $("#chat-form")?.reset();
      minimizarChat();
    }

    function botonVentana(simbolo, etiqueta, clase, accion) {
      const boton = crear("button", `win-btn ${clase}`.trim(), simbolo);
      boton.type = "button";
      boton.setAttribute("aria-label", etiqueta);
      Object.assign(boton.style, {
        width: "1.9rem", height: "1.75rem", border: "0", padding: "0", cursor: "pointer",
      });
      boton.addEventListener("click", accion);
      return boton;
    }

    const barra = ventana.querySelector(".title-bar");
    const controles = crear("div", "window-controls");
    controles.append(
      botonVentana("_", "Minimizar chat", "", minimizarChat),
      botonVentana("×", "Cerrar chat", "win-close", cerrarChat)
    );
    barra.querySelector(".title-text").style.marginRight = "auto";
    barra.append(controles);

    burbuja.addEventListener("click", () => {
      if (ventana.hidden) abrirChat();
      else minimizarChat();
    });

    document.addEventListener("keydown", (evento) => {
      if (evento.key === "Escape" && !ventana.hidden) minimizarChat();
    });
  }
})();
