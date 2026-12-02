// pequeno helper pra rodar forEach em NodeLists de forma compatível
function cada(lista, fn) { Array.prototype.forEach.call(lista, fn); }

// ---------- Comparadores antes/depois (arrastar) ----------
function iniciarComparador(el) {
  const antes = el.querySelector('.img-antes');
  const linha = el.querySelector('.linha');
  const alca = el.querySelector('.alca');
  let arrastando = false;
  let pctAtual = 50;
  let animacao = null;

  function aplicarPct(pct) {
    pctAtual = Math.max(0, Math.min(100, pct));
    antes.style.clipPath = `inset(0 ${100 - pctAtual}% 0 0)`;
    linha.style.left = pctAtual + '%';
    alca.style.left = pctAtual + '%';
  }
  function mover(clientX) {
    const rect = el.getBoundingClientRect();
    aplicarPct(((clientX - rect.left) / rect.width) * 100);
  }
  function pararAnimacao() { if (animacao) { cancelAnimationFrame(animacao); animacao = null; } }

  el.addEventListener('pointerdown', (e) => {
    pararAnimacao();
    arrastando = true;
    el.setPointerCapture(e.pointerId);
    mover(e.clientX);
  });
  el.addEventListener('pointermove', (e) => {
    if (arrastando) {
      e.preventDefault();
      mover(e.clientX);
    }
  });
  el.addEventListener('pointerup', () => arrastando = false);
  el.addEventListener('pointercancel', () => arrastando = false);
  el.addEventListener('pointerleave', () => arrastando = false);

  // acessibilidade: setas do teclado quando focado
  el.setAttribute('tabindex', '0');
  el.setAttribute('role', 'slider');
  el.setAttribute('aria-label', 'Comparador antes e depois -- arraste ou use as setas');
  el.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowLeft') { pararAnimacao(); aplicarPct(pctAtual - 5); }
    if (e.key === 'ArrowRight') { pararAnimacao(); aplicarPct(pctAtual + 5); }
  });

  // convite: quando o slider aparece na tela, a linha dá uma "balançada" suave (só uma vez)
  // para mostrar que dá pra arrastar. Cancela na hora se a pessoa tocar.
  if ('IntersectionObserver' in window && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    const obs = new IntersectionObserver((entradas) => {
      cada(entradas, (entrada) => {
        if (!entrada.isIntersecting) return;
        obs.disconnect();
        const inicio = performance.now();
        const duracao = 1900;
        (function passo(agora) {
          const t = Math.min(1, (agora - inicio) / duracao);
          // 50 -> 28 -> 68 -> 50, com suavização
          const pontos = [50, 28, 68, 50];
          const seg = Math.min(2, Math.floor(t * 3));
          const lt = t * 3 - seg;
          const s = lt * lt * (3 - 2 * lt);
          aplicarPct(pontos[seg] + (pontos[seg + 1] - pontos[seg]) * s);
          if (t < 1) animacao = requestAnimationFrame(passo); else animacao = null;
        })(inicio);
      });
    }, { threshold: 0.6 });
    obs.observe(el);
  }
}
cada(document.querySelectorAll('.comparador, .galeria-comparador'), iniciarComparador);

// ---------- FAQ ----------
cada(document.querySelectorAll('.faq-item'), (item) => {
  const botao = item.querySelector('.faq-q');
  botao.addEventListener('click', () => {
    const jaAberto = item.classList.contains('aberto');
    cada(document.querySelectorAll('.faq-item.aberto'), (outro) => {
      if (outro !== item) outro.classList.remove('aberto');
    });
    item.classList.toggle('aberto', !jaAberto);
  });
});

// ---------- 22 paletas de exemplo (tema por projeto) ----------
const PALETAS = [["#142d4c","#ece9e1","#b58a45"],["#cce5e1","#00253e","#fd6e6e"],["#d6d3c9","#252525","#00b37e"],["#191415","#e6c9c0","#d6174f"],["#dbdad4","#70375f","#a3e635"],["#15171a","#e4e6ea","#2f6bff"],["#15191c","#e8dbc5","#f5a300"],["#e7e3d9","#7e3f20","#00bfb3"],["#f7f5f1","#1d2b44","#7c3aed"],["#c8d5cb","#11201c","#ff4e6b"],["#d0c6b6","#3a3532","#cc7a00"],["#dcdee2","#2c3546","#f0284a"],["#201f48","#fdd3b2","#00d2ff"],["#1c1813","#ddd5ca","#6f3cff"],["#e7e3da","#3b2342","#ff6420"],["#1f211a","#d6c3a5","#ff2d8f"],["#e2dacc","#3f281f","#1fd15a"],["#c5d0c2","#1f382e","#ff5e3a"],["#2f1858","#d5ccf4","#ffc300"],["#e8ccc2","#4f1b28","#2ee6a8"],["#121f40","#ede5d7","#ff3b30"],["#e2dac6","#0d4a5c","#ff2e88"],["#efa4cb","#3a2c5a","#f8d57a"],["#f7f0e0","#214e91","#e295b5"],["#fff1d6","#5b342c","#f7a7c0"],["#fbfbfd","#1e3a46","#f3b2d4"],["#12342a","#e9e4da","#b3201f"],["#2c2b29","#f7da8c","#7d5577"],["#ede0cf","#1f4f33","#d94c31"],["#06293d","#e9e4de","#baea26"],["#fefcff","#020003","#272d77"],["#0b0c10","#f5f0ec","#c6ed24"],["#3b253c","#ebd8ca","#982fa6"],["#e8dbc8","#2f4033","#c97a5a"],["#171717","#fff21a","#a66bff"],["#263754","#d9c8e3","#ef9500"],["#ffc07b","#462326","#bf302c"],["#f6edda","#500d1e","#ca8c9c"],["#e7d1a8","#47557f","#d62d30"],["#5b4632","#f4d9a0","#c8792c"],["#f6edda","#422623","#b74203"],["#0f1218","#d6eefb","#ff7a4f"]];
cada(document.querySelectorAll('.paletas'), (el) => {
  el.innerHTML = PALETAS.map((p) => '<div class="pal"><i style="background:' + p[0] + '"></i><i style="background:' + p[1] + '"></i><i style="background:' + p[2] + '"></i></div>').join('');
});

// ---------- Revelar ao rolar ----------
if ('IntersectionObserver' in window) {
  const observador = new IntersectionObserver((entradas) => {
    cada(entradas, (entrada) => {
      if (entrada.isIntersecting) {
        entrada.target.classList.add('visto');
        observador.unobserve(entrada.target);
      }
    });
  }, { threshold: 0.08 });
  cada(document.querySelectorAll('.reveal'), (el) => observador.observe(el));
} else {
  cada(document.querySelectorAll('.reveal'), (el) => el.classList.add('visto'));
}

// ---------- Header: leve fundo sólido ao rolar ----------
const header = document.querySelector('.site-header');
window.addEventListener('scroll', () => {
  if (window.scrollY > 40) header.classList.add('rolado');
  else header.classList.remove('rolado');
});
