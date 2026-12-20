// Activate the compact navigation before paint. With scripts disabled links stay visible.
document.documentElement.classList.add('js');
document.addEventListener('DOMContentLoaded', () => {
  const button = document.querySelector('.menu');
  const nav = document.getElementById('nav');
  const narrow = matchMedia('(max-width: 920px)');
  const showMenu = visible => {
    button.setAttribute('aria-expanded', String(visible));
    button.querySelector('span').textContent = visible ? 'Sluiten' : 'Menu';
  };
  const close = () => showMenu(false);
  const open = () => button.getAttribute('aria-expanded') === 'true';
  button.addEventListener('click', () => showMenu(!open()));
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && open()) { close(); button.focus(); }
  });
  document.addEventListener('click', e => {
    if (open() && !button.contains(e.target)) close();
  });
  document.addEventListener('focusin', e => {
    if (open() && !nav.contains(e.target) && !button.contains(e.target)) close();
  });
  narrow.addEventListener('change', close);
  const time = document.querySelector('.location time');
  if (time) {
    const clock = new Intl.DateTimeFormat('nl-NL', {timeZone:'Europe/Amsterdam', hourCycle:'h23',hour:'2-digit', minute:'2-digit', second:'2-digit'});
    const updateTime = () => {
      if (document.hidden) return;
      const str = clock.format(new Date()), [h,m] = str.split(':').map(Number);
      time.textContent = str;
      document.querySelector('#hour').setAttribute('transform', 'rotate('+(h%12*30+m*.5)+' 12 12)');
      document.querySelector('#minute').setAttribute('transform', 'rotate('+(m*6)+' 12 12)');
    };
    updateTime();
    setInterval(updateTime, 1000);
  }
});
