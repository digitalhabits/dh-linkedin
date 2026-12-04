// Swaps the people and posts on a LinkedIn feed for made-up ones, so the
// store screenshots show no real person's name, photo or post.
//
// Paste into the console on linkedin.com/feed (with the extension on), then
// take the screenshot. Nothing is sent anywhere; reloading the page undoes it.

(() => {
  const PEOPLE = [
    {
      name: 'Amara Okafor',
      headline: 'Learning designer · helping teams work with fewer interruptions',
      text: 'Tried something new this month: no meetings before 11. Two quiet hours every morning, and the team got more done than in the whole of last quarter. Small change, big difference.',
    },
    {
      name: 'Jonas Berg',
      headline: 'Head of People at Northwind Studio',
      text: 'What is one habit that made your workday feel lighter this year? Mine: closing every tab at five, so tomorrow starts with a blank page.',
      picture: true,
    },
    {
      name: 'Priya Raman',
      headline: 'PhD researcher, human–computer interaction',
      text: 'Paper out today! We followed 300 people for six weeks to see how small changes to their phones changed how they felt about them. The short version: defaults matter more than willpower.',
    },
    {
      name: 'Tomás Ruiz',
      headline: 'Product manager · building tools for small teams',
      text: 'A quieter feed is a choice you can make. Unfollow freely, mute generously, and keep the people who make you think.',
    },
    {
      name: 'Hana Sato',
      headline: 'Teacher and writer',
      text: 'Our students designed their own phone rules for the school trip. They were stricter than anything we would have dared to suggest, and they kept to them.',
    },
  ];

  const COLOURS = ['#2a9d8f', '#1b3d4a', '#b5835a', '#6d597a', '#457b9d'];

  const avatar = (name, i) => {
    const initials = name.split(' ').map((w) => w[0]).join('').slice(0, 2);
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="96" height="96"><rect width="96" height="96" fill="${COLOURS[i % COLOURS.length]}"/><text x="48" y="60" font-family="-apple-system,Helvetica,Arial" font-size="38" font-weight="600" fill="#fff" text-anchor="middle">${initials}</text></svg>`;
    return 'data:image/svg+xml,' + encodeURIComponent(svg);
  };

  // A calm, made-up picture: a desk by a window at sunrise.
  const PICTURE = 'data:image/svg+xml,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="675" viewBox="0 0 1200 675">
    <defs><linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f6d8b8"/><stop offset="1" stop-color="#f5f1ea"/></linearGradient></defs>
    <rect width="1200" height="675" fill="#e9e2d6"/>
    <rect x="160" y="70" width="520" height="380" rx="8" fill="url(#sky)" stroke="#1b3d4a" stroke-width="10"/>
    <line x1="420" y1="70" x2="420" y2="450" stroke="#1b3d4a" stroke-width="8"/>
    <circle cx="560" cy="330" r="56" fill="#f2a65a"/>
    <path d="M160 400 Q300 330 420 380 T680 360 V450 H160 Z" fill="#2a9d8f" opacity="0.8"/>
    <rect x="0" y="500" width="1200" height="175" fill="#b5835a"/>
    <rect x="760" y="380" width="250" height="140" rx="10" fill="#1b3d4a"/>
    <rect x="850" y="520" width="70" height="14" fill="#1b3d4a"/>
    <rect x="300" y="455" width="120" height="70" rx="6" fill="#fff"/>
    <rect x="420" y="470" width="24" height="34" rx="12" fill="none" stroke="#fff" stroke-width="8"/>
  </svg>`);

  // LinkedIn redraws its own feed now and then, which would bring the real
  // posts back. Work on a copy of the feed instead, and hide the original.
  const original = document.querySelector('[componentkey^="container-update-list"]');
  const list = original.cloneNode(true);
  original.style.display = 'none';
  original.after(list);

  // Every photo of a person on the page (nav, messaging, composer) first.
  for (const img of document.querySelectorAll('img')) {
    if (/media\.licdn|media-exp/.test(img.src) && !original.contains(img)) {
      img.src = avatar('Alex Lee', 4);
      img.srcset = '';
    }
  }

  const cards = [...list.querySelectorAll('[role="listitem"][componentkey^="update-card"]')];
  const real = cards.filter(
    (c) =>
      c.querySelector('[data-testid="expandable-text-box"]') &&
      !c.matches('[data-lt-promoted], [data-lt-house-ad]')
  );

  // Keep as many posts as there are stand-ins; drop everything else in the list
  // (suggestions, carousels, posts without text).
  const keep = new Set(real.slice(0, PEOPLE.length));
  for (const item of list.querySelectorAll('[role="listitem"][componentkey]')) {
    if (!keep.has(item)) item.remove();
  }

  [...keep].forEach((card, i) => {
    const p = PEOPLE[i];
    const inner = card.querySelector(':scope > div > div');

    // "Someone likes this" above the post.
    for (const hr of inner.querySelectorAll(':scope > hr')) {
      hr.previousElementSibling?.remove();
      hr.remove();
    }

    // Author row: the first text is the name, the third the headline.
    const author = [...inner.children].find((el) => el.querySelector('a') && !el.matches('p'));
    const texts = [];
    const walk = document.createTreeWalker(author, NodeFilter.SHOW_TEXT);
    let n;
    while ((n = walk.nextNode())) if (n.textContent.trim()) texts.push(n);
    if (texts[0]) texts[0].textContent = p.name;
    const headline = texts.find((t, k) => k > 0 && t.textContent.trim().length > 8);
    if (headline) headline.textContent = p.headline;
    for (const img of author.querySelectorAll('img')) {
      img.src = avatar(p.name, i);
      img.srcset = '';
    }

    // Post text.
    const box = card.querySelector('[data-testid="expandable-text-box"]');
    box.textContent = p.text;

    // Pictures, videos and link cards between the text and the action row.
    let el = [...inner.children].find((c) => c.contains(box));
    const actionRow = inner.lastElementChild;
    for (let next = el?.nextElementSibling; next && next !== actionRow; ) {
      const after = next.nextElementSibling;
      next.remove();
      next = after;
    }
    if (p.picture && el) {
      // (LinkedIn refuses innerHTML, so the picture is built element by element.)
      const media = document.createElement('div');
      const img = document.createElement('img');
      img.src = PICTURE;
      img.alt = '';
      img.style.cssText = 'display:block;width:100%;height:auto';
      media.append(img);
      media.style.cssText = 'margin:8px 0 4px;overflow:hidden';
      el.after(media);
    }

    // Comments shown under the post.
    for (let node = actionRow; node && node !== card; node = node.parentElement) {
      while (node.nextElementSibling) node.nextElementSibling.remove();
    }

    // Faces in the reactions and the "act as" switcher.
    for (const img of actionRow.querySelectorAll('img[src*="media.licdn"], img[src*="media-exp"]')) {
      img.src = avatar('Alex Lee', 4);
      img.srcset = '';
    }
  });

  // The Messaging bubble in the corner, with your photo and chats.
  const outlet = document.getElementById('interop-outlet');
  if (outlet) outlet.style.display = 'none';

  window.scrollTo(0, 0);
  return `${keep.size} posts swapped`;
})();
