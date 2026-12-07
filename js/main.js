(function () {
  var d = document, WA = '5519997925400';
  var reduz = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- hero v3: o baralho do studio ----------
     As cartas saem empilhadas com o verso SD, abrem em leque e viram do centro
     para as pontas (tudo em ~1,6 s). A cada 5 s o leque gira e a próxima peça
     sobe para o meio. Toque numa carta traz ela para o meio. Só transform/opacity. */
  var hero = d.getElementById('inicio');
  var OBRAS_H = [{"n": "tigre", "f": [0.5, 0.42], "z": 2.8, "alt": "Tigre entre flores na coxa, preto e cinza", "ref": ["Tigre entre flores", "Coxa, quase 5 horas na primeira sessão"], "pele": ["Feminina ousada", "Preto e cinza"]}, {"n": "justica", "f": [0.52, 0.38], "z": 2.8, "alt": "Deusa da justiça com balança no braço", "ref": ["And Justice for All", "Deusa da justiça no braço"], "pele": ["Masculina", "Traço e sombra"]}, {"n": "floral", "f": [0.5, 0.45], "z": 2.8, "alt": "Floral com lírios e borboleta no braço, fine line", "ref": ["Lírios e borboleta", "Braço inteiro"], "pele": ["Feminina delicada", "Fine line"]}, {"n": "palhaca", "f": [0.45, 0.3], "z": 2.8, "alt": "Palhaça e máscaras de teatro na panturrilha, cicatrizada", "ref": ["Palhaça e máscaras", "Panturrilha, já cicatrizada"], "pele": ["Feminina ousada", "Preto e cinza"]}, {"n": "mente", "f": [0.5, 0.5], "z": 2.6, "alt": "Lettering A mente é fértil, pra sonhar não tem limite, no braço", "ref": ["“A mente é fértil”", "Pra sonhar não tem limite"], "pele": ["Masculina", "Lettering"]}, {"n": "querubim", "f": [0.5, 0.6], "z": 2.8, "alt": "Querubim e pomba no antebraço, preto e cinza", "ref": ["Querubim e pomba", "Antebraço, várias horas"], "pele": ["Masculina", "Preto e cinza"]}, {"n": "lirios", "f": [0.45, 0.32], "z": 2.6, "alt": "Lírios em fine line no antebraço", "ref": ["Lírios", "Antebraço"], "pele": ["Feminina delicada", "Fine line"]}];
  var CICLO = 5000, N = OBRAS_H.length, MEIO = Math.floor(N / 2);
  var leque = d.getElementById('leque'), fR = d.getElementById('fichaRef'), fP = d.getElementById('fichaPele');
  var cartas = [].slice.call(leque.querySelectorAll('.carta'));
  var celular = matchMedia('(max-width:900px)');
  var atual = 0, slots = [];
  function rel(i) { return ((i - atual + N + MEIO) % N) - MEIO; }
  function pos(c, r, junto) {
    var a = Math.abs(r), sp = 'var(--sp)';
    var x = 'calc(var(--cw) * ' + sp + ' * ' + r + ')';
    var y = 'calc(var(--cw) * ' + (r === 0 ? -0.1 : (a * a * 0.035)).toFixed(3) + ')';
    var s = r === 0 ? (celular.matches ? 1.22 : 1.16) : (1 - a * 0.035);
    if (junto) { x = '0px'; y = '0px'; s = 1; }
    c.style.transform = 'translate(' + x + ',' + y + ') rotate(' + (junto ? (r * 1.2) : (r * 5.5)) + 'deg) scale(' + s.toFixed(3) + ')';
    c.style.zIndex = 20 - a;
    c.classList.toggle('meio', r === 0);
    c.classList.toggle('fora', a > 2);
    c.setAttribute('aria-current', r === 0 ? 'true' : 'false');
  }
  function ficha(el, v) {
    el.classList.add('troca');
    setTimeout(function () { el.querySelector('.f-t').textContent = v[0]; el.querySelector('.f-s').textContent = v[1]; el.classList.remove('troca'); }, 300);
  }
  function arrumar() {
    cartas.forEach(function (c, i) {
      var r = rel(i), antes = slots[i];
      if (antes !== undefined && Math.abs(r - antes) > 1) {
        /* a carta da ponta dá a volta por trás: some, troca de lado e reaparece */
        c.classList.add('salta'); c.style.opacity = 0;
        setTimeout(function () { pos(c, r); setTimeout(function () { c.classList.remove('salta'); c.style.opacity = ''; }, 40); }, 290);
      } else pos(c, r);
      slots[i] = r;
    });
  }
  function ir(i) {
    if (i === atual) return;
    atual = (i + N) % N; arrumar();
    ficha(fR, OBRAS_H[atual].ref); ficha(fP, OBRAS_H[atual].pele);
  }
  var soltou = false;
  function soltar() {
    if (soltou) return; soltou = true;
    d.querySelectorAll('img[data-src]').forEach(function (im) { im.src = im.dataset.src; im.removeAttribute('data-src'); });
  }
  setTimeout(soltar, 1700);
  ['scroll', 'touchstart', 'pointerdown', 'keydown'].forEach(function (ev) { addEventListener(ev, soltar, { once: true, passive: true }); });

  /* entrada: pilha → leque → viradas do meio para as pontas */
  cartas.forEach(function (c, i) { pos(c, rel(i), !reduz); slots[i] = rel(i); });
  requestAnimationFrame(function () { setTimeout(function () { hero.classList.add('pronto'); }, 30); });
  setTimeout(function () { arrumar(); }, reduz ? 0 : 160);
  /* as fotos são decodificadas antes de virar (sem engasgo no celular) */
  var t0 = performance.now();
  cartas.forEach(function (c, i) {
    var im = c.querySelector('img'), dec = im.decode ? im.decode().catch(function () {}) : Promise.resolve();
    var limite = new Promise(function (ok) { setTimeout(ok, 1400); });
    Promise.race([dec, limite]).then(function () {
      var falta = (reduz ? 0 : 640 + Math.abs(rel(i)) * 110) - (performance.now() - t0);
      setTimeout(function () { c.classList.add('vira'); }, Math.max(0, falta));
    });
  });
  celular.addEventListener('change', arrumar);

  var relogio, vis = true;
  function tocar() { clearInterval(relogio); if (reduz) return; relogio = setInterval(function () { if (!vis || d.hidden) return; ir(atual + 1); }, CICLO); }
  new IntersectionObserver(function (e) { vis = e[0].isIntersecting; }).observe(leque);
  cartas.forEach(function (c, i) {
    c.addEventListener('click', function () { ir(i); tocar(); });
    c.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); ir(i); tocar(); } });
  });
  tocar();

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
