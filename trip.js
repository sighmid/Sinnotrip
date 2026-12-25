const $ = selector => document.querySelector(selector);
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
const group = (key, title, photos, time, description) => ({key, title, photos, time, description});
const village = group('dharamkot', 'Alt Life Stays, Dharamkot', [
  'Dharamkot village on a forested hillside under a blue sky', 'Hillside view from the balcony'
]);
const naddi = group('naddi', 'Naddi View Point', [
  'The Dhauladhar range from the viewpoint', 'Sunlit haze over the ridges', 'The last light over Naddi'
]);

const days = [
  [
    group('square', 'McLeod Ganj Square', ['Colourful souvenir shops near the square', 'People crossing McLeod Ganj Square'], 'Early afternoon',
      'Meet at the main square. Pick up a plate of momos or pause for chai before we walk down Temple Road.'),
    group('temple', 'Dalai Lama Temple', ['Painted temple façade in McLeod Ganj', 'A row of golden prayer wheels', 'Golden temple building against the mountains'], 'Afternoon',
      'Take a quiet walk through the Tsuglagkhang complex. Look for the prayer flags overhead and the rows of butter lamps.'),
    group('market', 'McLeod Ganj Market', ['Colourful ornaments on a market stall', 'Streetlights in the market after dark'], 'Evening',
      'Browse the little stalls for jewellery and souvenirs, then find a table with friends for a bowl of thukpa.')
  ],
  [
    group('bhagsu', 'Bhagsunag Temple', ['The pool and red-roofed buildings at Bhagsunag Temple', 'The temple courtyard from the edge of the pool', 'White temple spire against the forested hillside'], 'Morning',
      'Begin at the temple courtyard and its spring-fed pool. From here we’ll follow the path towards the falls.'),
    group('waterfall', 'Bhagsu Waterfall', ['Bhagsu Waterfall cascading through the green hillside', 'A cascade over the rocks', 'The green valley along the waterfall trail'], 'Late morning',
      'Walk up for a closer view of the cascades if the path is open. Leave time for a slice of Bhagsu cake on the way back.'),
    group('church', 'St. John in the Wilderness', ['The stone church in sunlight', 'The bell tower framed by cedars', 'A path through the woods'], 'Afternoon',
      'Follow the shaded path under the deodars to the stone church. Take a moment to look up at the bell tower.'),
    group('lake', 'Dal Lake', ['Trees reflected on Dal Lake', 'Mist in the forest', 'Boats beside the lake'], 'Late afternoon',
      'Make a short stop by the trees on the road to Naddi. The water level changes with the season.')
  ],
  [
    group('stadium', 'HPCA Cricket Stadium', ['The pavilion against the mountains', 'Cricket below snow-covered peaks', 'The stadium from outside'], 'Morning · Subject to access',
      'Visit the stadium while the stands are open to visitors. Match days and other events can change access.'),
    group('memorial', 'State War Memorial', ['Commemorative artwork at the memorial', 'Red steps leading up to the memorial and fountains', 'The memorial gardens from the tree-lined approach'], 'Afternoon · Optional',
      'If time allows, walk through the pine-shaded grounds and visit the memorial dedicated to soldiers from Himachal Pradesh.'),
    group('bazaar', 'Kotwali Bazaar', ['Shops on the main street', 'Embroidered fabrics on display', 'A shopping lane in Kotwali Bazaar'], 'Evening',
      'Explore the fabric shops and side streets, grab something to eat and meet up for the night journey to Meerut.')
  ]
];

function swipe(element, move) {
  let start;
  element.addEventListener('touchstart', event => {
    start = event.touches.length === 1 ? event.touches[0] : null;
  }, {passive: true});
  element.addEventListener('touchend', event => {
    if (!start) return;
    const dx = event.changedTouches[0].clientX - start.clientX;
    const dy = event.changedTouches[0].clientY - start.clientY;
    if (Math.abs(dx) > Math.max(40, Math.abs(dy) * 1.4)) move(dx < 0 ? 1 : -1);
    start = null;
  });
}

function controls(container, move) {
  container.querySelector('.prev').onclick = () => move(-1);
  container.querySelector('.next').onclick = () => move(1);
  swipe(container, move);
}

