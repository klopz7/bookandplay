/* =====================================================================
   Book & Play — interacciones del sitio
   ===================================================================== */
(function () {
  "use strict";

  const cfg = window.SITE_CONFIG || {};
  const $ = (sel, ctx = document) => ctx.querySelector(sel);
  const $$ = (sel, ctx = document) => Array.from(ctx.querySelectorAll(sel));

  const waUrl = (text) => `https://wa.me/${cfg.whatsapp}?text=${encodeURIComponent(text)}`;

  /* ---------- Enlaces de contacto (WhatsApp / email) ---------- */
  // Página actual: <body data-audience="jugadores|complejos">
  const audience = document.body.dataset.audience || "jugadores";
  const msg = cfg.whatsappMensaje;
  const waMessage = (typeof msg === "object" ? msg[audience] : msg) || "Hola, quiero información sobre Book & Play.";

  $$("[data-wa-link]").forEach((a) => {
    a.href = waUrl(waMessage);
    a.target = "_blank";
    a.rel = "noopener";
  });
  $$("[data-email-link]").forEach((a) => (a.href = `mailto:${cfg.email}`));
  $$("[data-email-text]").forEach((el) => (el.textContent = cfg.email));
  $$("[data-year]").forEach((el) => (el.textContent = new Date().getFullYear()));

  /* ---------- Header: sombra al hacer scroll ---------- */
  const header = $("[data-header]");
  const onScroll = () => header && header.classList.toggle("is-scrolled", window.scrollY > 8);
  onScroll();
  window.addEventListener("scroll", onScroll, { passive: true });

  /* ---------- Menú móvil ---------- */
  const toggle = $("[data-nav-toggle]");
  const nav = $("#nav");
  if (toggle && nav) {
    const setOpen = (open) => {
      nav.classList.toggle("is-open", open);
      toggle.setAttribute("aria-expanded", String(open));
      toggle.setAttribute("aria-label", open ? "Cerrar menú" : "Abrir menú");
      toggle.querySelector("use")?.setAttribute("href", open ? "#i-x" : "#i-menu");
      document.body.classList.toggle("nav-open", open);
    };
    toggle.addEventListener("click", () => setOpen(!nav.classList.contains("is-open")));
    $$("a", nav).forEach((a) => a.addEventListener("click", () => setOpen(false)));
    document.addEventListener("keydown", (e) => e.key === "Escape" && setOpen(false));
  }

  /* ---------- Tabs accesibles (dueños / jugadores) ---------- */
  $$("[data-tabs]").forEach((wrap) => {
    const tabs = $$('[role="tab"]', wrap);
    const select = (tab) => {
      tabs.forEach((t) => {
        const on = t === tab;
        t.setAttribute("aria-selected", String(on));
        t.tabIndex = on ? 0 : -1;
        const panel = document.getElementById(t.getAttribute("aria-controls"));
        if (panel) panel.hidden = !on;
      });
    };
    tabs.forEach((tab, i) => {
      tab.addEventListener("click", () => select(tab));
      tab.addEventListener("keydown", (e) => {
        if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
        const next = tabs[(i + (e.key === "ArrowRight" ? 1 : -1) + tabs.length) % tabs.length];
        next.focus();
        select(next);
      });
    });
  });

  /* ---------- Calculadora de recompensas ---------- */
  const calc = $("[data-rewards]");
  if (calc) {
    const MIN_POR_RESERVA = 5;
    const MIN_HORA_GRATIS = 60;
    const input = $('[data-input="reservas"]', calc);
    const ring = $("[data-ring]");
    const out = (name) => $$(`[data-out="${name}"]`);

    const update = () => {
      const reservas = Number(input.value);
      const minMes = reservas * MIN_POR_RESERVA;
      const horasAnio = Math.floor((minMes * 12) / MIN_HORA_GRATIS);
      const progreso = Math.min(minMes, MIN_HORA_GRATIS);

      out("reservas").forEach((el) => (el.textContent = reservas));
      out("minutos").forEach((el) => (el.textContent = minMes));
      out("horas").forEach((el) => (el.textContent = horasAnio));
      out("ring-min").forEach((el) => (el.textContent = progreso));
      if (ring) ring.style.setProperty("--p", Math.round((progreso / MIN_HORA_GRATIS) * 100));
      input.style.setProperty("--fill", `${((reservas - input.min) / (input.max - input.min)) * 100}%`);
    };
    input.addEventListener("input", update);
    update();
  }

  /* ---------- Redes sociales y tiendas de apps (enlaces desde config.js) ----------
     Si un enlace está vacío, el ícono se sigue viendo pero no es clickeable. */
  const setExternal = (a, url) => {
    url = (url || "").trim();
    if (url) {
      a.href = url;
      a.target = "_blank";
      a.rel = "noopener";
    } else {
      a.removeAttribute("href");
      a.setAttribute("aria-disabled", "true");
    }
  };
  const redes = cfg.redes || {};
  const tiendas = cfg.tiendas || {};
  $$("[data-social]").forEach((a) => setExternal(a, redes[a.dataset.social]));
  $$("[data-store]").forEach((a) => setExternal(a, tiendas[a.dataset.store]));

  /* ---------- Calculadora de ganancia para complejos ---------- */
  const roi = $("[data-roi]");
  if (roi) {
    const SEMANAS = 4;
    const ANTICIPO = 0.5;
    const lps = (n) => "L " + Math.round(n).toLocaleString("en-US");
    const ranges = $$('input[type="range"]', roi);
    const val = (name) => Number($(`[data-input="${name}"]`, roi).value);
    const out = (name, text) => $$(`[data-out="${name}"]`, roi).forEach((el) => (el.textContent = text));

    const update = () => {
      const precio = val("precio");
      const vacios = val("vacios");
      const ausencias = val("ausencias");
      const comision = Number($('[data-input="comision"]:checked', roi).value);

      // Horario vacío que se llena: la hora completa. Equipo que no llega: el anticipo del 50%.
      const ingreso = vacios * SEMANAS * precio + ausencias * SEMANAS * precio * ANTICIPO;
      const cobro = (vacios + ausencias) * SEMANAS * precio * comision;

      out("precio", lps(precio));
      out("vacios", vacios);
      out("ausencias", ausencias);
      out("ingreso", lps(ingreso));
      out("comision-monto", lps(cobro));
      out("neto", lps(ingreso - cobro));
      ranges.forEach((r) => r.style.setProperty("--fill", `${((r.value - r.min) / (r.max - r.min)) * 100}%`));
    };
    $$("input", roi).forEach((i) => i.addEventListener("input", update));
    update();
  }

  /* ---------- Botones de plan → preseleccionan el plan en el formulario ---------- */
  const demoForm = $('[data-lead-form="demo"]');
  $$("[data-plan]").forEach((btn) =>
    btn.addEventListener("click", () => {
      if (demoForm && demoForm.plan) demoForm.plan.value = btn.dataset.plan;
    })
  );

  /* ---------- Formularios (solicitud de demo de complejos) ----------
     Con cfg.formEndpoint: se guardan enviándolos por POST a ese servicio.
     Sin endpoint (o si el envío falla): se abre WhatsApp con el mensaje listo. */
  const LEADS = {
    demo: {
      titulo: "Hola, quiero solicitar una demo de Book & Play para mi complejo.",
      campos: { nombre: "Nombre", telefono: "Teléfono", complejo: "Complejo", rol: "Rol", ciudad: "Ciudad", plan: "Plan de interés", mensaje: "Mensaje" },
    },
  };
  const endpoint = (cfg.formEndpoint || "").trim();

  $$("[data-lead-form]").forEach((form) => {
    const tipo = LEADS[form.dataset.leadForm];
    const error = $("[data-form-error]", form);
    const ok = $("[data-form-ok]", form);
    const button = $("[data-submit-label]", form);
    if (endpoint && button) button.lastChild.textContent = " Enviar";

    form.addEventListener("submit", async (e) => {
      e.preventDefault();
      const required = $$("[required]", form);
      let valid = true;
      required.forEach((field) => {
        const filled = field.value.trim() !== "";
        field.closest(".field").classList.toggle("is-invalid", !filled);
        if (!filled) valid = false;
      });
      error.hidden = valid;
      ok.hidden = true;
      if (!valid) {
        required.find((f) => !f.value.trim()).focus();
        return;
      }

      const datos = Object.fromEntries(new FormData(form));
      const lineas = [tipo.titulo].concat(
        Object.entries(tipo.campos)
          .filter(([k]) => datos[k] && String(datos[k]).trim())
          .map(([k, etiqueta]) => `• ${etiqueta}: ${datos[k]}`)
      );

      if (endpoint) {
        button.disabled = true;
        try {
          const res = await fetch(endpoint, {
            method: "POST",
            headers: { "Content-Type": "application/json", Accept: "application/json" },
            body: JSON.stringify(Object.assign({ formulario: form.dataset.leadForm, pagina: audience }, datos)),
          });
          if (!res.ok) throw new Error(String(res.status));
          form.reset();
          ok.hidden = false;
          return;
        } catch (err) {
          // Si el servicio no responde, no se pierde el contacto: seguimos por WhatsApp.
        } finally {
          button.disabled = false;
        }
      }
      window.open(waUrl(lineas.join("\n")), "_blank", "noopener");
    });

    $$("input, select, textarea", form).forEach((f) =>
      f.addEventListener("input", () => f.closest(".field")?.classList.remove("is-invalid"))
    );
  });

  /* ---------- Videos: botón grande de reproducir sobre la portada ---------- */
  $$("[data-video]").forEach((wrap) => {
    const video = $("video", wrap);
    const btn = $(".video__play", wrap);
    if (!video || !btn) return;
    video.controls = false; // los controles aparecen al darle play
    const start = () => {
      wrap.classList.add("is-playing");
      video.controls = true;
    };
    btn.addEventListener("click", () => {
      start();
      video.play().catch(() => {});
    });
    video.addEventListener("play", start);
  });

  /* ---------- Animación de aparición al hacer scroll ---------- */
  const reveals = $$(".reveal");
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (!("IntersectionObserver" in window) || reduceMotion) {
    reveals.forEach((el) => el.classList.add("is-visible"));
  } else {
    const io = new IntersectionObserver(
      (entries) =>
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            io.unobserve(entry.target);
          }
        }),
      { threshold: 0.15, rootMargin: "0px 0px -40px 0px" }
    );
    reveals.forEach((el) => io.observe(el));
  }
})();
