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
  // Pegá aquí la URL de un servicio que reciba formularios por POST en JSON,
  // por ejemplo un formulario de Formspree ("https://formspree.io/f/xxxxxxx").
  // Si queda vacío (o el envío falla), los formularios abren WhatsApp con el mensaje listo.
  formEndpoint: "",
};
