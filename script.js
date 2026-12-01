document.documentElement.classList.add('js-ready');

const LINKS = {
  whatsapp: 'https://wa.me/6282113204279',
  instagram: 'https://www.instagram.com/triahadii', 
};

const status = document.getElementById('link-status');
document.querySelectorAll('[data-link]').forEach((a) => {
  const url = LINKS[a.dataset.link];
  if (url) {
    a.href = url;
    a.target = '_blank';
    a.rel = 'noopener noreferrer';
  } else {
    a.addEventListener('click', (e) => {
      e.preventDefault();
      status.textContent = `Tautan ${a.textContent} belum diisi. Buka script.js lalu isi bagian LINKS.`;
    });
  }
});

const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const items = document.querySelectorAll('[data-reveal]');

items.forEach((el) => {
  const i = [...el.parentElement.children].indexOf(el);
  el.style.setProperty('--d', Math.min(i, 5) * 0.08 + 's');
});

if (reduce || !('IntersectionObserver' in window)) {
  items.forEach((el) => el.classList.add('in'));
} else {
  const reveal = new IntersectionObserver((entries) => {
    entries.forEach((en) => {
      if (en.isIntersecting) {
        en.target.classList.add('in');
        reveal.unobserve(en.target);
      }
    });
  }, { threshold: 0.15, rootMargin: '0px 0px -8% 0px' });
  items.forEach((el) => reveal.observe(el));
}

const bar = document.getElementById('progress');
let ticking = false;

function updateBar() {
  const max = document.documentElement.scrollHeight - innerHeight;
  bar.style.transform = `scaleX(${max > 0 ? Math.min(scrollY / max, 1) : 0})`;
  ticking = false;
}

addEventListener('scroll', () => {
  if (!ticking) {
    ticking = true;
    requestAnimationFrame(updateBar);
  }
}, { passive: true });
updateBar();

const navBox = document.querySelector('.nav-links');
const navLinks = navBox.querySelectorAll('a');
const blob = navBox.querySelector('.nav-blob');
let blobReady = false;

function placeBlob(el) {
  blob.style.width = el.offsetWidth + 'px';
  blob.style.height = el.offsetHeight + 'px';
  blob.style.transform = `translate(${el.offsetLeft}px, ${el.offsetTop}px)`;
}

function moveBlob(el) {
  if (!el) {
    blob.style.opacity = '0';
    return;
  }

  if (!blobReady) {
    blob.style.transition = 'none';
    placeBlob(el);
    blob.getBoundingClientRect(); // paksa reflow
    blob.style.transition = '';
    blobReady = true;
  } else {
    placeBlob(el);
  }

  blob.style.opacity = '1';
}

const activeLink = () => navBox.querySelector('a[aria-current="true"]');

function syncBlob() {
  const a = activeLink();
  moveBlob(a);

  if (a && navBox.scrollWidth > navBox.clientWidth) {
    navBox.scrollTo({
      left: a.offsetLeft - (navBox.clientWidth - a.offsetWidth) / 2,
      behavior: 'smooth'
    });
  }
}

navLinks.forEach((l) => {
  l.addEventListener('mouseenter', () => moveBlob(l));
  l.addEventListener('focus', () => moveBlob(l));
});

navBox.addEventListener('mouseleave', syncBlob);
navBox.addEventListener('focusout', syncBlob);
addEventListener('resize', () => moveBlob(activeLink()));
addEventListener('load', () => moveBlob(activeLink()));
document.fonts?.ready.then(() => moveBlob(activeLink()));

if ('IntersectionObserver' in window) {
  const spy = new IntersectionObserver((entries) => {
    entries.forEach((en) => {
      if (en.isIntersecting) {
        navLinks.forEach((l) => {
          if (l.getAttribute('href') === '#' + en.target.id) {
            l.setAttribute('aria-current', 'true');
          } else {
            l.removeAttribute('aria-current');
          }
        });
        syncBlob();
      }
    });
  }, { rootMargin: '-45% 0px -50% 0px' });

  navLinks.forEach((l) => {
    const sec = document.querySelector(l.getAttribute('href'));
    if (sec) spy.observe(sec);
  });
}

const modal = document.getElementById('modal');

if (modal && typeof modal.showModal === 'function') {
  const mMedia = document.getElementById('m-media');
  const mKind = document.getElementById('m-kind');
  const mTitle = document.getElementById('m-title');
  const mDesc = document.getElementById('m-desc');
  const mTags = document.getElementById('m-tags');
  const mLink = document.getElementById('m-link');
  let trigger = null;

  function openPreview(card) {
    trigger = card.querySelector('.peek') || card;

    mKind.textContent =
      card.querySelector('.paper-type')?.textContent ||
      card.closest('section')?.querySelector('h2')?.textContent || '';
    mTitle.textContent = card.querySelector('h3')?.textContent || '';
    mDesc.textContent = card.dataset.desc || card.querySelector('p:not(.chips)')?.textContent || '';

    mTags.replaceChildren();
    card.querySelectorAll('.chips span').forEach((s) => mTags.append(s.cloneNode(true)));
    mTags.hidden = !mTags.children.length;

    mMedia.replaceChildren();
    if (card.dataset.img) {
      const box = document.createElement('div');
      box.className = 'thumb-cert';
      const img = new Image();
      img.src = card.dataset.img;
      img.alt = mTitle.textContent;
      box.append(img);
      mMedia.append(box);
    } else {
      const thumb = card.querySelector('.work-thumb, .thumb-win, .thumb-cert');
      if (thumb) mMedia.append(thumb.cloneNode(true));
    }

    const own = card.querySelector('a.btn');
    const href = card.dataset.link || own?.getAttribute('href');
    if (href) {
      mLink.href = href;
      mLink.textContent = card.dataset.linkLabel || own?.textContent || 'Buka tautan';
      mLink.hidden = false;
    } else {
      mLink.hidden = true;
    }

    modal.classList.remove('closing');
    modal.showModal();
    document.documentElement.classList.add('modal-open');
  }

  function closePreview() {
    if (!modal.open || modal.classList.contains('closing')) return;

    if (reduce) {
      modal.close();
      return;
    }

    modal.classList.add('closing');
    let finished = false;

    const finish = () => {
      if (finished) return;
      finished = true;
      modal.classList.remove('closing');
      modal.close();
    };

    modal.addEventListener('animationend', function onEnd(e) {
      if (e.target !== modal) return;
      modal.removeEventListener('animationend', onEnd);
      finish();
    });

    // Cadangan kalau animationend tidak terpicu
    setTimeout(finish, 400);
  }

  document.querySelectorAll('[data-preview]').forEach((card) => {
    card.addEventListener('click', (e) => {
      if (e.target.closest('a')) return;
      openPreview(card);
    });
  });

  document.getElementById('m-close').addEventListener('click', closePreview);

  modal.addEventListener('click', (e) => {
    if (e.target === modal) closePreview();
  });

  modal.addEventListener('cancel', (e) => {
    e.preventDefault();
    closePreview();
  });

  modal.addEventListener('close', () => {
    document.documentElement.classList.remove('modal-open');
    trigger?.focus({ preventScroll: true });
  });
}