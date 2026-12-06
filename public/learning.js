const materials = JSON.parse(document.getElementById('material-data').textContent);
const learningPaths=JSON.parse(document.getElementById('learning-path-data').textContent);
const listing = JSON.parse(document.getElementById('listing-data').textContent);
const viewHashes = {all:'', course:'#pembelajaran', tutorial:'#tutorial', article:'#artikel', cheatsheet:'#cheat-sheet'};
const customerLabels={SI:'System Integrator (SI)',MM:'Machine Maker',EU:'End User (EU)'};
function openPath(id){const p=learningPaths.find(p=>p.id===id);if(!p)return showList();active='path/'+id;updateViewIntro();$('#listing').hidden=true;$('#reader').hidden=false;$('#reader').innerHTML=`<div class="article-header"><button id="back-paths" class="text-button">← Semua paket pembelajaran</button><p class="eyebrow">${customerLabels[p.customer]} / ${p.roleLabel}</p><h1>${p.title}</h1><p>${p.summary}</p><div class="product-tags">${badges(p)}</div></div><div class="callout"><strong>Hasil belajar</strong><p>${p.outcome}</p><p>Prasyarat: dasar penggunaan komputer dan lingkungan latihan. Paket contoh ini belum ditinjau teknis.</p></div><h2>Urutan belajar · ${p.steps.length} langkah</h2><ol class="path-steps">${p.steps.map((id,i)=>{const m=materials.find(m=>m.id===id);return `<li><div><span class="meta">Langkah ${i+1}${completed.has(id)?' · Selesai':''}</span><h3>${m.title}</h3><p>${escape(m.summary)}</p></div><button data-path-lesson="${id}" data-parent-path="${p.id}">${completed.has(id)?'Baca ulang':'Mulai langkah'} →</button></li>`;}).join('')}</ol>`;}
let activePath=null;
const chapters=materials.filter(x=>x.basic), selected=new Set();const PAGE_SIZE=6;let currentPage=1,basicPage=1;let searchQuery='';let view='all',active=null;let completed=new Set();try{completed=new Set(JSON.parse(localStorage.getItem('beckhoff-learning-completed')||'[]'));}catch{}
const $=s=>document.querySelector(s),escape=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function save(){try{localStorage.setItem('beckhoff-learning-completed',JSON.stringify([...completed]));}catch{}}
const productDefinitions = JSON.parse(document.getElementById('product-data').textContent);
const productMap = new Map(productDefinitions.map(product => [product.name, product]));
function productStyle(name) {
  const product = productMap.get(name);
  return product ? '--tag-bg:'+product.background+';--tag-text:'+product.text+';--tag-border:'+product.border : '';
}
const monthYear = new Intl.DateTimeFormat('id-ID', {month:'long', year:'numeric', timeZone:'UTC'});
const fullDate = new Intl.DateTimeFormat('id-ID', {day:'numeric', month:'long', year:'numeric', timeZone:'UTC'});
function formattedPublication(value) {
  const hasDay = value.length === 10;
  const date = new Date((hasDay ? value : value + '-01') + 'T00:00:00Z');
  return (hasDay ? fullDate : monthYear).format(date);
}
function badges(m){return (m.category ?? m.products).map(p=>`<span class="product-tag" style="${productStyle(p)}">${escape(p)}</span>`).join('');}
function authorByline(author) {
  const name = author?.name ?? 'Penulis belum tercatat';
  const initials = author?.name.split(/\s+/u).slice(0, 2).map(word => Array.from(word)[0]).join('').toLocaleUpperCase('id');
  const fallback = initials
    ? escape(initials)
    : '<svg viewBox="0 0 16 16" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.25"><circle cx="8" cy="5" r="2.25"/><path d="M3.5 13v-.75a4.5 4.5 0 0 1 9 0V13"/></svg>';
  const photo = author?.avatar ? `<img src="${escape(author.avatar)}" alt="" width="24" height="24" loading="lazy" decoding="async">` : '';
  const content = `<span class="author-avatar" aria-hidden="true">${fallback}${photo}</span><span class="author-name">${escape(name)}</span>`;
  return author?.url ? `<a class="post-author" href="${escape(author.url)}">${content}</a>` : `<span class="post-author">${content}</span>`;
}
const thumbnailTiles = new Map([['motion', 5], ['benchmark', 3], ['hmi', 1], ['ipc', 0], ['connectivity', 2], ['plc', 1]]);
// Blog-specific card composition; shared tokens and tag styles stay unchanged.
function thumbnail(item, isPath) {
  if (item.thumbnail?.src) {
    const src = /^(?:https?:|data:|\/\/)/.test(item.thumbnail.src) ? item.thumbnail.src : item.thumbnail.src.replace(/^\//, '');
    return '<img class="card-thumbnail" src="'+escape(src)+'" alt="'+escape(item.thumbnail.alt || '')+'" width="640" height="360" loading="lazy" decoding="async">';
  }
  const tile = isPath ? 4 : (thumbnailTiles.get(item.section[0]) ?? 4);
  return '<div class="card-thumbnail thumbnail-sample" aria-hidden="true" style="--tile-x:'+((tile%3)*50)+'%;--tile-y:'+(Math.floor(tile/3)*100)+'%"></div>';
}
function renderCard(item, isPath = false) {
  const body = isPath ? item.summary + ' ' + item.outcome : (item.summary.trim() || item.bodyText);
  const target = isPath ? 'paket/' : 'materi/';
  const byline = isPath ? '<span class="meta">'+escape(item.roleLabel)+'</span>' : authorByline(item.author);
  return '<article class="card">'+thumbnail(item,isPath)+'<div class="card-content"><h3>'+escape(item.title)+'</h3><p class="card-preview"><span class="preview-text" data-full-text="'+escape(body || '')+'">'+escape(body || '')+'</span> <a class="preview-more" href="#'+target+escape(item.id)+'" aria-label="Selengkapnya: '+escape(item.title)+'">Selengkapnya</a></p><div class="card-footer"><div class="product-tags">'+badges(item)+'</div>'+byline+'</div></div></article>';
}
let previewFrame;
function schedulePreviews() {
  cancelAnimationFrame(previewFrame);
  previewFrame = requestAnimationFrame(() => {
    for (const element of document.querySelectorAll('.card-preview')) {
      if (!element.getClientRects().length) continue;
      const text = element.querySelector('.preview-text');
      const full = text.dataset.fullText;
      text.textContent = full;
      const maxHeight = parseFloat(getComputedStyle(element).lineHeight) * 3 + 1;
      if (element.getBoundingClientRect().height <= maxHeight) continue;
      const words = full.split(/\s+/);let low=0,high=words.length;
      while (low < high) {
        const mid = Math.ceil((low+high)/2);
        text.textContent = words.slice(0,mid).join(' ') + ' …';
        if (element.getBoundingClientRect().height <= maxHeight) low=mid;else high=mid-1;
      }
      text.textContent = words.slice(0,low).join(' ') + ' …';
    }
  });
}
new ResizeObserver(schedulePreviews).observe(document.querySelector('.main-content'));
document.fonts.ready.then(schedulePreviews);
const introTitle = $('.page-intro h1');
const introDescription = $('.page-intro > p');
const homeIntro = [introTitle.textContent, introDescription.textContent];
const viewIntros = {
  course: ['Temukan jenjang belajar yang sesuai', 'Pilih jenjang pembelajaran berdasarkan peran dan kebutuhan anda di industri.'],
  tutorial: ['Panduan langkah demi langkah', 'Tutorial dan tips berbagai langkah penggunaan TwinCAT dan Beckhoff hardware.'],
  article: ['Pembahasan teknis berbagai aplikasi', 'Artikel yang berisi perencanaan sistem hingga pengujian fungsi dan fitur'],
  cheatsheet: ['Cheat Sheet', 'Artikel pilihan admin untuk referensi cepat.']
};
function updateViewIntro() {
  const [title, description] = viewIntros[view] ?? homeIntro;
  const showHomeHero = view === 'all' && !active;
  $('.intro-search').classList.toggle('is-home', showHomeHero);
  introTitle.textContent = title;
  introDescription.textContent = description;
}
function renderMaterials(result, page, pageSize, prefix='', isPath=false) {
  const pageCount = Math.max(1, Math.ceil(result.length / pageSize));
  page = Math.min(page, pageCount);
  const start = (page - 1) * pageSize;
  const end = Math.min(start + pageSize, result.length);
  const itemLabel = isPath ? 'modul' : 'materi';
  $('#'+prefix+'cards').innerHTML = result.slice(start, end).map(item => renderCard(item, isPath)).join('');
  $('#'+prefix+'result-count').textContent = result.length ? `${start+1}–${end} dari ${result.length} ${itemLabel}` : `0 ${itemLabel}`;
  const pagination = $('#'+prefix+'pagination');
  pagination.hidden = !result.length || (isPath && pageCount === 1);
  pagination.innerHTML = `<button data-page="${page-1}" aria-label="Halaman sebelumnya" ${page===1?'disabled':''}>←</button>${Array.from({length:pageCount},(_,i)=>`<button data-page="${i+1}" ${i+1===page?'aria-current="page"':''} aria-label="Halaman ${i+1}">${i+1}</button>`).join('')}<button data-page="${page+1}" aria-label="Halaman berikutnya" ${page===pageCount?'disabled':''}>→</button>`;
  $('#'+prefix+'no-results').hidden = !!result.length;
  schedulePreviews();
  return page;
}
function matchesSearch(item, text) {
  const query=searchQuery.toLowerCase().trim().split(/\s+/).filter(Boolean);
  const searchableText=text.toLowerCase();
  return (!selected.size||(item.category ?? item.products).some(t=>selected.has(t))) &&
    query.every(word=>searchableText.includes(word));
}
const materialSections = {
  course: listing.sections.course,
  tutorial: listing.sections.tutorial,
  article: [{ id: 'latest', title: 'Tulisan terbaru' }, ...listing.sections.article]
};
const sectionPages = new Map();

function latestPosts(result, ids) {
  if (searchQuery.trim()) return result;
  const matches = new Map(result.map(post => [post.id, post]));
  return ids.map(id => matches.get(id)).filter(Boolean);
}

function renderCategorizedMaterials(result, sections, isPath=false) {
  const area = $('#categorized-materials');
  if (area.dataset.view !== view) {
    area.dataset.view = view;
    area.innerHTML = sections.map(({ id, title }) => `
      <section id="category-${id}" class="material-category" aria-labelledby="section-${id}-title">
        <div class="section-title"><h2 id="section-${id}-title">${escape(title)}</h2><span id="section-${id}-result-count" role="status"></span></div>
        <div id="section-${id}-cards" class="category-cards"></div>
        <nav id="section-${id}-pagination" class="pagination" data-category="${id}" aria-label="Pagination ${escape(title)}"></nav>
        <p id="section-${id}-no-results" class="empty" hidden>Tidak ada ${isPath ? 'modul' : 'materi'} yang cocok di bagian ini.</p>
      </section>`).join('');
  }
  for (const { id, title } of sections) {
    if (id === 'latest') $('#section-latest-title').textContent = searchQuery.trim() ? 'Hasil pencarian' : title;
    const posts = id === 'latest' ? latestPosts(result, listing.latest.article) : result.filter(item => item.section.includes(id));
    const page = renderMaterials(posts, sectionPages.get(id) ?? 1, PAGE_SIZE, 'section-' + id + '-', isPath);
    sectionPages.set(id, page);
  }
}

function filter(reset = true) {
  updateViewIntro();
  const sections = materialSections[view];
  $('#primary-materials').hidden = Boolean(sections);
  $('#categorized-materials').hidden = !sections;
  $('#basic-materials').hidden = view !== 'all';
  if (reset) {
    currentPage = 1;
    basicPage = 1;
    sectionPages.clear();
  }
  if (view === 'course') {
    const paths = learningPaths.filter(path => matchesSearch(path,
      [path.title, path.summary, path.outcome, path.roleLabel, customerLabels[path.customer], ...path.products].join(' ')));
    renderCategorizedMaterials(paths, sections, true);
    return;
  }
  const result = materials.filter(item => (view === 'all' || (view === 'cheatsheet' ? item.format === 'article' && item.cheatsheet : item.format === view)) &&
    matchesSearch(item, [item.title, item.summary, item.keywords, ...item.category].join(' ')));
  if (sections) {
    renderCategorizedMaterials(result, sections);
    return;
  }
  currentPage = renderMaterials(view === 'all' ? latestPosts(result, listing.latest.home) : result, currentPage, PAGE_SIZE);
  basicPage = renderMaterials(result.filter(item => item.basic), basicPage, PAGE_SIZE, 'basic-');
  $('#list-title').textContent = view === 'cheatsheet' ? 'Cheat Sheet' : (searchQuery.trim() ? 'Hasil pencarian' : 'Post terbaru');
}
function showList(){active=null;$('#reader').hidden=true;$('#listing').hidden=false;filter();}
function buildArticleToc() {
  const toc = $('#reader .toc');
  const anchors = new Map();
  const used = new Set();
  for (const heading of $('#reader .article-body').querySelectorAll('h1,h2,h3')) {
    const slug = heading.textContent.trim().normalize('NFKD').toLowerCase()
      .replace(/\p{Mark}/gu, '').replace(/[^\p{Letter}\p{Number}]+/gu, '-').replace(/^-|-$/g, '') || 'bagian';
    let target = slug;
    for (let suffix = 1; used.has(target); suffix++) target = slug + '-' + suffix;
    used.add(target);
    heading.id = 'post-heading-' + target;
    anchors.set(target, heading.id);
    const link = document.createElement('a');
    link.href = '#' + heading.id;
    link.dataset.section = heading.id;
    link.textContent = heading.textContent;
    toc.append(link);
  }
  for (const link of $('#reader .post-body').querySelectorAll('a[href^="#"]')) {
    try {
      const target = anchors.get(decodeURIComponent(link.getAttribute('href').slice(1)));
      if (target) { link.href = '#' + target; link.dataset.section = target; }
    } catch { /* Keep malformed anchors as written. */ }
  }
}
function openMaterial(id) {
  const m = materials.find(item => item.id === id);
  if (!m) { showList(); return; }
  active = id;
  updateViewIntro();
  $('#listing').hidden = true;
  $('#reader').hidden = false;
  const sequence = activePath ? learningPaths.find(p => p.id === activePath)?.steps.map(id => materials.find(m => m.id === id)) || chapters : chapters;
  const index = sequence.findIndex(item => item.id === id);
  $('#reader').innerHTML = `
    <div class="article-header">
      <button class="text-button" id="back-list">← Kembali ke daftar materi</button>
      <p class="eyebrow">${m.format === 'article' ? 'Artikel' : 'Tutorial'} / ${m.basic ? 'BAB ' + (index + 1) : 'BLOG TEKNIS'}</p>
      <h1 tabindex="-1">${escape(m.title)}</h1><p>${escape(m.summary)}</p>
      <div class="product-tags">${badges(m)}</div>${authorByline(m.author)}
      <p class="meta"><time datetime="${escape(m.published)}">${formattedPublication(m.published)}</time> · Materi contoh, belum ditinjau teknis</p>
    </div>
    <div class="reading-layout">
      <article class="article-body">
        <div class="post-body">${m.bodyHtml}</div>
        <div class="callout">Gunakan materi ini untuk mengevaluasi pengalaman belajar. Instruksi commissioning, detail menu, dan kompatibilitas versi harus mengikuti dokumentasi resmi.</div>
        <section><h2>Prasyarat &amp; versi</h2><ul><li>Lingkungan latihan atau simulasi yang disetujui instruktur.</li><li>Dasar penggunaan komputer dan pembacaan dokumentasi perangkat.</li><li>Versi TwinCAT, firmware, dan model perangkat: isi sesuai lingkungan latihan; kompatibilitas belum diverifikasi pada contoh ini.</li></ul></section>
        <section><h2>Catatan latihan</h2><button id="copy-note" class="text-button">Salin template catatan</button><pre id="note-code">Produk / model:
Versi software / firmware:
Tujuan:
Hasil aktual:
Pesan dan kode error:
Pemeriksaan yang dilakukan:</pre><p id="copy-status" class="hint" role="status"></p></section>
        <section><h2>Jika hasilnya berbeda</h2><details><summary>Informasi apa yang perlu diperiksa ulang?</summary><p>Pastikan identitas produk, versi, pesan error lengkap, dan kondisi pemicu sudah tercatat. Pisahkan pengamatan dari dugaan, lalu cocokkan dengan dokumentasi resmi.</p></details><a href="https://infosys.beckhoff.com/" target="_blank" rel="noopener noreferrer">Buka Beckhoff Information System →</a></section>
        <label class="complete"><input id="mark-complete" type="checkbox" ${completed.has(id) ? 'checked' : ''}>Saya sudah menyelesaikan materi ini</label>
        <div class="article-nav">
          ${activePath ? `<button class="outline" data-path="${activePath}">← Kembali ke paket</button>` : ''}
          ${index >= 0 ? `<button class="outline" data-open="${sequence[Math.max(0,index-1)].id}" ${index === 0 ? 'disabled' : ''}>← Bab sebelumnya</button><button data-open="${sequence[Math.min(sequence.length-1,index+1)].id}" ${index === sequence.length-1 ? 'disabled' : ''}>Bab berikutnya →</button>` : '<button id="more-materials">Kembali jelajahi materi →</button>'}
        </div>
      </article>
      <aside class="toc" aria-label="Daftar isi artikel"><strong>Di halaman ini</strong></aside>
    </div>`;
  buildArticleToc();
  $('#reader h1').focus({ preventScroll: true });
}
function navigate(id){location.hash='materi/'+id;}
document.addEventListener('click',async e=>{const path=e.target.closest('[data-path]');if(path){location.hash='paket/'+path.dataset.path;return;}const lesson=e.target.closest('[data-path-lesson]');if(lesson){activePath=lesson.dataset.parentPath;navigate(lesson.dataset.pathLesson);return;}if(e.target.closest('#back-paths')){view='course';location.hash='pembelajaran';return;}const pager=e.target.closest('[data-page]');if(pager&&!pager.disabled){const pagination=pager.closest('.pagination');const category=pagination.dataset.category;const basic=pagination.id==='basic-pagination';const page=Number(pager.dataset.page);if(category)sectionPages.set(category,page);else if(basic)basicPage=page;else currentPage=page;filter(false);$(category?'#category-'+category:basic?'#basic-materials':'#listing').scrollIntoView({block:'start'});const next=pagination.querySelector('[aria-current]');if(next)next.focus({preventScroll:true});return;}const open=e.target.closest('[data-open]');if(open&&!open.disabled){navigate(open.dataset.open);return;}const section=e.target.closest('[data-section]');if(section){e.preventDefault();document.getElementById(section.dataset.section).scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'});return;}if(e.target.closest('#back-list,#more-materials')){location.hash=viewHashes[view];return;}if(e.target.closest('#copy-note')){try{await navigator.clipboard.writeText($('#note-code').textContent);$('#copy-status').textContent='Template disalin.';}catch{$('#copy-status').textContent='Clipboard tidak tersedia. Pilih dan salin template di atas.';}}});
document.addEventListener('change',e=>{if(e.target.id==='mark-complete'){e.target.checked?completed.add(active):completed.delete(active);save();}});
$('#material-search').addEventListener('submit', event => {
  event.preventDefault();
  searchQuery = $('#search').value;
  history.replaceState(null, '', location.href.split('#')[0] + viewHashes[view]);
  showList();
});
const products=productDefinitions.map(product => product.name);$('#tags').innerHTML=products.map(p=>`<button type="button" class="product-tag" style="${productStyle(p)}" aria-pressed="false" data-product="${escape(p)}"><svg class="tag-check" width="12" height="12" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="m3 8 3 3 7-7"/></svg>${escape(p)}</button>`).join('');$('#tags').onclick=e=>{const t=e.target.closest('[data-product]');if(!t)return;const p=t.dataset.product;selected.has(p)?selected.delete(p):selected.add(p);t.setAttribute('aria-pressed',selected.has(p));history.replaceState(null,'',location.href.split('#')[0] + viewHashes[view]);showList();};
const viewButtons = document.querySelectorAll('[data-view]');
function updateNavigation() {
  for (const button of viewButtons) {
    if (button.dataset.view === view) {
      button.setAttribute('aria-current', 'page');
      $('#menu-current').textContent = button.textContent.trim();
    } else {
      button.removeAttribute('aria-current');
    }
  }
}
viewButtons.forEach(button => {
  button.onclick = () => {
    view = button.dataset.view;
    updateNavigation();
    setMenu(false);
    activePath = null;
    history.replaceState(null, '', location.href.split('#')[0] + viewHashes[view]);
    showList();
  };
});
function route() {
  const hash = location.hash;
  const matchedView = Object.keys(viewHashes).find(key => viewHashes[key] === hash);
  if (matchedView) view = matchedView;
  if (hash === '#pembelajaran' || hash.startsWith('#paket/')) view = 'course';
  updateNavigation();
  if (hash.startsWith('#paket/')) {
    activePath = hash.slice(7);
    openPath(activePath);
  } else if (hash.startsWith('#materi/')) {
    openMaterial(hash.slice(8));
  } else {
    showList();
  }
}
addEventListener('hashchange', route);
route();

const menu = $('.menu-toggle');
function setMenu(open) {
  menu.setAttribute('aria-expanded', String(open));
}
menu.addEventListener('click', () => setMenu(menu.getAttribute('aria-expanded') !== 'true'));
$('.top').addEventListener('keydown', event => {
  if (event.key === 'Escape' && menu.getAttribute('aria-expanded') === 'true') {
    setMenu(false);
    menu.focus();
  }
});
matchMedia('(max-width: 961px)').addEventListener('change', () => setMenu(false));


if (window.particlesJS) {
  window.particlesJS('intro-particles', {
    particles: {
      number: {value: 24, density: {enable: false}},
      color: {value: '#365c80'},
      opacity: {value: 0.82, random: false},
      size: {value: 2.5, random: false},
      line_linked: {enable: true, distance: 105, color: '#436788', opacity: 0.62, width: 1},
      move: {enable: true, speed: 0.65}
    },
    interactivity: {events: {onhover: {enable: false}, onclick: {enable: false}}},
    retina_detect: true
  });
}
