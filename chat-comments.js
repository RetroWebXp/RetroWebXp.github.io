/* ========= AJUSTES EDITABLES ========= */
(() => {
  "use strict";

  const PALABRAS_PROHIBIDAS = [
    "idiota", "estupido", "imbecil", "mierda", "spam", "casino", "gana dinero",
  ];
  const CLAVE_ADMIN = "Adminy2k"; // OJO: visible para cualquiera que lea este archivo
  const MAX_GUARDADOS = 100;      // mensajes que se conservan en cada lista
  const REVISAR_REPETIDOS = 10;   // compara con los últimos N

  /* ========= FILTRO ANTI-SPAM ========= */
  const VARIANTES = { a: "[aáàäâ]", e: "[eéèëê]", i: "[iíìïî]", o: "[oóòöô]", u: "[uúùüû]" };

  // Ignora mayúsculas, acentos y letras alargadas (spaaam)
  const FILTROS = PALABRAS_PROHIBIDAS.map((palabra) => {
    const patron = [...palabra.toLowerCase()]
      .map((c) => {
        if (c === " ") return "\\s+";
        const base = VARIANTES[c] || c.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
        return `${base}+`;
      })
      .join("");
    return new RegExp(`(^|[^\\p{L}\\p{N}])${patron}(?![\\p{L}\\p{N}])`, "giu");
  });

  const limpiar = (texto) =>
    texto.normalize("NFC").replace(/[\u200B-\u200D\u2060\uFEFF]/g, "").trim();

  const censurar = (texto) =>
    FILTROS.reduce((resultado, regex) => resultado.replace(regex, "$1***"), texto);

  const comparable = (texto) =>
    texto.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/\s+/g, " ").trim();

  /* ========= ALMACENAMIENTO (localStorage) ========= */
  const memoria = {}; // respaldo si el navegador bloquea localStorage

  function cargar(clave) {
    try {
      const datos = JSON.parse(localStorage.getItem(clave));
      return Array.isArray(datos) ? datos : [];
    } catch {
      return memoria[clave] || [];
    }
  }

  function guardar(clave, datos) {
    memoria[clave] = datos;
    try {
      localStorage.setItem(clave, JSON.stringify(datos));
    } catch {
      console.warn("No se pudo guardar en localStorage.");
    }
  }

  const nuevoId = () => `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;

  function nombreChat() {
    const azar = `Visitante-${Math.floor(1000 + Math.random() * 9000)}`;
    try {
      const guardado = localStorage.getItem("retro_nick");
      if (guardado) return guardado;
      localStorage.setItem("retro_nick", azar);
    } catch { /* sin almacenamiento: nombre temporal */ }
    return azar;
  }
  const miNombre = nombreChat();

  /* ========= LISTAS (chat y comentarios) ========= */
  let esAdmin = false;

  function crear(etiqueta, texto, clase) {
    const el = document.createElement(etiqueta);
    if (texto) el.textContent = texto; // textContent evita inyección de HTML
    if (clase) el.className = clase;
    return el;
  }

  function crearLista({ clave, formulario, lista, campoTexto, campoNombre }) {
    const form = document.querySelector(formulario);
    const ul = document.querySelector(lista);
    if (!form || !ul) return null;

    const aviso = crear("p");
    aviso.setAttribute("role", "status");
    aviso.style.cssText = "margin:.35rem 0 0;font-size:.85rem;color:#a40000";
    form.after(aviso);

    function pintar() {
      const elementos = cargar(clave).map((item) => {
        const li = crear("li");

        const fecha = new Date(item.fecha);
        const hora = crear("time", ` · ${fecha.toLocaleString("es-ES", { dateStyle: "short", timeStyle: "short" })}`);
        hora.dateTime = fecha.toISOString();
        hora.style.fontSize = ".75rem";

        const texto = crear("p", item.texto);
        texto.style.whiteSpace = "pre-wrap";

        li.append(crear("strong", item.nombre), hora, texto);

        if (esAdmin) {
          const borrar = crear("button", "Eliminar", "btn btn-admin");
          borrar.type = "button";
          borrar.addEventListener("click", () => {
            guardar(clave, cargar(clave).filter((otro) => otro.id !== item.id));
            pintar();
          });
          li.append(borrar);
        }
        return li;
      });
      ul.replaceChildren(...elementos);
    }

    const bajar = () => { ul.scrollTop = ul.scrollHeight; };

    form.addEventListener("submit", (evento) => {
      evento.preventDefault();

      const entrada = form.querySelector(campoTexto);
      const texto = limpiar(entrada.value);
      const nombre = campoNombre ? limpiar(form.querySelector(campoNombre).value) : miNombre;

      if (!texto || !nombre) {
        aviso.textContent = "No se pueden enviar campos vacíos.";
        return;
      }

      const datos = cargar(clave);
      const textoFinal = censurar(texto);
      const repetido = datos
        .slice(-REVISAR_REPETIDOS)
        .some((item) => comparable(item.texto) === comparable(textoFinal));

      if (repetido) {
        aviso.textContent = "Ese mensaje ya se envió. Escribe algo distinto.";
        return;
      }

      datos.push({ id: nuevoId(), nombre: censurar(nombre), texto: textoFinal, fecha: Date.now() });
      guardar(clave, datos.slice(-MAX_GUARDADOS));
      aviso.textContent = "";
      entrada.value = "";
      pintar();
      bajar();
    });

    // Sincroniza otras pestañas del mismo navegador
    window.addEventListener("storage", (e) => { if (e.key === clave) pintar(); });

    pintar();
    return { pintar, bajar };
  }

  const comentarios = crearLista({
    clave: "retro_comentarios",
    formulario: "#comment-form",
    lista: "#comments-list",
    campoTexto: "#comment-text",
    campoNombre: "#comment-name",
  });

  const chat = crearLista({
    clave: "retro_chat",
    formulario: "#chat-form",
    lista: "#chat-messages",
    campoTexto: "#chat-input",
  });

  // Al abrir el chat, muestra lo más reciente
  document.querySelector("#chat-bubble")?.addEventListener("click", () => chat?.bajar());

  /* ========= MODO ADMINISTRADOR ========= */
  const botonesAdmin = document.querySelectorAll("#admin-chat-btn, #admin-comments-btn");

  function cambiarAdmin() {
    if (esAdmin) {
      esAdmin = false;
    } else {
      const clave = window.prompt("Contraseña de administrador:");
      if (clave === null) return;
      if (clave !== CLAVE_ADMIN) {
        window.alert("Contraseña incorrecta.");
        return;
      }
      esAdmin = true;
    }
    botonesAdmin.forEach((boton) => {
      boton.setAttribute("aria-pressed", String(esAdmin));
      boton.textContent = esAdmin ? "Salir" : "Admin";
    });
    comentarios?.pintar();
    chat?.pintar();
  }

  botonesAdmin.forEach((boton) => boton.addEventListener("click", cambiarAdmin));
})();

/* =====================================================
   PASAR A FIREBASE REALTIME DATABASE (chat global)
   1. En console.firebase.google.com crea un proyecto (plan Spark,
      gratis: 100 conexiones simultáneas, 1 GB guardado y unos
      10 GB de descarga al mes), activa Realtime Database y registra
      una app web para obtener tu firebaseConfig.
   2. En index.html carga este archivo con type="module" e importa
      el SDK con las líneas que te da la consola.
   3. Sustituye cargar() por onValue(ref(db, "chat"), ...),
      guardar al enviar por push(ref(db, "chat"), mensaje) y
      eliminar por remove(ref(db, "chat/" + id)). Igual en "comentarios".
   4. SEGURIDAD: no uses "Adminy2k" como protección. Crea tu usuario
      en Authentication y permite borrar solo a tu UID, con reglas así:
      { "rules": {
          "chat": { ".read": true, "$id": {
            ".write": "(!data.exists() && newData.exists()) || auth.uid === 'TU_UID'",
            ".validate": "newData.child('texto').isString() && newData.child('texto').val().length <= 500"
          } },
          "comentarios": { ...las mismas reglas... }
      } }
      El filtro de palabras se puede saltar desde la consola del
      navegador, así que modera también como administrador.
   ===================================================== */
