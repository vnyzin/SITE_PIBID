/* ==========================================================================
   render.js — carrega data.json e renderiza toda a página dinamicamente.

   O HTML contém apenas containers vazios com data-attributes.
   Este script preenche tudo: meta tags, header, hero, slides e footer.
   Depois de renderizar os slides, inicializa o carrossel.
   ========================================================================== */
(() => {
  'use strict';

  const pad = (n) => String(n).padStart(2, '0');

  /* ---------- Helpers ---------- */

  /** Cria um elemento com classe e conteúdo de texto opcional. */
  function el(tag, className, text) {
    const e = document.createElement(tag);
    if (className) e.className = className;
    if (text !== undefined) e.textContent = text;
    return e;
  }

  /** Cria uma <img> com decodificação assíncrona e carregamento sob demanda opcional. */
  function img(src, alt, className, { lazy = false, fetchPriority, onLoad, onError } = {}) {
    const i = document.createElement('img');
    i.decoding = 'async';
    if (lazy) i.loading = 'lazy';
    if (fetchPriority) i.fetchPriority = fetchPriority;
    i.alt = alt || '';
    if (className) i.className = className;
    if (onLoad) i.addEventListener('load', onLoad, { once: true });
    if (onError) i.addEventListener('error', onError, { once: true });
    i.src = src;
    return i;
  }

  /** Cria o bloco visual de placeholder numerado para fotos ausentes ou com erro. */
  function createPhotoPlaceholder(index, hint) {
    const ph = el('div', 'photo__placeholder');
    if (index === 0) ph.appendChild(el('span', 'photo__label', 'Registros da atividade'));
    ph.appendChild(el('span', 'photo__number', pad(index + 1)));
    ph.appendChild(el('span', 'photo__hint', hint || 'Insira uma foto da atividade'));
    return ph;
  }

  /* ---------- Renderizadores por seção ---------- */

  function renderMeta(site) {
    document.title = site.titulo;
    const desc = document.querySelector('meta[name="description"]');
    if (desc) desc.setAttribute('content', site.descricao);
  }

  function renderHeader(data) {
    const container = document.querySelector('[data-render="header"]');
    if (!container) return;
    data.logos.forEach((logo) => {
      container.appendChild(
        img(logo.src, logo.alt, `site-header__logo site-header__logo--${logo.classe}`)
      );
    });
  }

  function renderHero(data) {
    const container = document.querySelector('[data-render="hero"]');
    if (!container) return;

    container.appendChild(el('p', 'eyebrow eyebrow--lg', data.eyebrow));

    const h1 = el('h1', 'hero__title');
    data.titulo.forEach((line) => {
      h1.appendChild(el('span', 'hero__title-line', line));
    });
    container.appendChild(h1);

    container.appendChild(el('p', 'hero__text', data.texto));
  }

  function buildPhotoGallery(fotos, legendaGaleria, slideIndex = 0) {
    const gallery = el('div', 'photo-gallery');
    const classes = ['photo--main', 'photo--a', 'photo--b'];

    fotos.forEach((foto, i) => {
      const figure = el('figure', `photo ${classes[i] || ''}`);

      if (foto.src) {
        figure.classList.add('is-loading');

        const image = img(foto.src, foto.alt, 'photo__img', {
          lazy: slideIndex > 0,
          fetchPriority: slideIndex === 0 && i === 0 ? 'high' : undefined,
          onLoad: (e) => {
            e.currentTarget.classList.add('is-loaded');
            figure.classList.remove('is-loading');
          },
          onError: (e) => {
            figure.classList.remove('is-loading');
            e.currentTarget.remove();
            figure.appendChild(createPhotoPlaceholder(i, foto.alt));
          },
        });

        if (image.complete && image.naturalWidth > 0) {
          image.classList.add('is-loaded');
          figure.classList.remove('is-loading');
        }

        figure.appendChild(image);
      } else {
        figure.appendChild(createPhotoPlaceholder(i, foto.alt));
      }

      gallery.appendChild(figure);
    });

    gallery.appendChild(el('p', 'photo-gallery__caption', legendaGaleria));
    return gallery;
  }

  function renderCarrossel(data) {
    const headerContainer = document.querySelector('[data-render="carrossel-header"]');
    const track = document.querySelector('[data-carousel-track]');
    if (!headerContainer || !track) return;

    // Eyebrow + título
    headerContainer.appendChild(el('p', 'eyebrow', data.eyebrow));
    const h2 = el('h2', 'carousel__title', data.titulo);
    h2.id = 'carrossel-titulo';
    headerContainer.appendChild(h2);

    // Slides
    data.grupos.forEach((grupo, index) => {
      const article = document.createElement('article');
      article.className = 'slide';
      article.setAttribute('data-slide', '');

      // Info
      const info = el('div', 'slide__info');

      const eyebrow = el('p', 'slide__eyebrow', grupo.label);
      eyebrow.setAttribute('data-slide-label', '');
      info.appendChild(eyebrow);

      info.appendChild(el('h3', 'slide__title', grupo.titulo));

      const school = el('p', 'slide__school');
      school.appendChild(el('span', 'slide__school-label', 'Escola'));
      school.appendChild(el('span', 'slide__school-name', grupo.escola));
      info.appendChild(school);

      info.appendChild(el('p', 'slide__description', grupo.descricao));
      info.appendChild(el('p', 'slide__note', grupo.nota));

      article.appendChild(info);

      // Galeria de fotos
      article.appendChild(buildPhotoGallery(grupo.fotos, grupo.legendaGaleria, index));

      track.appendChild(article);
    });
  }

  function renderFooter(data) {
    const container = document.querySelector('[data-render="footer"]');
    if (!container) return;

    const brand = el('div', 'site-footer__brand');
    brand.appendChild(el('p', 'site-footer__name', data.nome));
    brand.appendChild(el('p', 'site-footer__course', data.curso));
    container.appendChild(brand);

    const inst = el('div', 'site-footer__institution');
    inst.appendChild(el('p', 'site-footer__university', data.universidade));
    inst.appendChild(el('p', 'site-footer__program', data.programa));
    container.appendChild(inst);

    // Seção "Desenvolvido por" (pode ser desativada com "mostrar": false no data.json)
    const dev = data.desenvolvidoPor;
    if (dev && dev.mostrar !== false && Array.isArray(dev.membros) && dev.membros.length > 0) {
      const devSection = el('div', 'site-footer__credits');
      if (dev.titulo) {
        devSection.appendChild(el('p', 'site-footer__credits-title', dev.titulo));
      }

      const list = document.createElement('ul');
      list.className = 'site-footer__credits-list';

      dev.membros.forEach((membro) => {
        const li = document.createElement('li');
        li.className = 'site-footer__credit';

        const target = membro.link ? document.createElement('a') : li;
        if (membro.link) {
          target.href = membro.link;
          target.target = '_blank';
          target.rel = 'noopener noreferrer';
          target.className = 'site-footer__credit-link';
          li.appendChild(target);
        }

        target.appendChild(el('span', 'site-footer__credit-name', membro.nome));
        if (membro.papel) {
          target.appendChild(el('span', 'site-footer__credit-role', membro.papel));
        }

        list.appendChild(li);
      });

      devSection.appendChild(list);
      container.appendChild(devSection);
    }
  }

  /* ---------- Inicialização ---------- */

  async function init() {
    try {
      const response = await fetch('data.json');
      if (!response.ok) throw new Error(`Erro ao carregar data.json: ${response.status}`);
      const data = await response.json();

      renderMeta(data.site);
      renderHeader(data.header);
      renderHero(data.hero);
      renderCarrossel(data.carrossel);
      renderFooter(data.footer);

      // Dispara evento para o carousel.js inicializar após os slides existirem no DOM
      document.dispatchEvent(new Event('dados-carregados'));

      // Animações de entrada: elementos ganham a classe .is-visible ao entrar na viewport
      initScrollAnimations();
    } catch (err) {
      console.error('[render.js]', err);
    }
  }

  // Roda assim que o DOM estiver pronto
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }

  /* ---------- Scroll Animations (Intersection Observer) ---------- */
  function initScrollAnimations() {
    const targets = document.querySelectorAll('.hero, .carousel, .site-footer, [data-slide]');
    if (!targets.length) return;

    // Respeita prefers-reduced-motion
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      targets.forEach((t) => t.classList.add('is-visible'));
      return;
    }

    targets.forEach((t) => t.classList.add('fade-in'));

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.1 }
    );

    targets.forEach((t) => observer.observe(t));
  }
})();

