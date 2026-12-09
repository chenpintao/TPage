const $ = <T extends Element>(selector: string) => document.querySelector<T>(selector);
const all = <T extends Element>(selector: string) => Array.from(document.querySelectorAll<T>(selector));
const root = document.documentElement;
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const menu = $('[data-mobile-menu]');
const menuButton = $<HTMLButtonElement>('[data-menu-toggle]');
const palette = $<HTMLElement>('[data-cp]');
const input = $<HTMLInputElement>('[data-cp-input]');
const list = $<HTMLElement>('[data-cp-list]');
let previousFocus: HTMLElement | null = null;

function setMenu(open: boolean) {
  menu?.classList.toggle('is-open', open);
  menu?.setAttribute('aria-hidden', String(!open));
  menuButton?.setAttribute('aria-expanded', String(open));
  menuButton?.setAttribute('aria-label', open ? '关闭菜单' : '打开菜单');
  document.body.classList.toggle('is-locked', open);
}
menuButton?.addEventListener('click', () => setMenu(menuButton.getAttribute('aria-expanded') !== 'true'));
all('[data-menu-link]').forEach(link => link.addEventListener('click', () => setMenu(false)));

function toggleTheme() {
  const theme = root.dataset.theme === 'light' ? 'dark' : 'light';
  root.dataset.theme = theme;
  try { localStorage.setItem('theme', theme); } catch { /* storage can be unavailable */ }
  $<HTMLMetaElement>('[data-theme-color]')?.setAttribute('content', theme === 'light' ? '#eef2f7' : '#06080c');
}
$('[data-theme-toggle]')?.addEventListener('click', toggleTheme);

let toastTimer = 0;
function toast(message: string) {
  const el = $<HTMLElement>('[data-toast]');
  if (!el) return;
  el.textContent = message;
  el.classList.add('is-visible');
  clearTimeout(toastTimer);
  toastTimer = window.setTimeout(() => el.classList.remove('is-visible'), 2500);
}
async function copy(text: string) {
  try { await navigator.clipboard.writeText(text); toast('已复制'); }
  catch { toast('复制失败，请手动复制'); }
}
all<HTMLElement>('[data-copy]').forEach(button => button.addEventListener('click', () => void copy(button.dataset.copy || '')));

const reveal = all<HTMLElement>('[data-reveal]');
if ('IntersectionObserver' in window && !reduced.matches) {
  root.classList.add('js');
  const observer = new IntersectionObserver(entries => entries.forEach(entry => {
    if (entry.isIntersecting) { entry.target.classList.add('is-visible'); observer.unobserve(entry.target); }
  }), { threshold: 0.08 });
  reveal.forEach(el => { el.style.setProperty('--reveal-delay', `${Number(el.dataset.delay) || 0}ms`); observer.observe(el); });
} else reveal.forEach(el => el.classList.add('is-visible'));

function updateScroll() {
  $('[data-nav]')?.classList.toggle('is-scrolled', scrollY > 24);
  const max = document.documentElement.scrollHeight - innerHeight;
  $<HTMLElement>('[data-progress]')?.style.setProperty('transform', `scaleX(${max > 0 ? scrollY / max : 0})`);
}
window.addEventListener('scroll', updateScroll, { passive: true });
updateScroll();

function clock() {
  const time = new Intl.DateTimeFormat(root.lang || undefined, { timeZone: root.dataset.timezone || undefined, hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false }).format(new Date());
  all('[data-clock]').forEach(el => el.textContent = time);
}
clock(); setInterval(clock, 1000);
all('[data-year]').forEach(el => el.textContent = String(new Date().getFullYear()));

