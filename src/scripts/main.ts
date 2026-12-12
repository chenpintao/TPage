type Cleanup = () => void;
type Command = { label: string; hint: string; run: () => void };

const query = <T extends Element>(selector: string) => document.querySelector<T>(selector);
const queryAll = <T extends Element>(selector: string) => Array.from(document.querySelectorAll<T>(selector));
const prefersReduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const finePointer = () => matchMedia('(pointer: fine)').matches;

function initSite(): Cleanup {
  const disposers: Cleanup[] = [];
  const timeouts = new Set<number>();
  const intervals = new Set<number>();
  const frames = new Set<number>();
  const root = document.documentElement;
  const reduced = prefersReduced();
  const fine = finePointer();

  const listen = (
    target: EventTarget,
    type: string,
    handler: EventListener,
    options?: AddEventListenerOptions | boolean,
  ) => {
    target.addEventListener(type, handler, options);
    disposers.push(() => target.removeEventListener(type, handler, options));
  };

  const later = (fn: () => void, ms: number) => {
    const id = window.setTimeout(() => {
      timeouts.delete(id);
      fn();
    }, ms);
    timeouts.add(id);
    return id;
  };

  const every = (fn: () => void, ms: number) => {
    const id = window.setInterval(fn, ms);
    intervals.add(id);
    return id;
  };


  /* ---------- Theme ---------- */
  const syncThemeColor = () => {
    query<HTMLMetaElement>('[data-theme-color]')?.setAttribute(
      'content',
      root.dataset.theme === 'light' ? '#eef2f7' : '#06080c',
    );
  };

  const toggleTheme = () => {
    const theme = root.dataset.theme === 'light' ? 'dark' : 'light';
    root.dataset.theme = theme;
    try {
      localStorage.setItem('theme', theme);
    } catch {
      /* storage can be unavailable */
    }
    syncThemeColor();
  };

  query('[data-theme-toggle]')?.addEventListener('click', toggleTheme);
  disposers.push(() => query('[data-theme-toggle]')?.removeEventListener('click', toggleTheme));
  syncThemeColor();

  /* ---------- Toast ---------- */
  let toastTimer = 0;
  const toast = (message: string) => {
    const el = query<HTMLElement>('[data-toast]');
    if (!el) return;
    el.textContent = message;
    el.classList.add('is-visible');
    clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => el.classList.remove('is-visible'), 2500);
  };
  disposers.push(() => clearTimeout(toastTimer));

  /* ---------- Mobile menu ---------- */
  const menu = query<HTMLElement>('[data-mobile-menu]');
  const menuButton = query<HTMLButtonElement>('[data-menu-toggle]');
  const setMenu = (open: boolean) => {
    menu?.classList.toggle('is-open', open);
    menu?.setAttribute('aria-hidden', String(!open));
    menuButton?.setAttribute('aria-expanded', String(open));
    menuButton?.setAttribute('aria-label', open ? '关闭菜单' : '打开菜单');
    document.body.classList.toggle('is-locked', open);
  };
  const onMenuClick = () => setMenu(menuButton?.getAttribute('aria-expanded') !== 'true');
  menuButton?.addEventListener('click', onMenuClick);
  if (menuButton) disposers.push(() => menuButton.removeEventListener('click', onMenuClick));
  queryAll('[data-menu-link]').forEach((link) => {
    const handler = () => setMenu(false);
    link.addEventListener('click', handler);
    disposers.push(() => link.removeEventListener('click', handler));
  });

  /* ---------- Reveal on scroll ---------- */
  const revealItems = queryAll<HTMLElement>('[data-reveal]');
  if ('IntersectionObserver' in window && !reduced) {
    root.classList.add('js');
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        });
      },
      { threshold: 0.08, rootMargin: '0px 0px -6% 0px' },
    );
    revealItems.forEach((el) => {
      el.style.setProperty('--reveal-delay', `${Number(el.dataset.delay) || 0}ms`);
      observer.observe(el);
    });
    disposers.push(() => observer.disconnect());
  } else {
    revealItems.forEach((el) => el.classList.add('is-visible'));
  }

  /* ---------- Clock ---------- */
  const clockFormat = new Intl.DateTimeFormat(root.lang || undefined, {
    timeZone: root.dataset.timezone || undefined,
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false,
  });
  let lastSecond = '';
  const tickClock = () => {
    const parts = clockFormat.formatToParts(new Date());
    const pick = (type: string) => parts.find((part) => part.type === type)?.value ?? '--';
    const hour = pick('hour');
    const minute = pick('minute');
    const second = pick('second');
    queryAll<HTMLElement>('[data-clock]').forEach((el) => {
      const main = el.querySelector<HTMLElement>('.clock-main');
      const sec = el.querySelector<HTMLElement>('.clock-sec');
      if (main && sec) {
        main.textContent = `${hour}:${minute}`;
        sec.textContent = second;
        if (second !== lastSecond) {
          sec.classList.remove('is-tick');
          void sec.offsetWidth;
          sec.classList.add('is-tick');
        }
      } else {
        el.textContent = `${hour}:${minute}:${second}`;
      }
    });
    lastSecond = second;
  };
  tickClock();
  every(tickClock, 1000);
  queryAll('[data-year]').forEach((el) => (el.textContent = String(new Date().getFullYear())));
  const isMac = /Mac|iPhone|iPad|iPod/.test(navigator.platform);
  queryAll<HTMLElement>('[data-command-key]').forEach((el) => {
    el.textContent = isMac ? '⌘ K' : 'Ctrl K';
  });

  /* ---------- Typewriter ---------- */
  const heading = query<HTMLElement>('[data-typewriter]');
  if (heading && !reduced) {
    const lines = Array.from(heading.querySelectorAll<HTMLElement>('[data-type-line]'));
    const chars: HTMLElement[] = [];
    lines.forEach((line) => {
      const text = line.textContent ?? '';
      line.textContent = '';
      line.setAttribute('aria-hidden', 'true');
      Array.from(text).forEach((char) => {
        const span = document.createElement('span');
        span.className = 'type-char';
        span.textContent = char === ' ' ? '\u00A0' : char;
        line.append(span);
        chars.push(span);
      });
    });
    if (chars.length) {
      heading.classList.add('is-typing');
      let index = 0;
      const step = () => {
        if (index >= chars.length) {
          later(() => heading.classList.remove('is-typing'), 180);
          return;
        }
        chars[index]?.classList.add('is-on');
        index += 1;
        later(step, 72);
      };
      later(step, 360);
    }
  }

  /* ---------- Scroll: nav glass, progress, floating to-top ---------- */
  const toTop = query<HTMLButtonElement>('[data-to-top-float]');
  const updateScroll = () => {
    query('[data-nav]')?.classList.toggle('is-scrolled', scrollY > 24);
    const max = document.documentElement.scrollHeight - innerHeight;
    query<HTMLElement>('[data-progress]')?.style.setProperty(
      'transform',
      `scaleX(${max > 0 ? Math.min(1, scrollY / max) : 0})`,
    );
    toTop?.classList.toggle('is-visible', scrollY > 520);
  };
  listen(window, 'scroll', updateScroll, { passive: true });
  listen(window, 'resize', updateScroll, { passive: true });
  updateScroll();

  if (toTop) {
    const handler = () => window.scrollTo({ top: 0, behavior: reduced ? 'auto' : 'smooth' });
    toTop.addEventListener('click', handler);
    disposers.push(() => toTop.removeEventListener('click', handler));
  }

  /* ---------- Smooth same-page anchors ---------- */
  queryAll<HTMLAnchorElement>('a[href^="#"]').forEach((link) => {
    const handler = (event: Event) => {
      const hash = link.getAttribute('href');
      if (!hash || hash === '#') return;
      const target = document.querySelector<HTMLElement>(hash);
      if (!target) return;
      event.preventDefault();
      target.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'start' });
      try {
        history.pushState(null, '', hash);
      } catch {
        /* history may be unavailable */
      }
      target.setAttribute('tabindex', '-1');
      target.focus({ preventScroll: true });
    };
    link.addEventListener('click', handler);
    disposers.push(() => link.removeEventListener('click', handler));
  });

  /* ---------- Cursor glow + spotlight + parallax ---------- */
  if (fine && !reduced) {
    const glow = query<HTMLElement>('[data-cursor-glow]');
    let pointerX = 0;
    let pointerY = 0;
    let glowFrame = 0;
    const renderGlow = () => {
      glowFrame = 0;
      if (glow) glow.style.transform = `translate3d(${pointerX}px, ${pointerY}px, 0)`;
    };
    const onPointerMove = (event: Event) => {
      const e = event as PointerEvent;
      pointerX = e.clientX;
      pointerY = e.clientY;
      glow?.classList.add('is-active');
      if (!glowFrame) glowFrame = requestAnimationFrame(renderGlow);
    };
    listen(window, 'pointermove', onPointerMove, { passive: true });
    disposers.push(() => cancelAnimationFrame(glowFrame));

    queryAll<HTMLElement>('[data-spotlight]').forEach((el) => {
      const handler = (event: Event) => {
        const e = event as PointerEvent;
        const rect = el.getBoundingClientRect();
        el.style.setProperty('--px', `${e.clientX - rect.left}px`);
        el.style.setProperty('--py', `${e.clientY - rect.top}px`);
      };
      el.addEventListener('pointermove', handler, { passive: true });
      disposers.push(() => el.removeEventListener('pointermove', handler));
    });

    queryAll<HTMLElement>('[data-parallax]').forEach((el) => {
      const move = (event: Event) => {
        const e = event as PointerEvent;
        const rect = el.getBoundingClientRect();
        const dx = (e.clientX - rect.left) / Math.max(1, rect.width) - 0.5;
        const dy = (e.clientY - rect.top) / Math.max(1, rect.height) - 0.5;
        el.style.setProperty('--mx', `${dx * 10}px`);
        el.style.setProperty('--my', `${dy * 10}px`);
      };
      const reset = () => {
        el.style.setProperty('--mx', '0px');
        el.style.setProperty('--my', '0px');
      };
      el.addEventListener('pointermove', move, { passive: true });
      el.addEventListener('pointerleave', reset);
      disposers.push(() => {
        el.removeEventListener('pointermove', move);
        el.removeEventListener('pointerleave', reset);
      });
    });
  }

  /* ---------- Copy buttons ---------- */
  const copyText = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      toast('已复制');
      return true;
    } catch {
      toast('复制失败，请手动复制');
      return false;
    }
  };

  const markCopied = (button: HTMLElement) => {
    const label = button.querySelector<HTMLElement>('.copy-label');
    const original = label?.textContent ?? 'COPY';
    button.classList.add('is-copied');
    if (label) label.textContent = 'COPIED';
    later(() => {
      button.classList.remove('is-copied');
      if (label) label.textContent = original;
    }, 2000);
  };

  queryAll<HTMLElement>('[data-copy]').forEach((button) => {
    const handler = () => {
      void copyText(button.dataset.copy || '').then((ok) => {
        if (ok) markCopied(button);
      });
    };
    button.addEventListener('click', handler);
    disposers.push(() => button.removeEventListener('click', handler));
  });

  /* ---------- Command palette ---------- */
  const palette = query<HTMLElement>('[data-cp]');
  const paletteInput = query<HTMLInputElement>('[data-cp-input]');
  const paletteList = query<HTMLElement>('[data-cp-list]');
  let previousFocus: HTMLElement | null = null;

  const buildCommands = (): Command[] => [
    ...queryAll<HTMLAnchorElement>('.nav-links a').map((link) => ({
      label: `跳转：${link.textContent?.trim() || ''}`,
      hint: '页面',
      run: () => link.click(),
    })),
    ...queryAll<HTMLAnchorElement>('a[data-command]').map((link) => ({
      label: link.textContent?.trim() || '',
      hint: '外部链接',
      run: () => window.open(link.href, '_blank', 'noopener,noreferrer'),
    })),
    { label: '切换明暗主题', hint: '操作', run: toggleTheme },
    ...queryAll<HTMLElement>('[data-copy]').map((button) => ({
      label: `复制：${button.dataset.copyLabel || ''}`,
      hint: '操作',
      run: () => {
        const value = button.dataset.copy;
        if (value) void copyText(value).then((ok) => ok && markCopied(button));
      },
    })),
  ];

  let commands: Command[] = [];
  let items: { command: Command; el: HTMLButtonElement }[] = [];
  let visible: { command: Command; el: HTMLButtonElement }[] = [];
  let selected = 0;
  let empty: HTMLElement | null = null;

  const setActive = (next: number) => {
    if (!visible.length) return;
    selected = (next + visible.length) % visible.length;
    visible.forEach((item, index) => item.el.classList.toggle('is-active', index === selected));
    visible[selected]?.el.scrollIntoView({ block: 'nearest' });
  };

  const applyFilter = (value: string) => {
    const needle = value.trim().toLowerCase();
    visible = items.filter(
      ({ command }) => !needle || `${command.label} ${command.hint}`.toLowerCase().includes(needle),
    );
    const visibleElements = new Set(visible.map(({ el }) => el));
    items.forEach(({ el }) => {
      el.hidden = !visibleElements.has(el);
    });
    if (empty) empty.hidden = visible.length > 0;
    selected = 0;
    items.forEach(({ el }) => el.classList.remove('is-active'));
    if (visible.length) {
      visible[0]?.el.classList.add('is-active');
      visible[0]?.el.scrollIntoView({ block: 'nearest' });
    }
  };

  const buildPalette = () => {
    if (!paletteList) return;
    paletteList.replaceChildren();
    commands = buildCommands();
    items = commands.map((command) => {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'cp-item';
      const icon = document.createElement('span');
      icon.className = 'ico';
      icon.textContent = '↗';
      const label = document.createElement('span');
      label.className = 'label';
      label.textContent = command.label;
      const hint = document.createElement('span');
      hint.className = 'hint';
      hint.textContent = command.hint;
      button.append(icon, label, hint);
      button.addEventListener('click', () => {
        closePalette();
        command.run();
      });
      paletteList.append(button);
      return { command, el: button };
    });
    empty = document.createElement('p');
    empty.className = 'cp-empty';
    empty.textContent = '没有找到匹配的命令';
    empty.hidden = true;
    paletteList.append(empty);
    applyFilter('');
  };

  const openPalette = () => {
    if (!palette) return;
    setMenu(false);
    previousFocus = document.activeElement as HTMLElement;
    palette.classList.add('is-open');
    palette.setAttribute('aria-hidden', 'false');
    document.body.classList.add('is-locked');
    if (paletteInput) paletteInput.value = '';
    buildPalette();
    paletteInput?.focus();
  };

  const closePalette = () => {
    if (!palette?.classList.contains('is-open')) return;
    palette.classList.remove('is-open');
    palette.setAttribute('aria-hidden', 'true');
    document.body.classList.remove('is-locked');
    previousFocus?.focus?.();
  };

  const openButton = query('[data-command-open]');
  const onOpenClick = () => openPalette();
  openButton?.addEventListener('click', onOpenClick);
  if (openButton) disposers.push(() => openButton.removeEventListener('click', onOpenClick));

  if (palette) {
    const onPaletteClick = (event: Event) => {
      if (event.target === palette) closePalette();
    };
    palette.addEventListener('click', onPaletteClick);
    disposers.push(() => palette.removeEventListener('click', onPaletteClick));
  }

  if (paletteInput) {
    const onInput = () => applyFilter(paletteInput.value);
    paletteInput.addEventListener('input', onInput);
    disposers.push(() => paletteInput.removeEventListener('input', onInput));
  }

  const isPaletteOpen = () => Boolean(palette?.classList.contains('is-open'));

  const onKeydown = (event: KeyboardEvent) => {
    if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
      event.preventDefault();
      isPaletteOpen() ? closePalette() : openPalette();
      return;
    }
    if (event.key === 'Escape') {
      if (isPaletteOpen()) closePalette();
      else setMenu(false);
      return;
    }
    if (event.key === 'Tab' && palette && isPaletteOpen()) {
      const focusable = Array.from(
        palette.querySelectorAll<HTMLElement>('input, button:not([disabled]), a[href]'),
      ).filter((el) => el.offsetParent !== null);
      if (!focusable.length) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
      return;
    }
    if (!isPaletteOpen() || !visible.length) return;
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault();
      setActive(selected + (event.key === 'ArrowDown' ? 1 : -1));
      return;
    }
    if (event.key === 'Enter') {
      event.preventDefault();
      const target = visible[selected];
      if (!target) return;
      target.el.classList.add('is-pressing');
      const command = target.command;
      later(() => {
        target.el.classList.remove('is-pressing');
        closePalette();
        command.run();
      }, 130);
    }
  };
  document.addEventListener('keydown', onKeydown);
  disposers.push(() => document.removeEventListener('keydown', onKeydown));

  /* ---------- Hero particle field ---------- */
  const canvas = query<HTMLCanvasElement>('[data-particle-field]');
  if (canvas && fine && !reduced) {
    const ctx = canvas.getContext('2d');
    const host = canvas.closest<HTMLElement>('.particle-field');
    if (ctx && host) {
      const points: { x: number; y: number; vx: number; vy: number; r: number }[] = [];
      const pointer = { x: -9999, y: -9999 };
      let width = 0;
      let height = 0;
      let running = false;
      let raf = 0;

      const seed = () => {
        const rect = host.getBoundingClientRect();
        if (!rect.width || !rect.height) return;
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        width = rect.width;
        height = rect.height;
        canvas.width = Math.round(width * dpr);
        canvas.height = Math.round(height * dpr);
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        const count = Math.round(Math.min(58, Math.max(20, (width * height) / 30000)));
        points.length = 0;
        for (let i = 0; i < count; i += 1) {
          points.push({
            x: Math.random() * width,
            y: Math.random() * height,
            vx: (Math.random() - 0.5) * 0.24,
            vy: (Math.random() - 0.5) * 0.24,
            r: Math.random() * 1.1 + 0.35,
          });
        }
      };

      const draw = () => {
        raf = 0;
        if (!running) return;
        ctx.clearRect(0, 0, width, height);
        const link = 118;
        for (let i = 0; i < points.length; i += 1) {
          const p = points[i];
          p.x += p.vx;
          p.y += p.vy;
          if (p.x < -8) p.x = width + 8;
          if (p.x > width + 8) p.x = -8;
          if (p.y < -8) p.y = height + 8;
          if (p.y > height + 8) p.y = -8;

          const dx = pointer.x - p.x;
          const dy = pointer.y - p.y;
          const dist = Math.hypot(dx, dy);
          if (dist < 150 && dist > 0.001) {
            const force = (1 - dist / 150) * 0.016;
            p.vx += (dx / dist) * force;
            p.vy += (dy / dist) * force;
          }
          p.vx *= 0.994;
          p.vy *= 0.994;
          const speed = Math.hypot(p.vx, p.vy);
          if (speed > 0.6) {
            p.vx = (p.vx / speed) * 0.6;
            p.vy = (p.vy / speed) * 0.6;
          }

          for (let j = i + 1; j < points.length; j += 1) {
            const q = points[j];
            const d = Math.hypot(q.x - p.x, q.y - p.y);
            if (d > link) continue;
            ctx.beginPath();
            ctx.moveTo(p.x, p.y);
            ctx.lineTo(q.x, q.y);
            ctx.strokeStyle = `rgba(138, 201, 214, ${(1 - d / link) * 0.12})`;
            ctx.lineWidth = 0.6;
            ctx.stroke();
          }

          ctx.beginPath();
          ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(138, 201, 214, ${0.24 + p.r * 0.16})`;
          ctx.fill();
        }
        raf = requestAnimationFrame(draw);
      };

      const start = () => {
        if (running) return;
        running = true;
        if (!raf) raf = requestAnimationFrame(draw);
      };

      const stop = () => {
        running = false;
        if (raf) cancelAnimationFrame(raf);
        raf = 0;
      };

      seed();
      const onResize = () => {
        seed();
      };
      const onPointer = (event: Event) => {
        const e = event as PointerEvent;
        const rect = host.getBoundingClientRect();
        pointer.x = e.clientX - rect.left;
        pointer.y = e.clientY - rect.top;
      };
      const onLeave = () => {
        pointer.x = -9999;
        pointer.y = -9999;
      };

      window.addEventListener('resize', onResize, { passive: true });
      window.addEventListener('pointermove', onPointer, { passive: true });
      host.addEventListener('pointerleave', onLeave);

      let visibleObserver: IntersectionObserver | null = null;
      if ('IntersectionObserver' in window) {
        visibleObserver = new IntersectionObserver(
          (entries) => {
            const entry = entries[0];
            if (entry?.isIntersecting) start();
            else stop();
          },
          { threshold: 0.01 },
        );
        visibleObserver.observe(host);
      } else {
        start();
      }

      const onVisibility = () => {
        if (document.hidden) stop();
        else if (host.getBoundingClientRect().bottom > 0) start();
      };
      document.addEventListener('visibilitychange', onVisibility);

      disposers.push(() => {
        stop();
        visibleObserver?.disconnect();
        window.removeEventListener('resize', onResize);
        window.removeEventListener('pointermove', onPointer);
        host.removeEventListener('pointerleave', onLeave);
        document.removeEventListener('visibilitychange', onVisibility);
      });
    }
  }

  /* ---------- Cleanup ---------- */
  return () => {
    disposers.forEach((fn) => fn());
    timeouts.forEach((id) => clearTimeout(id));
    intervals.forEach((id) => clearInterval(id));
    frames.forEach((id) => cancelAnimationFrame(id));
    document.body.classList.remove('is-locked');
  };
}

let cleanup: Cleanup | null = null;
let bootedBody: HTMLElement | null = null;

function boot() {
  cleanup?.();
  cleanup = initSite();
  bootedBody = document.body;
}

boot();
document.addEventListener('astro:after-swap', () => {
  if (document.body === bootedBody) return;
  boot();
});
