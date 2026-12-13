// Número de WhatsApp (formato internacional, solo dígitos, ej. 13055551234)
var WA_NUMBER = "13238096325";
// ID de Google Analytics 4 (ej. G-XXXXXXXXXX). Vacío = sin analytics.
var GA_ID = "G-V4F770NDJY";

(function(){
  // Google Analytics 4
  if (GA_ID) {
    var s = document.createElement("script");
    s.async = true;
    s.src = "https://www.googletagmanager.com/gtag/js?id=" + GA_ID;
    document.head.appendChild(s);
    window.dataLayer = window.dataLayer || [];
    window.gtag = function(){ dataLayer.push(arguments); };
    gtag("js", new Date());
    gtag("config", GA_ID);
  }

  // Botones de WhatsApp
  var en = (document.documentElement.lang || "").indexOf("en") === 0;
  var msg = encodeURIComponent(en ? "Hi, I'd like information about care for my family member in Cuba." : "Hola, quiero información sobre el cuidado para mi familiar en Cuba.");
  var links = document.querySelectorAll("[data-wa]");
  for (var i = 0; i < links.length; i++) {
    var custom = links[i].getAttribute("data-wa");
    var text = custom ? encodeURIComponent(custom) : msg;
    links[i].href = WA_NUMBER ? "https://wa.me/" + WA_NUMBER + "?text=" + text : "#contacto";
    if (WA_NUMBER) { links[i].target = "_blank"; links[i].rel = "noopener"; }
    links[i].addEventListener("click", function(){
      // Cada clic en WhatsApp cuenta como lead
      if (window.gtag) gtag("event", "whatsapp_click", { page_path: location.pathname, link_text: (this.textContent || "").trim().slice(0, 60) });
    });
  }

  var y = document.getElementById("year");
  if (y) y.textContent = new Date().getFullYear();
})();