const scenes = [...document.querySelectorAll('.scene')];
let sceneIndex = 0;
controls($('.hero'), step => {
  sceneIndex = (sceneIndex + step + scenes.length) % scenes.length;
  scenes.forEach((scene, i) => scene.classList.toggle('current', i === sceneIndex));
  $('.hero').classList.toggle('alt', sceneIndex !== 0);
  $('#current').textContent = '0' + (sceneIndex + 1);
  $('.meter').style.setProperty('--progress', (sceneIndex + 1) / scenes.length * 100 + '%');
});

const viewer = $('#viewer');
let activeGroup;
let activePhoto;
function setPhoto(image, place, index) {
  image.alt = place.photos[index];
  const version = place === village ? 'stay4' : 'stay3';
  image.src = 'photos/' + place.key + '-' + (index + 1) + '.webp?v=' + version;
}
function movePhoto(step) {
  const count = activeGroup.photos.length;
  activePhoto = (activePhoto + step + count) % count;
  setPhoto(viewer.querySelector('img'), activeGroup, activePhoto);
  $('.viewer-foot span').textContent = activeGroup.title + ' · ' + (activePhoto + 1) + ' / ' + count;
}
function showPhoto(place, index) {
  activeGroup = place;
  activePhoto = index;
  movePhoto(0);
  viewer.showModal();
}
controls(viewer, movePhoto);
viewer.onkeydown = event => {
  if (event.key === 'ArrowRight') movePhoto(1);
  if (event.key === 'ArrowLeft') movePhoto(-1);
};
document.querySelectorAll('dialog').forEach(dialog => {
  dialog.querySelector('.close').onclick = () => dialog.close();
  dialog.onclick = event => {
    if (event.target === dialog) dialog.close();
  };
});

function gallery(place) {
  const box = document.createElement('div');
  box.className = 'gallery';
  box.innerHTML = `
    <button class="photo" aria-label="Enlarge ${place.title} photos">
      <img loading="lazy" decoding="async" alt="">
      <svg><use href="#expand"/></svg>
    </button>
    <span class="count" aria-live="polite"></span>
    <button class="round prev" aria-label="Previous ${place.title} photo"><svg><use href="#next"/></svg></button>
    <button class="round next" aria-label="Next ${place.title} photo"><svg><use href="#next"/></svg></button>`;
  const thumbnails = document.createElement('div');
  thumbnails.className = 'thumbnails';
  let index = 0;
  function change(step) {
    const count = place.photos.length;
    index = (index + step + count) % count;
    thumbnails.querySelectorAll('button').forEach((button, i) => {
      button.setAttribute('aria-pressed', i === index);
    });
    const image = box.querySelector('img');
    if (step) image.loading = 'eager';
    setPhoto(image, place, index);
    if (step && !reducedMotion.matches) image.animate([{opacity:.55},{opacity:1}], {duration:350});
    box.querySelector('.count').textContent = (index + 1) + ' / ' + count;
  }
  controls(box, change);
  box.querySelector('.photo').onclick = () => showPhoto(place, index);

  const galleryView = document.createElement('div');
  galleryView.append(box);
  if (['dharamkot', 'square', 'bhagsu', 'waterfall'].includes(place.key)) {
    place.photos.forEach((_, i) => {
      const button = document.createElement('button');
      button.type = 'button';
      button.setAttribute('aria-label', 'Show ' + place.title + ' photo ' + (i + 1) + ' of ' + place.photos.length);
      const thumb = new Image();
      thumb.loading = 'lazy';
      setPhoto(thumb, place, i);
      button.append(thumb);
      button.onclick = () => change(i - index);
      thumbnails.append(button);
    });
    galleryView.append(thumbnails);
  }
  change(0);
  return galleryView;
}

$('#village').append(gallery(village));
days.forEach((places, index) => {
  const container = $('#day' + (index + 1) + ' .stops');
  for (const place of places) {
    const article = document.createElement('article');
    article.className = 'reveal';
    article.innerHTML = `<p class="time">${place.time}</p><h3>${place.title}</h3><p>${place.description}</p>`;
    article.prepend(gallery(place));
    container.append(article);
  }
});