if (matchMedia('(pointer: fine)').matches && !reduced.matches) {
  const glow = $<HTMLElement>('[data-cursor-glow]');
  window.addEventListener('pointermove', event => { if (glow) { glow.style.transform = `translate3d(${event.clientX}px, ${event.clientY}px, 0)`; glow.classList.add('is-active'); } }, { passive: true });
  all<HTMLElement>('[data-spotlight]').forEach(el => el.addEventListener('pointermove', event => {
    const r = el.getBoundingClientRect(); el.style.setProperty('--px', `${event.clientX - r.left}px`); el.style.setProperty('--py', `${event.clientY - r.top}px`);
  }));
}

type Command = { label: string; hint: string; run: () => void };
const commands: Command[] = [
  ...all<HTMLAnchorElement>('.nav-links a').map(link => ({ label: `跳转：${link.textContent?.trim() || ''}`, hint: '页面', run: () => { location.href = link.getAttribute('href') || '#top'; } })),
  ...all<HTMLAnchorElement>('a[data-command]').map(link => ({ label: link.textContent?.trim() || '', hint: '外部链接', run: () => { window.open(link.href, '_blank', 'noopener,noreferrer'); } })),
  { label: '切换明暗主题', hint: '操作', run: toggleTheme },
  ...all<HTMLElement>('[data-copy]').map(button => ({ label: `复制：${button.dataset.copyLabel || ''}`, hint: '操作', run: () => { if (button.dataset.copy) void copy(button.dataset.copy); } })),
];
let filtered = commands;
let selected = 0;
function renderCommands() {
  if (!list) return;
  list.replaceChildren();
  if (!filtered.length) { list.textContent = '没有找到匹配的命令'; return; }
  filtered.forEach((command, index) => {
    const button = document.createElement('button'); button.type = 'button'; button.className = `cp-item${index === selected ? ' is-active' : ''}`;
    const icon = document.createElement('span'); icon.className = 'ico'; icon.textContent = '↗';
    const label = document.createElement('span'); label.className = 'label'; label.textContent = command.label;
    const hint = document.createElement('span'); hint.className = 'hint'; hint.textContent = command.hint;
    button.append(icon, label, hint); button.addEventListener('click', () => { closePalette(); command.run(); }); list.append(button);
  });
}
function openPalette() {
  if (!palette) return;
  setMenu(false); previousFocus = document.activeElement as HTMLElement; palette.classList.add('is-open'); palette.setAttribute('aria-hidden', 'false'); document.body.classList.add('is-locked');
  if (input) input.value = ''; filtered = commands; selected = 0; renderCommands(); input?.focus();
}
function closePalette() { palette?.classList.remove('is-open'); palette?.setAttribute('aria-hidden', 'true'); document.body.classList.remove('is-locked'); previousFocus?.focus(); }
$('[data-command-open]')?.addEventListener('click', openPalette);
palette?.addEventListener('click', event => { if (event.target === palette) closePalette(); });
input?.addEventListener('input', () => { const query = input.value.trim().toLowerCase(); filtered = commands.filter(c => `${c.label} ${c.hint}`.toLowerCase().includes(query)); selected = 0; renderCommands(); });
document.addEventListener('keydown', event => {
  if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') { event.preventDefault(); palette?.classList.contains('is-open') ? closePalette() : openPalette(); return; }
  if (event.key === 'Escape') { if (palette?.classList.contains('is-open')) closePalette(); else setMenu(false); return; }
  if (event.key === 'Tab' && palette?.classList.contains('is-open')) {
    const focusable = Array.from(palette.querySelectorAll<HTMLElement>('input, button:not([disabled]), a[href]'));
    if (!focusable.length) return;
    const first = focusable[0];
    const last = focusable[focusable.length - 1];
    if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
    else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
  }
  if (!palette?.classList.contains('is-open') || !filtered.length) return;
  if (event.key === 'ArrowDown' || event.key === 'ArrowUp') { event.preventDefault(); selected = (selected + (event.key === 'ArrowDown' ? 1 : -1) + filtered.length) % filtered.length; renderCommands(); }
  if (event.key === 'Enter') { event.preventDefault(); const command = filtered[selected]; closePalette(); command?.run(); }
});
