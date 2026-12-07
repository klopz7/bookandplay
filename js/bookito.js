/* =====================================================================
   Bookito — asistente virtual de Book & Play (una pelota verde)
   ---------------------------------------------------------------------
   Es un asistente simulado: no usa un servicio de IA. Reconoce la pregunta
   por palabras clave y responde con la información del sitio. Si no sabe
   la respuesta, ofrece seguir la conversación por WhatsApp.

   Para agregar o cambiar respuestas, editá la lista TEMAS más abajo:
   - claves:   palabras o frases que activan el tema (sin tildes, en minúsculas)
   - para:     "jugadores", "complejos" o se omite si aplica a ambos
   - texto:    la respuesta. **negrita** y líneas que empiezan con "• " para listas
   - acciones: botones de la respuesta ({ label, href } o { label, ask })
   - sigue:    preguntas sugeridas después de responder
   ===================================================================== */
(function () {
  "use strict";

  const cfg = window.SITE_CONFIG || {};
  const audience = document.body.dataset.audience === "complejos" ? "complejos" : "jugadores";
  const esJugador = audience === "jugadores";
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const API = (cfg.bookitoIA || "").trim(); // Worker con IA; vacío = solo respuestas locales
  const waUrl = (t) => `https://wa.me/${cfg.whatsapp}?text=${encodeURIComponent(t)}`;

  // Enlaces a secciones: en la misma página usan #ancla; en la otra, la página completa
  const J = (id) => (esJugador ? `#${id}` : `index.html#${id}`);
  const C = (id) => (esJugador ? `complejos.html#${id}` : `#${id}`);

  const AQUI = esJugador ? "index.html" : "complejos.html";
  const conPagina = (href) => (href.startsWith("#") ? AQUI + href : href);
  const sinPagina = (href) => (href.startsWith(AQUI + "#") ? href.slice(AQUI.length) : href);

  const HUMANO = { label: "Hablar con una persona", ask: "Quiero hablar con una persona" };

  /* ---------------------------- Conocimiento ---------------------------- */
  const TEMAS = [
    // ----- Conversación -----
    {
      id: "saludo",
      claves: ["hola", "buenas", "buenos dias", "buen dia", "que tal", "hey", "saludos", "que onda", "quiubo"],
      texto: () =>
        esJugador
          ? "¡Hola! ⚽ ¿En qué te ayudo? Puedo explicarte cómo reservar, el anticipo, las recompensas o en qué ciudades estamos."
          : "¡Hola! ⚽ ¿En qué te ayudo? Puedo contarte los precios, cómo afiliar tu complejo, el panel con IA o los torneos.",
    },
    {
      id: "quien",
      claves: ["quien eres", "que eres", "como te llamas", "tu nombre", "quien es bookito", "eres un bot", "eres robot", "eres ia", "inteligencia artificial eres", "eres humano", "eres real"],
      texto:
        "Soy **Bookito**, la pelota asistente de Book & Play. 🟢\nSoy un asistente virtual: respondo las preguntas más comunes al instante, de día y de noche. Si necesitas algo más, te paso con el equipo por WhatsApp.",
    },
    {
      id: "gracias",
      claves: ["gracias", "muchas gracias", "genial", "excelente", "perfecto", "buenisimo", "chivo", "que bien", "ok gracias", "listo"],
      texto: "¡Con gusto! Si te queda otra duda, aquí estoy. ⚽",
    },
    {
      id: "adios",
      claves: ["adios", "chao", "bye", "hasta luego", "nos vemos", "me voy"],
      texto: "¡Nos vemos en la cancha! 👋",
    },

    // ----- Jugadores -----
    {
      id: "reservar",
      para: "jugadores",
      claves: ["reservar", "reserva", "reservo", "apartar", "aparto", "agendar", "alquilar", "rentar", "cancha libre", "disponibilidad", "horarios libres", "quiero jugar", "buscar cancha"],
      texto:
        "Reservar es así de fácil:\n• **1. Busca tu cancha** por deporte, zona y horario, con precios, fotos y calificaciones.\n• **2. Reserva y paga el 50%** de anticipo desde la app.\n• **3. Juega y suma minutos** para tu próxima hora gratis.\nTodo se hace desde la app para Android y iOS.",
      acciones: [{ label: "Ver cómo reservar", href: J("como-reservar") }, { label: "Descargar la app", href: J("app") }],
      sigue: ["¿Por qué el 50% de anticipo?", "¿Puedo cancelar?"],
    },
    {
      id: "anticipo",
      claves: ["anticipo", "50%", "50 %", "cincuenta", "adelanto", "deposito", "la mitad", "pagar antes"],
      texto: () =>
        esJugador
          ? "El **anticipo del 50%** confirma tu reserva y te garantiza el cupo: nadie más puede apartar ese horario. El otro 50% lo pagas directamente en el complejo."
          : "El **anticipo del 50%** confirma que la reserva es real: te asegura el ingreso del turno y elimina las reservas falsas y los equipos que no llegan. El jugador paga el resto en tu complejo.",
      sigue: () => (esJugador ? ["¿Cómo pago?", "¿Puedo cancelar?"] : ["¿Cuánto cuesta?", "¿Qué pasa si un jugador cancela?"]),
    },
    {
      id: "pago",
      claves: ["pago", "pagar", "pagos", "tarjeta", "efectivo", "metodo de pago", "como pago", "transferencia", "seguro pagar"],
      texto:
        "El anticipo se paga **desde la app**, a través de una pasarela de pago certificada; Book & Play no guarda los datos completos de tu tarjeta. El 50% restante se paga en el complejo el día del partido.",
      sigue: ["¿Puedo cancelar?", "¿Cómo reservo?"],
    },
    {
      id: "cancelar",
      claves: ["cancelar", "cancelo", "cancela", "cancelacion", "reembolso", "devolucion", "devuelven", "no puedo ir", "lluvia", "llueve", "clima", "reprogramar"],
      texto: () =>
        (esJugador ? "Puedes cancelar desde la app. " : "Se aplica la política de cancelación: ") +
        "\n• Con **24 horas o más** de anticipación: se reembolsa el 100% del anticipo.\n• Con **menos de 24 horas**: el anticipo no se reembolsa, porque el turno ya estaba apartado.\n• Si cancela el complejo o es por **clima**: reembolso del 100% o reprogramación sin costo.\nLos reembolsos tardan de 5 a 10 días hábiles.",
      acciones: [{ label: "Ver la política completa", href: "legal.html#cancelacion" }],
    },
    {
      id: "recompensas",
      claves: ["recompensa", "recompensas", "puntos", "minutos", "hora gratis", "horas gratis", "premio", "beneficio", "acumular"],
      texto:
        "Cada reserva completada te suma **5 minutos**. Cuando juntas **60 minutos**, tu siguiente hora de cancha es **gratis** en los complejos participantes. Los minutos no se transfieren ni se cambian por dinero.",
      acciones: [{ label: "Calcular mis horas gratis", href: J("recompensas") }],
    },
    {
      id: "precio-jugador",
      para: "jugadores",
      claves: ["precio", "precios", "costo", "cuesta", "costaria", "cuanto vale", "gratis", "plan", "planes", "anuncios", "sin anuncios", "suscripcion", "mensualidad"],
      texto:
        "**Descargar la app es gratis.** Al reservar pagas tu cancha: el precio lo define cada complejo y en la app los puedes comparar.\nSi prefieres usar la app **sin anuncios**, hay un plan de **$5 al mes** que cancelas cuando quieras.",
      acciones: [{ label: "Ver los planes", href: J("planes") }],
      sigue: ["¿Cómo funcionan las recompensas?", "Tengo un complejo"],
    },
    {
      id: "descargar",
      claves: ["descargar", "descargo", "app", "aplicacion", "android", "iphone", "ios", "play store", "google play", "app store", "instalar", "celular"],
      texto:
        "La app de Book & Play está para **Android y iOS**, y descargarla es gratis. Los jugadores reservan desde la app; el portal web es el panel donde los complejos administran sus canchas.",
      acciones: [{ label: "Ir a las descargas", href: J("app") }],
    },
    {
      id: "ciudades",
      claves: ["ciudad", "ciudades", "donde", "zona", "cobertura", "san pedro", "sps", "choloma", "villanueva", "la lima", "progreso", "tegucigalpa", "tegus", "puerto cortes", "ceiba", "honduras", "cerca"],
      texto:
        "Estamos en **San Pedro Sula** y su zona metropolitana: **Choloma, Villanueva, La Lima y El Progreso**. Pronto llegaremos a Puerto Cortés y Tegucigalpa.",
      acciones: [{ label: "Ver el mapa", href: J("cobertura") }],
    },
    {
      id: "deportes",
      claves: ["deporte", "deportes", "futbol", "padel", "futbol 5", "futbol 7", "fut", "basket", "baloncesto", "voleibol", "tenis"],
      texto: "Por ahora puedes reservar **fútbol 5, fútbol 7 y pádel**. Estamos evaluando sumar más deportes.",
    },
    {
      id: "equipo",
      para: "jugadores",
      claves: ["compartir", "comparto", "mi equipo", "amigos", "grupo", "invitar", "mae", "maes", "chamusca"],
      texto: "Cuando reservas, puedes **enviar la reserva a tu grupo** por WhatsApp o redes para que nadie se pierda el partido. ⚽",
    },
    {
      id: "calificaciones",
      claves: ["calificar", "calificacion", "resena", "resenas", "opinion", "opiniones", "estrellas", "comentarios"],
      texto: () =>
        esJugador
          ? "En la app ves las **calificaciones y opiniones** de otros jugadores, y después de cada partido tú también puedes calificar la cancha."
          : "Los jugadores califican tu complejo después de cada partido. Las buenas calificaciones te ayudan a aparecer mejor en las búsquedas.",
    },

    // ----- Complejos -----
    {
      id: "precio-complejo",
      para: "complejos",
      claves: ["precio", "precios", "costo", "cuesta", "cuanto vale", "cuanto cobran", "cobrarian", "costaria", "cuanto pago", "comision", "plan", "planes", "basico", "premium", "mensualidad", "tarifa", "afiliar cuesta"],
      texto:
        "Afiliar tu complejo **no tiene costo**:\n• **Plan Básico — $0 al mes:** solo una comisión del **10%** por reserva completada (**7% el primer año**).\n• **Plan Premium — $15 al mes:** dashboard con estadísticas e IA, notificaciones, posición destacada y reportes.\nAdemás, el Premium va bonificado durante tus primeros meses.",
      acciones: [{ label: "Ver precios", href: C("precios") }, { label: "Calcular mi ganancia", href: C("calculadora") }],
      sigue: ["¿Cómo me afilio?", "Quiero una demo"],
    },
    {
      id: "afiliacion",
      claves: ["afiliar", "afilio", "afiliacion", "registrar mi complejo", "inscribir", "unirme", "sumar mi complejo", "tengo un complejo", "tengo una cancha", "soy dueno", "mi complejo", "como empiezo", "requisitos", "visita"],
      texto:
        "Afiliarte es sencillo y te acompañamos en persona:\n• Nos escribes o pides una demo.\n• Te visitamos en tu complejo y registramos tus canchas, horarios, precios e imágenes.\n• Te capacitamos en el panel.\n• Tu complejo queda visible para los jugadores **desde el primer día**.",
      acciones: [{ label: "Pedir una demo", href: C("contacto") }, { label: "Ver los pasos", href: C("como-funciona") }],
    },
    {
      id: "demo",
      claves: ["demo", "demostracion", "probar", "prueba", "cita", "reunion", "agendar demo", "quiero verlo"],
      texto: "¡Con gusto te la mostramos! Déjanos tus datos en el formulario y te escribimos para **agendar la demo** en tu complejo.",
      acciones: [{ label: "Ir al formulario", href: C("contacto") }],
    },
    {
      id: "panel",
      claves: ["panel", "dashboard", "estadistica", "estadisticas", "ia", "inteligencia artificial", "reporte", "reportes", "datos", "ocupacion", "horas pico", "sugerencias"],
      texto:
        "El **panel** te muestra la ocupación por cancha, día y hora, tus ingresos por anticipos y tus clientes frecuentes. La **inteligencia artificial** te avisa qué horarios están flojos y te sugiere promociones para llenarlos.",
      acciones: [{ label: "Ver el panel", href: C("panel") }],
    },
    {
      id: "torneos",
      claves: ["torneo", "torneos", "liga", "ligas", "campeonato", "copa", "llaves", "eliminatoria", "inscripciones"],
      texto:
        "Con Book & Play puedes **organizar torneos y ligas** de fútbol o pádel: los publicas en la app, cobras las inscripciones en línea y el sistema arma el calendario, las llaves y la tabla de posiciones.",
      acciones: [{ label: "Ver torneos", href: C("torneos") }],
    },
    {
      id: "ganancia",
      claves: ["ganar", "ganancia", "ingresos", "cuanto voy a ganar", "rentable", "vale la pena", "roi", "calculadora", "conviene"],
      texto:
        "Depende de tus horarios vacíos y de cuántos equipos no llegan. Con la **calculadora** lo ves en segundos: por ejemplo, con L 900 la hora, 4 horarios vacíos y 2 ausencias por semana, podrías recuperar unos **L 16,488 al mes** después de la comisión.",
      acciones: [{ label: "Usar la calculadora", href: C("calculadora") }],
    },
    {
      id: "tecnico",
      claves: ["dificil", "tecnologia", "computadora", "capacitacion", "no se usar", "conocimientos", "complicado", "aprender"],
      texto: "No necesitas conocimientos técnicos. Nuestro equipo **configura todo contigo y te capacita**. El panel funciona desde cualquier computadora o teléfono.",
    },
    {
      id: "ausencias",
      claves: ["no llegan", "no llego", "ausencia", "ausencias", "plantones", "reservas falsas", "dejan plantado", "no se presentan"],
      texto:
        "Para eso está el **anticipo obligatorio del 50%**: cada reserva llega pagada a la mitad, así que se acaban las reservas falsas y, si un equipo no llega, el turno ya te dejó ingreso.",
    },

    // ----- Contacto -----
    {
      id: "humano",
      claves: ["persona", "humano", "asesor", "agente", "alguien", "contacto", "contactar", "telefono", "numero", "whatsapp", "correo", "email", "soporte", "llamar", "hablar con"],
      texto: () =>
        `Claro, te paso con el equipo de Book & Play. Escríbenos por **WhatsApp** o al correo **${cfg.email || "bookandplayinfo@gmail.com"}**.`,
      acciones: () => [
        { label: "Escribir por WhatsApp", href: waUrl((cfg.whatsappMensaje || {})[audience] || "Hola, quiero información sobre Book & Play."), externo: true },
        { label: "Enviar un correo", href: `mailto:${cfg.email || "bookandplayinfo@gmail.com"}`, externo: true },
      ],
    },
  ];

  const INICIO = {
    jugadores: ["¿Cómo reservo?", "¿Por qué el 50% de anticipo?", "Recompensas", "¿En qué ciudades están?", HUMANO.label],
    complejos: ["¿Cuánto cuesta?", "¿Cómo me afilio?", "Quiero una demo", "Torneos", HUMANO.label],
  };
  const BIENVENIDA = esJugador
    ? "¡Hola! Soy **Bookito** ⚽, el asistente de Book & Play. Pregúntame lo que quieras sobre reservar canchas."
    : "¡Hola! Soy **Bookito** ⚽, el asistente de Book & Play. Pregúntame lo que quieras sobre afiliar tu complejo.";

  /* ------------------------------ Motor ------------------------------ */
  const normalizar = (s) =>
    " " +
    String(s)
      .toLowerCase()
      .normalize("NFD")
      .replace(/[̀-ͯ]/g, "")
      .replace(/[^a-z0-9% ]+/g, " ")
      .replace(/\s+/g, " ")
      .trim() +
    " ";
  const valor = (v) => (typeof v === "function" ? v() : v);

  // Cada clave suma según su largo; las claves cortas tienen que coincidir como palabra completa.
  // Los temas del otro público valen menos, para que "precio" responda según la página.
  TEMAS.forEach((t) => (t._claves = t.claves.map((k) => normalizar(k).trim())));
  function buscarTema(pregunta) {
    const q = normalizar(pregunta);
    let mejor = null;
    let puntos = 0;
    for (const t of TEMAS) {
      let p = 0;
      for (const k of t._claves) {
        const hit = k.length <= 4 ? q.includes(` ${k} `) : q.includes(k);
        if (hit) p += k.split(" ").length * 2 + k.length / 10;
      }
      if (t.para && t.para !== audience) p *= 0.6;
      if (p > puntos) {
        puntos = p;
        mejor = t;
      }
    }
    return mejor;
  }

  function responder(pregunta) {
    const t = buscarTema(pregunta);
    if (!t) {
      return {
        texto:
          "Mmm, esa todavía no me la sé. 🤔 Puedo ayudarte con reservas, anticipo, cancelaciones, recompensas, precios, ciudades o torneos.\nSi quieres, le paso tu pregunta al equipo por WhatsApp.",
        acciones: [{ label: "Preguntar por WhatsApp", href: waUrl(`Hola, tengo una pregunta: ${pregunta}`), externo: true }],
        sigue: INICIO[audience].slice(0, 3),
      };
    }
    const extra = [];
    if (t.para === "complejos" && esJugador) extra.push({ label: "Ver la página para complejos", href: "complejos.html" });
    if (t.para === "jugadores" && !esJugador) extra.push({ label: "Ver la página para jugadores", href: "index.html" });
    return {
      texto: valor(t.texto),
      acciones: (valor(t.acciones) || []).concat(extra),
      sigue: valor(t.sigue) || (t.id === "humano" ? [] : [HUMANO.label]),
    };
  }

  /* --------------------------- Ilustración --------------------------- */
  // Pelota verde con parches oscuros y cara. Colores desde las variables del tema.
  const pent = (cx, cy, r, rot = -90) =>
    Array.from({ length: 5 }, (_, i) => {
      const a = ((rot + i * 72) * Math.PI) / 180;
      return `${(cx + r * Math.cos(a)).toFixed(1)},${(cy + r * Math.sin(a)).toFixed(1)}`;
    }).join(" ");
  const bookitoSVG = () => `
    <svg class="bk-ball" viewBox="0 0 64 64" aria-hidden="true" focusable="false">
      <circle class="bk-ball__body" cx="32" cy="32" r="29"/>
      <g class="bk-ball__patch">
        <polygon points="${pent(32, 9.5, 6)}"/>
        <polygon points="${pent(10.5, 25, 5.2, -54)}"/>
        <polygon points="${pent(53.5, 25, 5.2, -126)}"/>
        <polygon points="${pent(18.5, 50.5, 5, 18)}"/>
        <polygon points="${pent(45.5, 50.5, 5, 162)}"/>
      </g>
      <ellipse class="bk-ball__shine" cx="21" cy="16" rx="6" ry="3" transform="rotate(-32 21 16)"/>
      <g class="bk-ball__cheeks"><ellipse cx="17.5" cy="38" rx="3.6" ry="2.2"/><ellipse cx="46.5" cy="38" rx="3.6" ry="2.2"/></g>
      <g class="bk-ball__eyes">
        <ellipse class="bk-ball__eye" cx="24" cy="29.5" rx="5.4" ry="6.4"/>
        <ellipse class="bk-ball__eye" cx="40" cy="29.5" rx="5.4" ry="6.4"/>
        <circle class="bk-ball__pupil" cx="25" cy="30.5" r="3"/>
        <circle class="bk-ball__pupil" cx="41" cy="30.5" r="3"/>
        <circle class="bk-ball__spark" cx="26.2" cy="29.2" r="1.1"/>
        <circle class="bk-ball__spark" cx="42.2" cy="29.2" r="1.1"/>
      </g>
      <path class="bk-ball__mouth" d="M25.5 39.5 Q32 46 38.5 39.5"/>
    </svg>`;

  /* ------------------------------ Interfaz ------------------------------ */
  const el = (tag, attrs = {}, html) => {
    const n = document.createElement(tag);
    for (const [k, v] of Object.entries(attrs)) n.setAttribute(k, v);
    if (html != null) n.innerHTML = html;
    return n;
  };
  const escapar = (s) => s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
  // Texto → HTML seguro: **negrita**, líneas "• " como lista y el resto como párrafos
  function formatear(texto) {
    const lineas = escapar(texto).replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>").split("\n");
    let html = "";
    let enLista = false;
    for (let l of lineas) {
      l = l.replace(/^\s*[-*]\s+/, "• "); // listas con guion o asterisco (como escribe la IA)
      if (l.startsWith("• ")) {
        if (!enLista) html += "<ul>";
        enLista = true;
        html += `<li>${l.slice(2)}</li>`;
      } else {
        if (enLista) html += "</ul>";
        enLista = false;
        if (l.trim()) html += `<p>${l}</p>`;
      }
    }
    return html + (enLista ? "</ul>" : "");
  }

  const root = el("div", { class: "bookito" });
  root.innerHTML = `
    <div class="bookito__teaser" hidden>
      <button class="bookito__teaser-close" type="button" aria-label="Cerrar mensaje">×</button>
      <button class="bookito__teaser-open" type="button">¡Hola! Soy <strong>Bookito</strong>. ¿Te ayudo con algo?</button>
    </div>
    <button class="bookito__launcher" type="button" aria-expanded="false" aria-controls="bookito-panel" aria-label="Abrir el chat con Bookito, el asistente virtual">
      ${bookitoSVG()}
    </button>
    <section class="bookito__panel" id="bookito-panel" role="dialog" aria-modal="false" aria-labelledby="bookito-title" hidden>
      <header class="bookito__head">
        <span class="bookito__avatar">${bookitoSVG()}</span>
        <div>
          <h2 id="bookito-title">Bookito</h2>
          <p><span class="bookito__dot"></span> ${API ? "Asistente con IA" : "Asistente virtual"} · en línea</p>
        </div>
        <button class="bookito__close" type="button" aria-label="Cerrar el chat">
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M18 6 6 18M6 6l12 12"/></svg>
        </button>
      </header>
      <div class="bookito__log" role="log" aria-live="polite" aria-relevant="additions"></div>
      <div class="bookito__chips"></div>
      <form class="bookito__form" autocomplete="off">
        <label class="bookito__sr" for="bookito-input">Escribe tu pregunta</label>
        <input id="bookito-input" type="text" maxlength="300" placeholder="Escribe tu pregunta…">
        <button type="submit" aria-label="Enviar">
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M13 5l7 7-7 7"/></svg>
        </button>
      </form>
    </section>`;
  document.body.appendChild(root);
  document.body.classList.add("has-bookito");

  const launcher = root.querySelector(".bookito__launcher");
  const panel = root.querySelector(".bookito__panel");
  const log = root.querySelector(".bookito__log");
  const chips = root.querySelector(".bookito__chips");
  const form = root.querySelector(".bookito__form");
  const input = root.querySelector("#bookito-input");
  const teaser = root.querySelector(".bookito__teaser");

  // La conversación se guarda solo en esta pestaña, para que siga al cambiar de página
  const KEY = "bookito-chat";
  const historial = [];
  const guardar = () => {
    try { sessionStorage.setItem(KEY, JSON.stringify(historial.slice(-40))); } catch (e) {}
  };
  const leer = () => {
    try { return JSON.parse(sessionStorage.getItem(KEY) || "[]"); } catch (e) { return []; }
  };

  const scrollAbajo = () => (log.scrollTop = log.scrollHeight);

  function burbuja(quien, texto, acciones = []) {
    const msg = el("div", { class: `bk-msg bk-msg--${quien}` });
    if (quien === "bot") msg.appendChild(el("span", { class: "bk-msg__avatar" }, bookitoSVG()));
    const cuerpo = el("div", { class: "bk-msg__body" });
    if (quien === "bot") cuerpo.innerHTML = formatear(texto);
    else cuerpo.textContent = texto;
    msg.appendChild(cuerpo);
    if (acciones.length) {
      const fila = el("div", { class: "bk-msg__actions" });
      acciones.forEach((a) => {
        const link = el("a", { class: "bk-action", href: sinPagina(a.href) });
        if (a.externo) {
          link.target = "_blank";
          link.rel = "noopener";
        }
        link.textContent = a.label;
        // Enlaces a la misma página: cerrar el chat en celular para ver la sección
        link.addEventListener("click", () => {
          if (!a.externo && window.matchMedia("(max-width: 560px)").matches) cerrar();
        });
        fila.appendChild(link);
      });
      cuerpo.appendChild(fila);
    }
    log.appendChild(msg);
    scrollAbajo();
    return msg;
  }

  function sugerencias(lista) {
    chips.innerHTML = "";
    lista.forEach((texto) => {
      const b = el("button", { type: "button", class: "bk-chip" });
      b.textContent = texto;
      b.addEventListener("click", () => preguntar(texto));
      chips.appendChild(b);
    });
  }

  let ocupado = false;
  function preguntar(texto) {
    texto = texto.trim();
    if (!texto || ocupado) return;
    ocupado = true;
    burbuja("user", texto);
    historial.push({ quien: "user", texto });
    chips.innerHTML = "";

    const local = responder(texto);
    const escribiendo = el("div", { class: "bk-msg bk-msg--bot bk-msg--typing", "aria-hidden": "true" });
    escribiendo.innerHTML = `<span class="bk-msg__avatar">${bookitoSVG()}</span><div class="bk-msg__body"><i></i><i></i><i></i></div>`;
    log.appendChild(escribiendo);
    scrollAbajo();

    const mostrar = (r) => {
      escribiendo.remove();
      burbuja("bot", r.texto, r.acciones);
      historial.push({ quien: "bot", texto: r.texto, acciones: r.acciones.map((a) => Object.assign({}, a, { href: conPagina(a.href) })) });
      sugerencias(r.sigue || []);
      scrollAbajo(); // otra vez: las sugerencias achican el área de mensajes
      guardar();
      ocupado = false;
    };

    if (API) {
      // Con IA: el texto lo escribe el modelo; los botones salen del tema reconocido localmente.
      // Si la IA no responde a tiempo (o se acabó la cuota), se usa la respuesta local.
      preguntarIA().then((reply) => {
        if (reply) mostrar({ texto: reply, acciones: buscarTema(texto) ? local.acciones : [], sigue: local.sigue });
        else mostrar(local);
      });
    } else {
      // Sin IA: pausa de "pensando" proporcional al largo de la respuesta
      const espera = reduceMotion ? 150 : Math.min(500 + local.texto.length * 6, 1600);
      setTimeout(() => mostrar(local), espera);
    }
  }

  // Envía las últimas preguntas y respuestas al Worker de Cloudflare (ver cloudflare/bookito-ia)
  async function preguntarIA() {
    const messages = historial.slice(-8).map((m) => ({ role: m.quien === "user" ? "user" : "assistant", content: m.texto }));
    const ctrl = new AbortController();
    const reloj = setTimeout(() => ctrl.abort(), 15000);
    try {
      const res = await fetch(API, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ audience, messages }),
        signal: ctrl.signal,
      });
      if (!res.ok) return null;
      const data = await res.json();
      return typeof data.reply === "string" && data.reply.trim() ? data.reply.trim() : null;
    } catch (e) {
      return null;
    } finally {
      clearTimeout(reloj);
    }
  }

  /* ---------------------------- Abrir / cerrar ---------------------------- */
  let iniciado = false;
  function abrir() {
    panel.hidden = false;
    root.classList.add("is-open");
    document.body.classList.add("bookito-open");
    launcher.setAttribute("aria-expanded", "true");
    ocultarTeaser(true);
    if (!iniciado) {
      iniciado = true;
      const previo = leer();
      if (previo.length) {
        previo.forEach((m) => {
          burbuja(m.quien, m.texto, m.acciones || []);
          historial.push(m);
        });
        sugerencias(INICIO[audience]);
      } else {
        burbuja("bot", BIENVENIDA);
        historial.push({ quien: "bot", texto: BIENVENIDA });
        sugerencias(INICIO[audience]);
      }
    }
    scrollAbajo();
    if (window.matchMedia("(min-width: 561px)").matches) input.focus();
  }
  function cerrar() {
    panel.hidden = true;
    root.classList.remove("is-open");
    document.body.classList.remove("bookito-open");
    launcher.setAttribute("aria-expanded", "false");
  }

  launcher.addEventListener("click", () => (panel.hidden ? abrir() : cerrar()));
  root.querySelector(".bookito__close").addEventListener("click", () => {
    cerrar();
    launcher.focus();
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && !panel.hidden) {
      cerrar();
      launcher.focus();
    }
  });
  form.addEventListener("submit", (e) => {
    e.preventDefault();
    preguntar(input.value);
    input.value = "";
  });

  /* ---------------------- Saludo flotante (una vez) ---------------------- */
  const TEASER_KEY = "bookito-saludo";
  function ocultarTeaser(recordar) {
    teaser.hidden = true;
    if (recordar) {
      try { sessionStorage.setItem(TEASER_KEY, "1"); } catch (e) {}
    }
  }
  let yaSaludo = false;
  try { yaSaludo = sessionStorage.getItem(TEASER_KEY) === "1"; } catch (e) {}
  if (!yaSaludo) {
    setTimeout(() => {
      if (panel.hidden) teaser.hidden = false;
    }, 5000);
  }
  teaser.querySelector(".bookito__teaser-close").addEventListener("click", () => ocultarTeaser(true));
  teaser.querySelector(".bookito__teaser-open").addEventListener("click", abrir);

  // API mínima para pruebas o para abrir el chat desde un botón: BookitoChat.abrir()
  window.BookitoChat = { abrir, cerrar, preguntar, responder };
})();
