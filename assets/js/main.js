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
const PALETAS = [['#0f1113','#23272c','#c7cbd1'],['#14110f','#2c241e','#d8bd86'],['#0e1512','#1f2f28','#7fcfa8'],['#101319','#1f2a3d','#7fb2ff'],['#17110f','#3a231c','#e08a63'],['#13101a','#2b2240','#b89cff'],['#f4f1ea','#e3dccd','#8a6f45'],['#eef1f4','#d6dde5','#35506b'],['#f2efe9','#ddd5c6','#a35d3f'],['#eef2ee','#d3ded3','#3f6b4f'],['#f5eeee','#e6d3d3','#9a4a55'],
  ['#0d1416','#17333a','#5fd0d6'],['#171310','#3b2e22','#e6c27a'],['#101010','#262626','#f4f5f7'],['#120f16','#2a1f38','#e58bc4'],['#0f1411','#24331f','#b9d26a'],['#f6f3ee','#e8e0d3','#2f2f2f'],['#eff3f6','#dbe4ec','#3d7de6'],['#f7f1ee','#ead9d0','#c0603a'],['#f0f2ef','#d9dfd6','#5b6f4a'],['#f3f0f5','#e0d8e8','#6a4f9a'],['#f5f2ea','#e7dfc9','#b08a2e']];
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
