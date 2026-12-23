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
      <div class="swipe-hint" aria-hidden="true">
        <span>Swipe left or right</span>
        <span class="accent">← →</span>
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

    const updateActiveDot = () => {
      if (!cards.length) return;
      let closestIdx = 0;
      if (grid.scrollLeft + grid.clientWidth >= grid.scrollWidth - 4) {
        closestIdx = cards.length - 1;
      } else {
        const targetLeft = grid.getBoundingClientRect().left + 16;
        let minDist = Infinity;
        cards.forEach((card, idx) => {
          const dist = Math.abs(card.getBoundingClientRect().left - targetLeft);
          if (dist < minDist) {
            minDist = dist;
            closestIdx = idx;
          }
        });
      }
      dots.forEach((dot, idx) => dot.classList.toggle('on', idx === closestIdx));
    };

    let rafId = 0;
    grid.addEventListener(
      'scroll',
      () => {
        if (rafId) return;
        rafId = requestAnimationFrame(() => {
          rafId = 0;
          updateActiveDot();
        });
      },
      { passive: true }
    );

    dots.forEach((dot, idx) => {
      dot.addEventListener('click', () => {
        grid.scrollTo({ left: Math.max(0, cards[idx].offsetLeft - 16), behavior: 'smooth' });
      });
    });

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
