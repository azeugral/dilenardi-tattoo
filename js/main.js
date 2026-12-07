(function () {
  var d = document, WA = '5519997925400';
  var reduz = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- hero: da pele à obra inteira, com a ficha de museu ----------
     Cada obra abre num close (o rosto da peça) e afasta até inteira em ~1,3 s.
     Ciclo de 5 s. Só transform/opacity. */
  var hero = d.getElementById('inicio');
  var OBRAS_H = [{"n": "tigre", "f": [0.5, 0.42], "z": 2.8, "alt": "Tigre entre flores na coxa, preto e cinza", "ref": ["Tigre entre flores", "Coxa, quase 5 horas na primeira sessão"], "pele": ["Feminina ousada", "Preto e cinza"]}, {"n": "justica", "f": [0.52, 0.38], "z": 2.8, "alt": "Deusa da justiça com balança no braço", "ref": ["And Justice for All", "Deusa da justiça no braço"], "pele": ["Masculina", "Traço e sombra"]}, {"n": "floral", "f": [0.5, 0.45], "z": 2.8, "alt": "Floral com lírios e borboleta no braço, fine line", "ref": ["Lírios e borboleta", "Braço inteiro"], "pele": ["Feminina delicada", "Fine line"]}, {"n": "palhaca", "f": [0.45, 0.3], "z": 2.8, "alt": "Palhaça e máscaras de teatro na panturrilha, cicatrizada", "ref": ["Palhaça e máscaras", "Panturrilha, já cicatrizada"], "pele": ["Feminina ousada", "Preto e cinza"]}, {"n": "mente", "f": [0.5, 0.5], "z": 2.6, "alt": "Lettering A mente é fértil, pra sonhar não tem limite, no braço", "ref": ["“A mente é fértil”", "Pra sonhar não tem limite"], "pele": ["Masculina", "Lettering"]}, {"n": "querubim", "f": [0.5, 0.6], "z": 2.8, "alt": "Querubim e pomba no antebraço, preto e cinza", "ref": ["Querubim e pomba", "Antebraço, várias horas"], "pele": ["Masculina", "Preto e cinza"]}, {"n": "lirios", "f": [0.45, 0.32], "z": 2.6, "alt": "Lírios em fine line no antebraço", "ref": ["Lírios", "Antebraço"], "pele": ["Feminina delicada", "Fine line"]}];
  var CICLO = 5000, ZOOM = 1300, EASE = 'cubic-bezier(.2,.75,.1,1)';
  var jan = d.getElementById('qJanela'), fR = d.getElementById('fichaRef'), fP = d.getElementById('fichaPele');
  OBRAS_H.forEach(function (o, i) { var im = new Image(); if (!i) im.src = 'img/h/' + o.n + '.webp'; o.im = im; });
  /* o resto das imagens só depois da entrada (~1,6 s) ou no primeiro gesto */
  var soltou = false;
  function soltar() {
    if (soltou) return; soltou = true;
    OBRAS_H.forEach(function (o) { if (!o.im.src) o.im.src = 'img/h/' + o.n + '.webp'; });
    d.querySelectorAll('img[data-src]').forEach(function (im) { im.src = im.dataset.src; im.removeAttribute('data-src'); });
  }
  setTimeout(soltar, 1700);
  ['scroll', 'touchstart', 'pointerdown', 'keydown'].forEach(function (ev) { addEventListener(ev, soltar, { once: true, passive: true }); });
  function ficha(el, v) {
    el.classList.add('troca');
    setTimeout(function () { el.querySelector('.f-t').textContent = v[0]; el.querySelector('.f-s').textContent = v[1]; el.classList.remove('troca'); }, 300);
  }
  function abrir(i, primeira) {
    var o = OBRAS_H[i], im = jan.querySelector('img:last-child');
    if (!primeira) {
      im = d.createElement('img'); im.src = o.im.src; im.alt = o.alt; im.width = 1200; im.height = 1500;
      jan.appendChild(im);
      var velhas = [].slice.call(jan.querySelectorAll('img')).slice(0, -1);
      setTimeout(function () { velhas.forEach(function (v) { v.remove(); }); }, 450);
      ficha(fR, o.ref); ficha(fP, o.pele);
    }
    im.style.transformOrigin = (o.f[0] * 100) + '% ' + (o.f[1] * 100) + '%';
    var atraso = primeira ? 520 : 0;
    im.animate([{ transform: 'scale(' + o.z + ')', opacity: 0 }, { opacity: 1, offset: .16 }, { transform: 'scale(1)', opacity: 1 }],
      { duration: ZOOM, delay: atraso, easing: EASE, fill: 'both' });
    im.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.03)' }], { duration: CICLO - ZOOM, delay: ZOOM + atraso, easing: 'linear', fill: 'forwards' });
  }
  if (!reduz) {
    var atual = 0, vis = true;
    new IntersectionObserver(function (e) { vis = e[0].isIntersecting; }).observe(jan);
    abrir(0, true);
    setInterval(function () { if (!vis || d.hidden) return; atual = (atual + 1) % OBRAS_H.length; abrir(atual); }, CICLO);
  }
  requestAnimationFrame(function () { setTimeout(function () { hero.classList.add('pronto'); }, 30); });
  /* paralaxe leve do monograma e da janela (só desktop com mouse) */
  if (!reduz && matchMedia('(hover:hover) and (pointer:fine) and (min-width:901px)').matches) {
    var cena = d.getElementById('cena'), pend = false, mx = 0, my = 0;
    hero.addEventListener('pointermove', function (e) {
      mx = e.clientX / innerWidth * 2 - 1; my = e.clientY / innerHeight * 2 - 1;
      if (pend) return; pend = true;
      requestAnimationFrame(function () { pend = false; cena.style.setProperty('--px', mx.toFixed(3)); cena.style.setProperty('--py', my.toFixed(3)); });
    });
    hero.addEventListener('pointerleave', function () { cena.style.setProperty('--px', 0); cena.style.setProperty('--py', 0); });
  }

  /* ---------- topo e gaveta ---------- */
  var topo = d.getElementById('topo'), gav = d.getElementById('gaveta'), burger = d.getElementById('burger');
  function rolar() { topo.classList.toggle('solido', scrollY > 30); }
  addEventListener('scroll', rolar, { passive: true }); rolar();
  function gaveta(a) { gav.hidden = !a; burger.setAttribute('aria-expanded', a); burger.setAttribute('aria-label', a ? 'Fechar menu' : 'Abrir menu'); d.body.style.overflow = a ? 'hidden' : ''; }
  burger.addEventListener('click', function () { gaveta(gav.hidden); });
  gav.addEventListener('click', function (e) { if (e.target.closest('a')) gaveta(false); });

  /* ---------- entrada ao rolar ---------- */
  var io = new IntersectionObserver(function (es) {
    var meio = innerWidth / 2; es.forEach(function (e) { if (!e.isIntersecting) return; var r = e.boundingClientRect, dist = Math.abs(r.left + r.width / 2 - meio) / meio; e.target.style.transitionDelay = Math.round(Math.min(1, dist) * 240) + 'ms'; e.target.classList.add('vis'); io.unobserve(e.target); });
  }, { rootMargin: '0px 0px -6% 0px' });
  function observar() { d.querySelectorAll('.rev:not(.vis),.item:not(.vis)').forEach(function (el) { io.observe(el); }); }

  /* ---------- portfólio ---------- */
  var grade = d.getElementById('grade'), mais = d.getElementById('mais'), filtro = 'todos';
  var passoN = matchMedia('(max-width:640px)').matches ? 12 : 24, limite = passoN;
  OBRAS.forEach(function (p, i) {
    var f = d.createElement('figure'); f.className = 'item'; f.tabIndex = 0; f.dataset.i = i;
    f.setAttribute('role', 'button'); f.setAttribute('aria-label', 'Ampliar: ' + p.t);
    f.innerHTML = '<div class="fr"><img ' + (soltou ? 'src' : 'data-src') + '="img/p/' + p.c + '.webp" alt="' + p.t + ', tatuagem de Alexandre Dilenardi" width="720" height="900"></div>';
    grade.appendChild(f);
  });
  var itens = [].slice.call(grade.children);
  function visiveis() { return itens.filter(function (el) { return filtro === 'todos' || OBRAS[el.dataset.i].f === filtro; }); }
  function aplicar() {
    var v = visiveis();
    itens.forEach(function (el) { el.classList.add('sai'); });
    v.forEach(function (el, k) { if (k < limite) el.classList.remove('sai'); });
    mais.hidden = v.length <= limite;
    observar();
  }
  aplicar(); observar();
  mais.addEventListener('click', function () { limite += passoN; aplicar(); });

  /* lightbox */
  var lb = d.getElementById('lb'), lbImg = d.getElementById('lbImg'), lbCap = d.getElementById('lbCap'), at = 0, lista = [];
  function abrirLb(i) { lista = visiveis().map(function (el) { return +el.dataset.i; }); at = Math.max(0, lista.indexOf(i)); mostrar(); lb.hidden = false; d.body.style.overflow = 'hidden'; }
  function mostrar() { var p = OBRAS[lista[at]]; lbImg.src = 'img/g/' + p.c + '.webp'; lbImg.alt = p.t + ', tatuagem de Alexandre Dilenardi'; lbCap.textContent = p.t; }
  function passo(n) { at = (at + n + lista.length) % lista.length; mostrar(); }
  function fechar() { lb.hidden = true; d.body.style.overflow = ''; }
  grade.addEventListener('click', function (e) { var f = e.target.closest('.item'); if (f) abrirLb(+f.dataset.i); });
  grade.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { var f = e.target.closest('.item'); if (f) { e.preventDefault(); abrirLb(+f.dataset.i); } } });
  d.getElementById('lbX').onclick = fechar;
  d.getElementById('lbP').onclick = function () { passo(-1); };
  d.getElementById('lbS').onclick = function () { passo(1); };
  lb.addEventListener('click', function (e) { if (e.target === lb) fechar(); });
  addEventListener('keydown', function (e) {
    if (lb.hidden) return;
    if (e.key === 'Escape') fechar(); if (e.key === 'ArrowLeft') passo(-1); if (e.key === 'ArrowRight') passo(1);
  });
  var tx = null;
  lb.addEventListener('touchstart', function (e) { tx = e.touches[0].clientX; }, { passive: true });
  lb.addEventListener('touchend', function (e) { if (tx === null) return; var dx = e.changedTouches[0].clientX - tx; if (Math.abs(dx) > 45) passo(dx < 0 ? 1 : -1); tx = null; });

  /* "Quero uma assim": preenche a ideia e leva ao formulário */
  var form = d.getElementById('form'), erro = d.getElementById('erro'), ideia = d.getElementById('ideia');
  d.getElementById('lbQuero').addEventListener('click', function () {
    var p = OBRAS[lista[at]];
    ideia.value = 'Quero uma tatuagem parecida com "' + p.t + '", que vi no seu portfólio. ';
    var mapa = {"del": "Feminina delicada", "ous": "Feminina ousada", "mas": "Masculina", "let": "Lettering", "cor": "Colorida"};
    var r = form.querySelector('input[name=estilo][value="' + mapa[p.f] + '"]'); if (r) r.checked = true;
    fechar();
    form.scrollIntoView({ behavior: reduz ? 'auto' : 'smooth', block: 'start' });
    setTimeout(function () { form.nome.focus({ preventScroll: true }); }, 700);
  });

  d.querySelectorAll('[data-quero]').forEach(function (b) {
    b.addEventListener('click', function () {
      ideia.value = b.getAttribute('data-quero') + ' ';
      var v = b.getAttribute('data-estilo'); if (v) { var r = form.querySelector('input[name=estilo][value="' + v + '"]'); if (r) r.checked = true; }
      form.scrollIntoView({ behavior: reduz ? 'auto' : 'smooth', block: 'start' });
      setTimeout(function () { form.nome.focus({ preventScroll: true }); }, 700);
    });
  });

  /* ---------- pedido pelo WhatsApp ---------- */
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var f = new FormData(form), nome = (f.get('nome') || '').trim();
    if (!nome) { erro.hidden = false; form.nome.focus(); return; }
    erro.hidden = true;
    var l = ['Olá, Alexandre! Sou *' + nome + '* e quero um orçamento.', '',
      '*Estilo:* ' + f.get('estilo'),
      '*Local:* ' + ((f.get('local') || '').trim() || 'a definir'),
      '*Tamanho:* ' + f.get('tamanho'),
      '*Disponibilidade:* ' + f.get('quando')];
    var txt = (f.get('ideia') || '').trim();
    if (txt) l.push('', '*Ideia:* ' + txt);
    l.push('', '(pedido enviado pelo site)');
    window.open('https://wa.me/' + WA + '?text=' + encodeURIComponent(l.join('\n')), '_blank', 'noopener');
  });
})();
