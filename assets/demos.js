// The static page is a list of service summaries. Enhance it in place.
(() => {
  const section = document.querySelector('#oplossingen');
  const nav = section.querySelector('.demo-nav');
  const list = nav.querySelector('[role=tablist]');
  const tabs = [...list.children];
  const panels = tabs.map(tab => document.getElementById(tab.getAttribute('aria-controls')));
  const toggle = nav.querySelector('.demo-toggle');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let selected = 0;

  // Preserve the reader's vertical scroll position, even when a tab is off-screen.
  function revealTab(animate) {
    const tab = tabs[selected];
    const left = tab.offsetLeft;
    list.scrollTo({ left, behavior: animate && !reduced.matches ? 'smooth' : 'instant' });
  }

  function select(index, focus) {
    if (nav.classList.contains('expanded')) expand(false);
    selected = (index + tabs.length) % tabs.length;
    tabs.forEach((tab, i) => {
      tab.setAttribute('aria-selected', String(i === selected));
      tab.tabIndex = i === selected ? 0 : -1;
      panels[i].hidden = i !== selected;
    });
    if (focus) tabs[selected].focus({preventScroll:true});
    revealTab(focus);
  }

  function setup(panel, index) {
    const tab = tabs[index];
    panel.setAttribute('role','tabpanel');
    panel.setAttribute('aria-labelledby', tab.id);
    tab.addEventListener('click', () => select(index, true));
  }

  list.addEventListener('keydown', event => {
    const keys = {ArrowRight:selected + 1, ArrowLeft:selected - 1, Home:0, End:tabs.length - 1};
    if (!Object.hasOwn(keys, event.key) || event.altKey || event.ctrlKey || event.metaKey) return;
    event.preventDefault();
    select(keys[event.key], true);
  });
  function expand(open) {
    nav.classList.toggle('expanded', open);
    const caption = open ? 'Sluit' : 'Alle ' + tabs.length;
    toggle.firstElementChild.textContent = caption;
    toggle.setAttribute('aria-expanded', String(open));
    toggle.setAttribute('aria-label', open ? 'Sluit voorbeelden' : caption + ' diensten');
    revealTab(false);
  }
  toggle.addEventListener('click', () => {
    expand(!nav.classList.contains('expanded'));
    tabs[selected].focus({preventScroll:true});
  });
  nav.addEventListener('keydown', event => {
    if (event.key === 'Escape' && nav.classList.contains('expanded')) {
      expand(false);
      toggle.focus({preventScroll:true});
    }
  });

  panels.forEach(setup);
  section.classList.add('interactive');
  nav.hidden = false;
  select(0, false);
  let width = 0;
  function fit() {
    if (width === nav.clientWidth) return;
    width = nav.clientWidth;
    expand(false);
    toggle.hidden = true;
    toggle.hidden = list.scrollWidth <= width + 1;
    revealTab(false);
  }
  fit();
  if ('ResizeObserver' in window) new ResizeObserver(fit).observe(nav);
  else window.addEventListener('resize', fit);
})();
