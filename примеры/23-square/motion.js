/* Tilesuite-inspired, dependency-free motion. No scroll or wheel interception. */
(() => {
  'use strict';

  const start = () => {
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    const excluded = 'dialog, [role="dialog"], [aria-live], #gallery-title, #apartment-title';
    const targets = [...document.querySelectorAll('[data-reveal]')]
      .filter((node) => !node.closest(excluded));
    const prepared = [];
    let revealObserver;
    let parallax = [];
    let framePending = false;
    let needsMeasurement = true;

    const reveal = (node) => {
      node.classList.add('is-visible');
      revealObserver?.unobserve(node);
    };

    const exposeAll = () => {
      prepared.forEach(reveal);
      revealObserver?.disconnect();
    };

    const splitWords = (node) => {
      if (node.querySelector('.motion-word')) return;
      const walker = document.createTreeWalker(node, NodeFilter.SHOW_TEXT, {
        acceptNode(text) {
          const parent = text.parentElement;
          if (!text.textContent.trim() || parent.closest('script, style, svg, [aria-hidden="true"], .motion-word')) {
            return NodeFilter.FILTER_REJECT;
          }
          return NodeFilter.FILTER_ACCEPT;
        },
      });
      const textNodes = [];
      while (walker.nextNode()) textNodes.push(walker.currentNode);
      let wordIndex = 0;
      textNodes.forEach((textNode) => {
        const fragment = document.createDocumentFragment();
        // Retain every original whitespace character, inline element and <br>.
        const pieces = textNode.textContent.match(/\s+|\S+/gu) || [];
        pieces.forEach((piece) => {
          if (/^\s+$/u.test(piece)) {
            fragment.append(document.createTextNode(piece));
            return;
          }
          const mask = document.createElement('span');
          const word = document.createElement('span');
          mask.className = 'motion-word';
          word.className = 'motion-word-inner';
          word.textContent = piece;
          word.style.setProperty('--motion-word-delay', `${Math.min(wordIndex * 42, 336)}ms`);
          mask.append(word);
          fragment.append(mask);
          wordIndex += 1;
        });
        textNode.replaceWith(fragment);
      });
    };

    const prepareRoll = (node) => {
      // Leave links with SVGs/icons/markup entirely intact.
      if (node.children.length || node.closest(excluded) || !node.textContent.trim()) return;
      const label = document.createElement('span');
      const primary = document.createElement('span');
      const secondary = document.createElement('span');
      label.className = 'motion-roll-label';
      primary.className = 'motion-roll-primary';
      secondary.className = 'motion-roll-secondary';
      primary.textContent = node.textContent;
      secondary.textContent = node.textContent;
      secondary.setAttribute('aria-hidden', 'true');
      label.append(primary, secondary);
      node.replaceChildren(label);
    };

    const measureParallax = () => {
      const scrollY = window.scrollY;
      parallax.forEach((item) => {
        const box = item.frame.getBoundingClientRect();
        item.top = box.top + scrollY;
        item.height = box.height;
        // Geometry uses layout height; scale from the reveal cannot inflate it.
        item.travel = Math.max(0, (item.image.offsetHeight - item.frame.clientHeight) / 2) * .8;
      });
      needsMeasurement = false;
    };

    const updateParallax = () => {
      framePending = false;
      if (reducedMotion.matches) return;
      try {
        if (needsMeasurement) measureParallax();
        const viewportHeight = window.innerHeight;
        const scrollY = window.scrollY;
        parallax.forEach((item) => {
          const top = item.top - scrollY;
          if (top > viewportHeight + 100 || top + item.height < -100) return;
          const progress = Math.max(-1, Math.min(1,
            (viewportHeight / 2 - (top + item.height / 2)) / ((viewportHeight + item.height) / 2),
          ));
          item.image.style.setProperty('--motion-parallax-y', `${(progress * item.travel).toFixed(2)}px`);
        });
      } catch (error) {
        // If image measurements fail, retain a clean, static image.
        parallax.forEach(({ image }) => image.classList.remove('motion-parallax'));
      }
    };

    const scheduleParallax = (measure = false) => {
      needsMeasurement ||= measure;
      if (framePending || reducedMotion.matches) return;
      framePending = true;
      window.requestAnimationFrame(updateParallax);
    };

    try {
      targets.forEach((node) => {
        if (node.dataset.reveal === 'words') splitWords(node);
        if (!['words', 'media', 'fade', 'brand'].includes(node.dataset.reveal)) return;
        node.classList.add('motion-ready');
        prepared.push(node);
      });
      document.querySelectorAll('[data-roll]').forEach(prepareRoll);

      // Wait until the starting pose has painted, including the initial hero.
      if (!reducedMotion.matches && 'IntersectionObserver' in window) {
        revealObserver = new IntersectionObserver((entries) => {
          try {
            entries.forEach((entry) => { if (entry.isIntersecting) reveal(entry.target); });
          } catch (error) { exposeAll(); }
        }, { threshold: 0, rootMargin: '0px 0px -5% 0px' });
        window.requestAnimationFrame(() => window.requestAnimationFrame(() => {
          try {
            prepared.forEach((node) => revealObserver.observe(node));
            // A visible hero starts even if an observer callback is delayed.
            prepared.forEach((node) => {
              const box = node.getBoundingClientRect();
              if (box.top < window.innerHeight * .95 && box.bottom > 0) reveal(node);
            });
          } catch (error) { exposeAll(); }
        }));
      } else {
        exposeAll();
      }

      parallax = [...document.querySelectorAll('img[data-parallax]')]
        .filter((image) => !image.closest(excluded))
        .map((image) => {
          const frame = image.closest('[data-parallax-frame], [data-reveal="media"]') || image.parentElement;
          if (!reducedMotion.matches) image.classList.add('motion-parallax');
          image.addEventListener('load', () => scheduleParallax(true));
          return { image, frame, top: 0, height: 0, travel: 0 };
        });

      window.addEventListener('scroll', () => scheduleParallax(), { passive: true });
      window.addEventListener('resize', () => scheduleParallax(true), { passive: true });
      window.addEventListener('load', () => scheduleParallax(true), { once: true });
      window.addEventListener('pageshow', () => scheduleParallax(true));
      document.fonts?.ready.then(() => scheduleParallax(true));
      if ('ResizeObserver' in window) {
        const sizeObserver = new ResizeObserver(() => scheduleParallax(true));
        parallax.forEach(({ frame }) => sizeObserver.observe(frame));
        sizeObserver.observe(document.body);
      }

      // Tabbed navigation must never land on an invisible control.
      document.addEventListener('focusin', (event) => {
        if (!(event.target instanceof Element)) return;
        let block = event.target.closest('[data-reveal].motion-ready');
        while (block) {
          reveal(block);
          block = block.parentElement?.closest('[data-reveal].motion-ready');
        }
      });

      reducedMotion.addEventListener('change', () => {
        if (reducedMotion.matches) exposeAll();
        parallax.forEach(({ image }) => {
          image.classList.toggle('motion-parallax', !reducedMotion.matches);
          if (reducedMotion.matches) image.style.removeProperty('--motion-parallax-y');
        });
        scheduleParallax(true);
      });
      scheduleParallax(true);
    } catch (error) {
      // Content remains fully usable when enhancement is unsupported or fails.
      exposeAll();
      parallax.forEach(({ image }) => image.classList.remove('motion-parallax'));
    }
  };

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start, { once: true });
  else start();
})();
