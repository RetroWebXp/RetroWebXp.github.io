(() => {
  "use strict";
  const reducido = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- Pantalla de entrada ---------- */
  const splash = document.getElementById("splash");
  const entrar = document.getElementById("btn-entrar");
  const fondo = document.querySelectorAll(".desktop, .taskbar, .chat-bubble, .chat-window, .postit");

  if (splash && entrar) {
    document.body.classList.add("con-splash");
    fondo.forEach((el) => (el.inert = true));
    entrar.focus();
    splash.querySelector("video")?.play().catch(() => {});

    entrar.addEventListener("click", () => {
      splash.classList.add("saliendo");
      document.body.classList.remove("con-splash");
      fondo.forEach((el) => (el.inert = false));
      setTimeout(() => splash.remove(), 750);
    }, { once: true });
  }

  /* ---------- Novedades: abierta solo si sobra espacio ---------- */
  const nota = document.getElementById("novedades");
  if (nota) {
    nota.open = window.innerWidth >= 1400;

    // Si cambias el texto de las novedades, cambia esta fecha para que vuelva a avisar
    const claveLeido = "novedades_leidas_28_12_2026";

    const marcarComoLeida = () => {
      nota.classList.remove("sin-leer");
      localStorage.setItem(claveLeido, "1");
    };

    if (nota.open) {
      marcarComoLeida();
    } else if (!localStorage.getItem(claveLeido)) {
      nota.classList.add("sin-leer");
    }

    nota.addEventListener("toggle", () => {
      if (nota.open) marcarComoLeida();
    });
  }

  /* ---------- Acariciar y burbujas ---------- */
  const capa = document.getElementById("capa-burbujas");
  const MAXIMO = 24; // burbujas a la vez

  function lanzarBurbuja(foto, src, retraso) {
    if (!capa || capa.childElementCount >= MAXIMO) return;
    const r = foto.getBoundingClientRect();
    const tam = 46 + Math.random() * 28;
    const x = r.left + r.width / 2 - tam / 2 + (Math.random() - 0.5) * r.width * 0.7;
    const y = r.top + r.height / 3;

    const burbuja = document.createElement("div");
    burbuja.className = "burbuja-foto";
    burbuja.style.width = burbuja.style.height = `${tam}px`;
    const piel = document.createElement("div");
    const mini = document.createElement("img");
    mini.alt = "";
    mini.onerror = () => mini.replaceWith("💖"); // si falta el archivo
    mini.src = src;
    piel.append(mini);
    burbuja.append(piel);
    capa.append(burbuja);

    const amplitud = reducido ? 0 : 18 + Math.random() * 22;
    const fase = Math.random() * Math.PI * 2;
    const pasos = Array.from({ length: 25 }, (_, i) => {
      const t = i / 24;
      const dx = x + Math.sin(t * Math.PI * 4 + fase) * amplitud * Math.min(1, t * 4);
      return { transform: `translate(${dx}px, ${y + (6 - y) * t}px)` };
    });

    const vuelo = burbuja.animate(pasos, {
      duration: Math.max(1400, y * 5) + Math.random() * 700,
      delay: retraso,
      easing: "linear",
      fill: "both",
    });
    vuelo.onfinish = () => {
      burbuja.classList.add("pop");
      setTimeout(() => burbuja.remove(), 320);
    };
  }

  document.querySelectorAll(".pet").forEach((boton) => {
    let ultima = 0;
    function acariciar() {
      if (Date.now() - ultima < 450) return;
      ultima = Date.now();
      if (!reducido) {
        boton.animate(
          [{ transform: "scale(1)" }, { transform: "scale(.88, .82)" }, { transform: "scale(1.05, 1.07)" }, { transform: "scale(.98)" }, { transform: "scale(1)" }],
          { duration: 500, easing: "ease-out" }
        );
      }
      const total = reducido ? 1 : 3;
      for (let i = 0; i < total; i++) lanzarBurbuja(boton, boton.dataset.burbuja, i * 140);
    }
    boton.addEventListener("pointerenter", (e) => { if (e.pointerType === "mouse") acariciar(); });
    boton.addEventListener("click", acariciar); // toque, clic y teclado
  });
})();
