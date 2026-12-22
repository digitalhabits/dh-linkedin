// Blurs people out of a real LinkedIn page, for store screenshots and the
// demo video: names, headlines, @mentions and anything else that links to a
// person or organisation, every photo and video, and adverts. Post text
// stays readable.
//
// It does not catch a name written in plain text, such as "Well said, Anna" in a
// comment or "Anna and millions more use Premium" in an advert. Look for those,
// and set window.BLUR_FEED_HIDE = ['Anna'] before it runs: any short line or
// paragraph that holds one of these words is blurred whole.
//
// Paste into the console on linkedin.com (or inject it from a recording
// script). Nothing is sent anywhere; reloading the page undoes it.
//
// To leave someone sharp (yourself, your own organisation), set before it
// runs: window.BLUR_FEED_KEEP = ['/in/your-name/', '/company/your-org/'];
// Their links, photos (wherever the same photo appears) and the profile card
// that holds them stay as they are.

(() => {
  const KEEP = window.BLUR_FEED_KEEP || [];
  const CSS = `
    a[href*="/in/"], a[href*="/company/"], a[href*="/school/"],
    a[href*="/showcase/"], a[href*="/groups/"], a[href*="/events/"],
    a[href*="/newsletters/"], a[href*="/pulse/"],
    [data-blur-feed-actor],
    /* older-design pages */
    .update-components-actor__meta, .presence-entity__image {
      /* 5px was not enough: a name could be made out once the picture was shrunk. */
      filter: blur(12px) !important;
    }
    img:not([alt="LinkedIn"]), video, canvas, iframe:not([srcdoc]),
    [style*="background-image"] {
      filter: blur(14px) !important;
    }
    [data-blur-keep][data-blur-keep][data-blur-keep] {
      filter: none !important;
    }
  `;

  const isKept = (a) => KEEP.some((k) => a.getAttribute('href')?.includes(k));

  // Links to the kept people, the photos in them, the same photos anywhere
  // else (the Me menu, Messaging), and the sidebar card that holds them.
  const markKept = (root) => {
    if (!KEEP.length) return;
    const photos = new Set();
    for (const a of root.querySelectorAll('a[href]')) {
      if (!isKept(a)) continue;
      a.setAttribute('data-blur-keep', '');
      for (const img of a.querySelectorAll('img')) { img.setAttribute('data-blur-keep', ''); photos.add(photoId(img.src)); }
      const card = a.closest('aside');
      if (card) for (const el of card.querySelectorAll('img, [style*="background-image"], a')) el.setAttribute('data-blur-keep', '');
    }
    for (const src of photos) keptPhotos.add(src);
    for (const img of root.querySelectorAll('img')) if (keptPhotos.has(photoId(img.src))) img.setAttribute('data-blur-keep', '');
  };
  const keptPhotos = new Set();
  // The same photo comes in several sizes; its id is the same in each.
  const photoId = (src) => src.match(/\/image\/(?:v2\/)?([^/]+)/)?.[1] ?? src;

  const add = (root) => {
    if (root.querySelector?.(':scope > style[data-blur-feed]')) return;
    const style = document.createElement('style');
    style.dataset.blurFeed = '';
    style.textContent = CSS;
    (root === document ? document.head : root).appendChild(style);
  };

  // Some parts of LinkedIn (the Messaging box) are drawn in shadow roots,
  // which page-wide styles do not reach: add the styles to each of those too.
  // The author's headline sits beside the link to their profile, not in it:
  // blur the block that holds both, short of the post text.
  const markActors = () => {
    const people = 'a[href*="/in/"], a[href*="/company/"], a[href*="/school/"], a[href*="/showcase/"]';
    const stop = 'img, figure, video, [data-view-name="feed-commentary"], [data-testid="expandable-text-box"]';
    for (const a of document.querySelectorAll(people)) {
      if (a.querySelector('img, figure') || a.closest('[data-view-name="feed-commentary"], [data-testid="expandable-text-box"]')) continue;
      let block = a;
      for (let up = a.parentElement, i = 0; up && i < 6; up = up.parentElement, i++) {
        if (up.querySelector(stop)) break;
        block = up;
      }
      if (block !== a && !(KEEP.length && [...block.querySelectorAll('a[href]')].some(isKept))) {
        block.setAttribute('data-blur-feed-actor', '');
      }
    }
  };

  // The smallest element around each of the words in BLUR_FEED_HIDE.
  const HIDE = window.BLUR_FEED_HIDE || [];
  const markHidden = (root) => {
    if (!HIDE.length) return;
    const walk = document.createTreeWalker(root === document ? document.body : root, NodeFilter.SHOW_TEXT);
    while (walk.nextNode()) {
      if (HIDE.some((word) => walk.currentNode.data.includes(word))) {
        walk.currentNode.parentElement?.setAttribute('data-blur-feed-actor', '');
      }
    }
  };

  const sweep = () => {
    markHidden(document);
    markActors();
    add(document);
    markKept(document);
    for (const el of document.querySelectorAll('*')) if (el.shadowRoot) { add(el.shadowRoot); markKept(el.shadowRoot); markHidden(el.shadowRoot); }
  };
  sweep();
  setInterval(sweep, 500);
})();