const sunset = $('.sunset');
const panorama = $('.panorama');
const slider = $('.sun-controls input');
const views = naddi.photos.map((_, index) => {
  const image = new Image();
  image.loading = 'lazy';
  setPhoto(image, naddi, index);
  $('.views').append(image);
  return image;
});
function showView(value) {
  slider.value = Math.round(value);
  slider.setAttribute('aria-valuetext', naddi.photos[Math.round(value / 100)]);
  views[1].style.opacity = Math.min(1, value / 100);
  views[2].style.opacity = Math.max(0, value / 100 - 1);
}
let manualView = false;
function pickView(value) {
  manualView = true;
  showView(value);
}
slider.oninput = () => pickView(Number(slider.value));
document.querySelectorAll('[data-frame]').forEach(button => {
  button.onclick = () => pickView(Number(button.dataset.frame) * 100);
});
$('.enlarge').onclick = () => showPhoto(naddi, Math.round(slider.value / 100));
showView(200);

function toggleMenu(open) {
  $('.menu').setAttribute('aria-expanded', open);
  $('header').classList.toggle('open', open);
}
$('.menu').onclick = () => toggleMenu(!$('#header').classList.contains('open'));
document.addEventListener('click', event => {
  if (!event.target.closest('.menu')) toggleMenu(false);
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape') toggleMenu(false);
});

const dayLinks = [...document.querySelectorAll('.days a')];
const daySections = dayLinks.map(link => $(link.hash));
const header = $('header');
const scenery = $('.scenes');
function updateScroll() {
  const top = window.scrollY;
  header.classList.toggle('solid', top > 45);
  if (top < innerHeight * 1.5 && !reducedMotion.matches) {
    scenery.style.setProperty('--drift', Math.max(0, top * .22) + 'px');
  }
  const active = daySections.findLastIndex(section => section.getBoundingClientRect().top <= 170);
  dayLinks.forEach((link, index) => {
    if (index === Math.max(0, active)) link.setAttribute('aria-current', 'location');
    else link.removeAttribute('aria-current');
  });
  const bounds = sunset.getBoundingClientRect();
  if (bounds.bottom < 0 || bounds.top > innerHeight) {
    manualView = false;
  } else if (!manualView && !reducedMotion.matches && bounds.height > panorama.offsetHeight + 20) {
    const distance = innerHeight - panorama.offsetHeight - bounds.top;
    const progress = distance / (bounds.height - panorama.offsetHeight);
    showView(Math.min(200, Math.max(0, progress * 230)));
  }
}
let scheduled = false;
function requestScrollUpdate() {
  if (scheduled) return;
  scheduled = true;
  requestAnimationFrame(() => {
    updateScroll();
    scheduled = false;
  });
}
addEventListener('scroll', requestScrollUpdate, {passive:true});
addEventListener('resize', requestScrollUpdate);
updateScroll();

if ('IntersectionObserver' in window && !reducedMotion.matches) {
  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      entry.target.classList.remove('wait');
      observer.unobserve(entry.target);
    });
  }, {rootMargin:'0px 0px -3% 0px'});
  document.querySelectorAll('.reveal').forEach(element => {
    element.classList.add('wait');
    observer.observe(element);
  });
}

$('#credits').onclick = () => $('#sources').showModal();
const allPlaces = [{key: 'dharamkot-view', title: 'Dharamkot landscape'}, village, ...days[0], ...days[1], naddi, ...days[2]];
for (const place of allPlaces) {
  const title = document.createElement('h3');
  title.textContent = place.title;
  $('#sources div').append(title);
  credits.filter(entry => entry.file.replace(/(-\d+)?\.webp$/, '') === place.key).forEach((entry,index) => {
    const line = document.createElement('p');
    line.innerHTML = `${index + 1}. <a target="_blank" rel="noopener" href="${entry.source}">${entry.author}</a>`;
    if (entry.terms) {
      const license = document.createElement('a');
      license.target = '_blank';
      license.rel = 'noopener';
      license.href = entry.terms;
      license.textContent = entry.license;
      line.append(' · ', license);
    }
    $('#sources div').append(line);
  });
}
