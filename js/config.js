/* =====================================================================
   Datos de contacto del sitio — editá aquí y se actualizan en toda la página.
   ===================================================================== */
window.SITE_CONFIG = {
  // Número de WhatsApp: solo dígitos, con código de país (504 = Honduras)
  whatsapp: "50494320741",
  // Mensaje que aparece precargado al tocar los botones de WhatsApp, según la página
  whatsappMensaje: {
    jugadores: "Hola, quiero información sobre Book & Play para reservar canchas.",
    complejos: "Hola, quiero información sobre Book & Play para mi complejo deportivo.",
  },
  // Correo de contacto
  email: "bookandplayinfo@gmail.com",

  // Redes sociales: pegá el enlace completo de cada perfil.
  // Mientras una red esté vacía (""), su ícono se ve pero no es clickeable.
  redes: {
    instagram: "",
    facebook: "",
    tiktok: "",
  },

  // Tiendas de aplicaciones: enlace de la app publicada en cada tienda.
  // Mientras estén vacías, las insignias se ven pero no son clickeables.
  tiendas: {
    googleplay: "", // ej: "https://play.google.com/store/apps/details?id=..."
    appstore: "",   // ej: "https://apps.apple.com/hn/app/..."
  },

  // Dónde se guardan los formularios (solicitud de demo de complejos).
  // Pegá aquí la URL de tu formulario de Formspree ("https://formspree.io/f/xxxxxxx").
  // Esta URL es pública por diseño: la protección se configura en Formspree
  // (Restrict to Domain = klopz7.github.io) y con el anti-spam del formulario.
  // Si queda vacío (o el envío falla), los formularios abren WhatsApp con el mensaje listo.
  formEndpoint: "",

  // Opcional: clave de sitio (Site Key) de Cloudflare Turnstile, la verificación "no soy un robot".
  // Es pública; la clave secreta (Secret Key) va SOLO en la configuración de Formspree, nunca aquí.
  // Si queda vacía, el formulario se protege igual con el campo trampa y el tiempo mínimo.
  turnstileSiteKey: "",

  // Bookito con IA: dirección del Worker de Cloudflare (carpeta cloudflare/bookito-ia).
  // Si queda vacío o el Worker falla, Bookito responde con sus respuestas por palabras clave.
  bookitoIA: "https://bookito-ia.bookito-ia.workers.dev/chat",

  // Estadísticas de visitas con Cloudflare Web Analytics (no usa cookies).
  // Pegá aquí el token que da Cloudflare al agregar el sitio en Web Analytics.
  // Es público por diseño. Si queda vacío, no se mide nada.
  analyticsToken: "9ac093a5591b474babad53c4c5e444d6",
};
