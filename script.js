const GROUPS = [
  {
    id: 'kj',
    num: '01.1',
    kind: 'Baby & toddler',
    name: 'Baby & toddler memories',
    sub: 'Memory journals and screen-free play sets, shown through real moms.',
    views: '326K',
    viewsNote: 'views · 6 reels',
    items: [
      ['DaIR7BfCiXb', 'The memory journal every new mom needs', '299K views · 0:54'],
      ['DZmZJv9C4fy', 'Screen-free playtime for toddlers', '7.8K views · 0:40'],
      ['DeroUYeI7x8', 'Just a mom talk: moments to keep', '3.3K views · 0:55'],
      ['Da2Z2z6OtXX', 'Best seller: 500+ orders dispatched', '7.4K views · 0:26'],
      ['Dc7QlD5MyIK', "Draft your toddler's memory journal", '6.2K views · 0:53'],
      ['DezO2F3udm9', 'Give them their childhood memories', '1.9K views · 0:50']
    ]
  },
  {
    id: 'go',
    num: '01.2',
    kind: 'Hair care',
    name: 'Hair care & hair fall',
    sub: 'Hair-fall stories and one-week reviews of an organic hair oil, from five creators.',
    views: '137K',
    viewsNote: 'views · 5 reels',
    items: [
      ['DehbXuJMv-G', 'Why does your hair keep thinning?', '79.5K views · 0:58'],
      ['DfaCuVtIQb-', 'Hair care rituals learned from mom', '28.9K views · 0:45'],
      ['Df44nB5AlYN', 'Make time for yourself too', '24.9K views · 0:38'],
      ['DgxcldJxO6P', 'Sardi vs hair: one-week review', '3.5K views · 0:41'],
      ['Deo6cwoCZ3i', 'The hair oil that fixed my hair', '1:03']
    ]
  },
  {
    id: 'za',
    num: '01.3',
    kind: 'Modest fashion',
    name: 'Modest fashion',
    sub: 'Made-in-Dubai abayas: product detail and customer review reels.',
    views: '65.5K',
    viewsNote: 'views · 2 reels',
    items: [
      ['DgX32SNo2OE', 'Chestnut abaya, made in Dubai', '64.6K views · 0:19'],
      ['DgovGMOOeIG', 'Customer reviews', '966 views · 0:19']
    ]
  }
];

const TABS = [
  ['all', 'All'],
  ['kj', 'Baby & toddler'],
  ['go', 'Hair care'],
  ['za', 'Modest fashion']
];

let current = 'all';
const tabsEl = document.getElementById('tabs');
const groupsEl = document.getElementById('groups');

function render() {
  tabsEl.innerHTML = '';
  TABS.forEach(([id, label]) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'tab' + (current === id ? ' on' : '');
    button.setAttribute('aria-pressed', String(current === id));
    button.textContent = label;
    button.onclick = () => {
      current = id;
      render();
    };
    tabsEl.appendChild(button);
  });

  groupsEl.innerHTML = '';
  GROUPS.filter((g) => current === 'all' || current === g.id).forEach((g) => {
    const wrap = document.createElement('div');
    wrap.innerHTML = `
      <div class="group">
        <div>
          <div class="label accent">${g.num} · ${g.kind}</div>
          <h3 class="display">${g.name}</h3>
          <p>${g.sub}</p>
        </div>
        <div class="views">
          <b>${g.views}</b>
          <span>${g.viewsNote}</span>
        </div>
      </div>
      <div class="slider-bar">
        <span class="slider-counter"><b>1</b> / ${g.items.length}</span>
        <div class="slider-arrows">
          <button type="button" class="slider-btn prev" aria-label="Previous reel" disabled>←</button>
          <button type="button" class="slider-btn next" aria-label="Next reel"${g.items.length <= 1 ? ' disabled' : ''}>→</button>
        </div>
      </div>
      <div class="grid">
        ${g.items
          .map(
            ([code, title, meta]) => `
        <div class="card">
          <video src="videos/${code}.mp4" poster="posters/${code}.jpg" controls preload="none" playsinline></video>
          <div class="t">${title}</div>
          <div class="m">${meta}</div>
        </div>`
          )
          .join('')}
      </div>
      <div class="swipe-dots" aria-label="${g.name} slide indicators">
        ${g.items
          .map(
            (_, idx) =>
              `<button type="button" class="swipe-dot${idx === 0 ? ' on' : ''}" aria-label="Go to reel ${idx + 1}" data-index="${idx}"></button>`
          )
          .join('')}
      </div>`;

    const grid = wrap.querySelector('.grid');
    const cards = Array.from(grid.querySelectorAll('.card'));
    const dots = Array.from(wrap.querySelectorAll('.swipe-dot'));
    const counterEl = wrap.querySelector('.slider-counter');
    const prevBtn = wrap.querySelector('.slider-btn.prev');
    const nextBtn = wrap.querySelector('.slider-btn.next');
    let activeIdx = 0;

    const syncSliderState = (idx) => {
      if (idx !== activeIdx) {
        const prevVideo = cards[activeIdx] && cards[activeIdx].querySelector('video');
        if (prevVideo && !prevVideo.paused) prevVideo.pause();
        activeIdx = idx;
      }
      counterEl.innerHTML = `<b>${activeIdx + 1}</b> / ${cards.length}`;
      prevBtn.disabled = activeIdx === 0;
      nextBtn.disabled = activeIdx === cards.length - 1;
      dots.forEach((dot, i) => dot.classList.toggle('on', i === activeIdx));
    };

    const goToSlide = (idx) => {
      const clamped = Math.max(0, Math.min(cards.length - 1, idx));
      grid.scrollTo({ left: clamped * grid.clientWidth, behavior: 'smooth' });
      syncSliderState(clamped);
    };

    const updateFromScroll = () => {
      if (!cards.length || !grid.clientWidth) return;
      const idx = Math.round(grid.scrollLeft / grid.clientWidth);
      syncSliderState(Math.max(0, Math.min(cards.length - 1, idx)));
    };

    let rafId = 0;
    grid.addEventListener(
      'scroll',
      () => {
        if (rafId) return;
        rafId = requestAnimationFrame(() => {
          rafId = 0;
          updateFromScroll();
        });
      },
      { passive: true }
    );

    prevBtn.addEventListener('click', () => goToSlide(activeIdx - 1));
    nextBtn.addEventListener('click', () => goToSlide(activeIdx + 1));
    dots.forEach((dot, idx) => dot.addEventListener('click', () => goToSlide(idx)));

    groupsEl.appendChild(wrap);
  });
}

groupsEl.addEventListener(
  'play',
  (event) => {
    if (event.target.tagName !== 'VIDEO') return;
    groupsEl.querySelectorAll('video').forEach((video) => {
      if (video !== event.target && !video.paused) {
        video.pause();
      }
    });
  },
  true
);

render();
