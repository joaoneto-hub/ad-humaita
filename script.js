// ===== Alternar tema claro / escuro =====
const raiz = document.documentElement;
const botaoTema = document.getElementById('botaoTema');

botaoTema.addEventListener('click', () => {
  const novo = raiz.getAttribute('data-tema') === 'escuro' ? 'claro' : 'escuro';
  raiz.setAttribute('data-tema', novo);
  localStorage.setItem('tema', novo);
});

// ===== Menu mobile =====
const botaoMenu = document.getElementById('botaoMenu');
const menu = document.getElementById('menu');

botaoMenu.addEventListener('click', () => {
  const aberto = menu.classList.toggle('aberto');
  botaoMenu.setAttribute('aria-expanded', aberto);
  botaoMenu.setAttribute('aria-label', aberto ? 'Fechar menu' : 'Abrir menu');
  botaoMenu.textContent = aberto ? 'Fechar' : 'Menu';
});

function fecharMenu() {
  menu.classList.remove('aberto');
  botaoMenu.setAttribute('aria-expanded', 'false');
  botaoMenu.setAttribute('aria-label', 'Abrir menu');
  botaoMenu.textContent = 'Menu';
}

menu.querySelectorAll('a').forEach((link) => link.addEventListener('click', fecharMenu));

// Fecha com Esc ou tocando fora do menu
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && menu.classList.contains('aberto')) {
    fecharMenu();
    botaoMenu.focus();
  }
});
document.addEventListener('click', (e) => {
  if (menu.classList.contains('aberto') && !menu.contains(e.target) && !botaoMenu.contains(e.target)) {
    fecharMenu();
  }
});

// ===== Sombra no cabeçalho depois de rolar um pouco =====
const cabecalho = document.querySelector('.cabecalho');
const marcarRolagem = () => cabecalho.classList.toggle('rolado', window.scrollY > 8);
window.addEventListener('scroll', marcarRolagem, { passive: true });
marcarRolagem();

// ===== Destaca no menu a seção visível (só na página inicial) =====
// Considera apenas links "#secao"; nas outras páginas o link ativo vem fixo no HTML.
const links = menu.querySelectorAll('a[href^="#"]');
if (links.length) {
  const observador = new IntersectionObserver((entradas) => {
    entradas.forEach((entrada) => {
      if (entrada.isIntersecting) {
        links.forEach((l) => l.classList.toggle('ativo', l.getAttribute('href') === '#' + entrada.target.id));
      }
    });
  }, { rootMargin: '-45% 0px -50% 0px' });

  document.querySelectorAll('main section[id]').forEach((s) => observador.observe(s));
}

// ===== Carrossel de fotos =====
// Troca sozinho a cada 5 s; para com o mouse em cima, com foco do teclado ou
// pelo botão "Pausar". Quem prefere menos movimento começa com ele pausado.
document.querySelectorAll('[data-carrossel]').forEach((raizCarrossel) => {
  const trilho = raizCarrossel.querySelector('[data-trilho]');
  const slides = Array.from(trilho.children);
  const atual = raizCarrossel.querySelector('[data-atual]');
  const botaoPausar = raizCarrossel.querySelector('[data-pausar]');
  const menosMovimento = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const INTERVALO = 5000;

  let indice = 0;
  let pausadoPeloUsuario = menosMovimento;
  let pausaTemporaria = false;
  let timer;

  raizCarrossel.querySelector('[data-total]').textContent = slides.length;

  function irPara(novo) {
    novo = (novo + slides.length) % slides.length;
    // Ao dar a volta (da última para a primeira) pula direto, sem rolar por todas
    const salto = Math.abs(novo - indice) > 1;
    trilho.scrollTo({
      left: novo * trilho.clientWidth,
      behavior: salto || menosMovimento ? 'auto' : 'smooth',
    });
    mostrar(novo);
  }

  function mostrar(i) {
    indice = i;
    atual.textContent = i + 1;
    slides.forEach((s, k) => s.setAttribute('aria-hidden', k !== i));
  }

  // Quando a pessoa arrasta com o dedo, descobre qual foto ficou na tela
  function marcarAtual() {
    if (!trilho.clientWidth) return;
    mostrar(Math.round(trilho.scrollLeft / trilho.clientWidth));
  }

  function reiniciarTimer() {
    clearInterval(timer);
    if (pausadoPeloUsuario) return;
    timer = setInterval(() => {
      if (!pausaTemporaria && !document.hidden) irPara(indice + 1);
    }, INTERVALO);
  }

  function atualizarBotaoPausar() {
    botaoPausar.textContent = pausadoPeloUsuario ? 'Continuar' : 'Pausar';
    botaoPausar.setAttribute('aria-label',
      pausadoPeloUsuario ? 'Continuar a troca automática' : 'Pausar a troca automática');
  }

  let quadro;
  trilho.addEventListener('scroll', () => {
    cancelAnimationFrame(quadro);
    quadro = requestAnimationFrame(marcarAtual);
  });

  raizCarrossel.querySelector('[data-anterior]').addEventListener('click', () => { irPara(indice - 1); reiniciarTimer(); });
  raizCarrossel.querySelector('[data-proxima]').addEventListener('click', () => { irPara(indice + 1); reiniciarTimer(); });

  botaoPausar.addEventListener('click', () => {
    pausadoPeloUsuario = !pausadoPeloUsuario;
    atualizarBotaoPausar();
    reiniciarTimer();
  });

  // Pausa enquanto o mouse está em cima (só mouse; no celular o toque não "sai")
  raizCarrossel.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') pausaTemporaria = true; });
  raizCarrossel.addEventListener('pointerleave', (e) => { if (e.pointerType === 'mouse') pausaTemporaria = false; });
  raizCarrossel.addEventListener('focusin', () => { pausaTemporaria = true; });
  raizCarrossel.addEventListener('focusout', (e) => {
    if (!raizCarrossel.contains(e.relatedTarget)) pausaTemporaria = false;
  });

  // Arrastar com o dedo reinicia a contagem
  trilho.addEventListener('pointerdown', reiniciarTimer);

  // Mantém a foto certa encaixada ao redimensionar a janela
  window.addEventListener('resize', () => { trilho.scrollLeft = indice * trilho.clientWidth; });

  marcarAtual();
  atualizarBotaoPausar();
  reiniciarTimer();
});

// ===== Revelar elementos ao rolar =====
// Elementos com a classe "revelar" surgem quando entram na tela. Irmãos
// aparecem em sequência (ex.: linhas do quadro de cultos).
const revelaveis = document.querySelectorAll('.revelar');

if (document.documentElement.classList.contains('animar') && 'IntersectionObserver' in window) {
  revelaveis.forEach((el) => {
    const irmaos = Array.from(el.parentElement.children).filter((c) => c.classList.contains('revelar'));
    const posicao = irmaos.indexOf(el);
    if (posicao > 0) el.style.setProperty('--atraso', Math.min(posicao * 0.09, 0.45) + 's');
  });

  const revelador = new IntersectionObserver((entradas) => {
    entradas.forEach((entrada) => {
      if (entrada.isIntersecting) {
        entrada.target.classList.add('visivel');
        revelador.unobserve(entrada.target);
      }
    });
  }, { rootMargin: '0px 0px -8% 0px', threshold: 0.12 });

  revelaveis.forEach((el) => revelador.observe(el));
} else {
  revelaveis.forEach((el) => el.classList.add('visivel'));
}

// ===== Ano atual no rodapé =====
document.getElementById('ano').textContent = new Date().getFullYear();
