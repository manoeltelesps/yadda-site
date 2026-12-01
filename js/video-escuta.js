// Tutorial do Modo Escuta: toca só quando está na tela e pode ser pausado.
// Com "Reduzir movimento", só começa se a pessoa tocar no botão. Sem JavaScript, ficam os controles do navegador.
(function () {
  "use strict";
  var video = document.getElementById("video-escuta");
  var botao = document.querySelector("[data-video-botao]");
  if (!video || !botao || !("IntersectionObserver" in window)) return;

  var ingles = document.documentElement.lang.indexOf("en") === 0;
  var PAUSAR = ingles ? "Pause video" : "Pausar vídeo", TOCAR = ingles ? "Play video" : "Reproduzir vídeo";
  var querTocar = !matchMedia("(prefers-reduced-motion: reduce)").matches;
  var naTela = false;
  video.controls = false;
  video.muted = true;
  botao.hidden = false;

  function pintar() { botao.textContent = querTocar ? PAUSAR : TOCAR; }
  function aplicar() {
    if (!querTocar || !naTela) { video.pause(); return; }
    var p = video.play();
    // O navegador pode bloquear o início automático (ex.: Pouca Energia). Aí o botão oferece reproduzir.
    if (p) p.catch(function (e) {
      if (e.name === "NotAllowedError") { querTocar = false; pintar(); }
    });
  }

  botao.addEventListener("click", function () { querTocar = !querTocar; pintar(); aplicar(); });
  new IntersectionObserver(function (entradas) {
    naTela = entradas[entradas.length - 1].isIntersecting;
    aplicar();
  }, { threshold: 0.1 }).observe(video);
  pintar();
})();
