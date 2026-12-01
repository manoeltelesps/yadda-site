// Seletor PT | EN. As opções são links para a mesma página no outro idioma, então funcionam sem JavaScript.
// Aqui entram só a bolinha que desliza antes da troca e o arrasto, como no tema.
(function () {
  "use strict";

  var atual = document.documentElement.lang.indexOf("en") === 0 ? "en" : "pt";
  var reduzir = matchMedia("(prefers-reduced-motion: reduce)");
  var grupos = document.querySelectorAll(".idioma");

  function pintar(idioma) {
    grupos.forEach(function (g) {
      g.dataset.ativo = idioma;
      g.style.removeProperty("--tema-arrasto");
    });
  }

  function trocar(idioma, link) {
    pintar(idioma);
    if (idioma === atual) return;
    setTimeout(function () { location.href = link.href; }, reduzir.matches ? 0 : 220);
  }

  grupos.forEach(function (g) {
    var bolinha = g.querySelector(".tema__bolinha");
    var arrasto = null;
    var ignorarClique = false;
    function curso() { return Math.max(0, g.clientWidth - bolinha.offsetWidth - 6); }

    g.querySelectorAll("[data-idioma]").forEach(function (link) {
      link.addEventListener("click", function (e) {
        // Abrir em nova aba ou janela continua com o navegador.
        if (!ignorarClique && (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey)) return;
        e.preventDefault();
        if (ignorarClique) { ignorarClique = false; return; }
        trocar(link.dataset.idioma, link);
      });
    });

    g.addEventListener("pointerdown", function (e) {
      if (e.button !== 0 || e.pointerType === "touch") return;
      arrasto = { id: e.pointerId, x0: e.clientX, base: atual === "en" ? curso() : 0, moveu: false };
    });
    g.addEventListener("pointermove", function (e) {
      if (!arrasto || arrasto.id !== e.pointerId) return;
      var delta = e.clientX - arrasto.x0;
      if (!arrasto.moveu && Math.abs(delta) < 3) return;
      if (!arrasto.moveu) { arrasto.moveu = true; g.setPointerCapture(e.pointerId); g.classList.add("tema--arrastando"); }
      g.style.setProperty("--tema-arrasto", Math.max(0, Math.min(curso(), arrasto.base + delta)) + "px");
    });
    function soltar(e) {
      if (!arrasto || arrasto.id !== e.pointerId) return;
      var a = arrasto;
      arrasto = null;
      g.classList.remove("tema--arrastando");
      if (!a.moveu) return;
      ignorarClique = true;
      setTimeout(function () { ignorarClique = false; }, 0);
      if (e.type === "pointercancel") { pintar(atual); return; }
      var x = parseFloat(g.style.getPropertyValue("--tema-arrasto")) || 0;
      var novo = x >= curso() / 2 ? "en" : "pt";
      trocar(novo, g.querySelector('[data-idioma="' + novo + '"]'));
    }
    g.addEventListener("pointerup", soltar);
    g.addEventListener("pointercancel", soltar);
  });

  // Ao voltar pelo navegador, a página pode vir da memória com a bolinha no outro idioma.
  window.addEventListener("pageshow", function () { pintar(atual); });
})();
