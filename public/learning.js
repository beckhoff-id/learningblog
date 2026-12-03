const materials = JSON.parse(document.getElementById('material-data').textContent);
const learningPaths=[
{id:'si-integration',title:'Integrasi sistem: dari arsitektur ke diagnosis',customer:'SI',role:'programmer',roleLabel:'Programmer / Automation Engineer',products:['TwinCAT','EtherCAT','IPC'],summary:'Susun gambaran sistem, pahami koneksi, dan dokumentasikan integrasi lintas perangkat.',outcome:'Mampu menjelaskan arsitektur integrasi dan menyiapkan catatan diagnosis.',steps:['start','connection','mapping','diagnostic']},
{id:'si-commissioning',title:'Persiapan commissioning sistem terintegrasi',customer:'SI',role:'commissioning',roleLabel:'Commissioning Engineer',products:['TwinCAT','EtherCAT'],summary:'Bangun checklist target, mapping, serta pengamatan status sebelum commissioning.',outcome:'Checklist persiapan integrasi yang dapat ditinjau bersama tim proyek.',steps:['start','connection','mapping','diagnostic']},
{id:'machine-programming',title:'Engineering untuk pembuat mesin',customer:'MM',role:'programmer',roleLabel:'Programmer / Automation Engineer',products:['TwinCAT','I/O','IPC'],summary:'Kenali hubungan runtime, perangkat mesin, variabel, dan dokumentasi proyek.',outcome:'Memiliki peta komponen serta catatan mapping untuk proyek latihan.',steps:['start','mapping','connection','reference']},
{id:'machine-commissioning',title:'Persiapan serah terima dan commissioning mesin',customer:'MM',role:'commissioning',roleLabel:'Commissioning Engineer',products:['TwinCAT','EtherCAT','I/O'],summary:'Susun urutan pemeriksaan koneksi, kanal I/O, dan dokumentasi hasil pemeriksaan.',outcome:'Dokumen persiapan pemeriksaan serta informasi pendukung serah terima.',steps:['connection','mapping','diagnostic','reference']},
{id:'eu-maintenance',title:'Troubleshooting untuk tim maintenance',customer:'EU',role:'maintenance',roleLabel:'Maintenance / Teknisi',products:['TwinCAT','IPC','Motion'],summary:'Identifikasi sistem, kumpulkan konteks error, dan siapkan eskalasi ke support.',outcome:'Mampu membuat laporan gangguan yang jelas tanpa menebak penyebabnya.',steps:['start','diagnostic','error','reference']},
{id:'eu-engineering',title:'Memahami sistem otomasi di fasilitas Anda',customer:'EU',role:'programmer',roleLabel:'Programmer / Automation Engineer',products:['TwinCAT','EtherCAT','IPC'],summary:'Pelajari identitas target serta cara mendokumentasikan sistem yang sudah berjalan.',outcome:'Inventaris sistem dan checklist informasi teknis untuk kolaborasi dengan vendor.',steps:['start','connection','diagnostic','reference']}
];
const customerLabels={SI:'System Integrator (SI)',MM:'Machine Maker',EU:'End User (EU)'};
function renderPaths(){
  const result=learningPaths.filter(p=>matchesSearch(
    p,
    [p.title,p.summary,p.outcome,p.roleLabel,customerLabels[p.customer],...p.products].join(' ')
  ));
  $('#list-title').textContent='Tahapan pembelajaran profesional';
  $('#result-count').textContent=result.length+' paket';$('#cards').innerHTML=result.map(p=>`<article class="card"><h3>${p.title}</h3><p>${p.summary}</p><div class="product-tags">${badges(p)}</div><div class="card-actions"><span class="meta">${p.roleLabel}</span><button data-path="${p.id}">Selengkapnya →</button></div></article>`).join('');$('#pagination').hidden=true;$('#no-results').hidden=!!result.length;$('#no-results').textContent=view==='course'?'Tidak ada paket yang cocok. Coba nama peran lain atau kurangi filter produk.':'Tidak ada materi yang cocok. Coba istilah lain atau kurangi filter produk.';}
function openPath(id){const p=learningPaths.find(p=>p.id===id);if(!p)return showList();active='path/'+id;$('#listing').hidden=true;$('#reader').hidden=false;$('#reader').innerHTML=`<div class="article-header"><button id="back-paths" class="text-button">← Semua paket pembelajaran</button><p class="eyebrow">${customerLabels[p.customer]} / ${p.roleLabel}</p><h1>${p.title}</h1><p>${p.summary}</p><div class="product-tags">${badges(p)}</div></div><div class="callout"><strong>Hasil belajar</strong><p>${p.outcome}</p><p>Prasyarat: dasar penggunaan komputer dan lingkungan latihan. Paket contoh ini belum ditinjau teknis.</p></div><h2>Urutan belajar · ${p.steps.length} langkah</h2><ol class="path-steps">${p.steps.map((id,i)=>{const m=materials.find(m=>m.id===id);return `<li><div><span class="meta">Langkah ${i+1} · ${m.duration} ${completed.has(id)?'· Selesai':''}</span><h3>${m.title}</h3><p>${m.goal}</p></div><button data-path-lesson="${id}" data-parent-path="${p.id}">${completed.has(id)?'Baca ulang':'Mulai langkah'} →</button></li>`;}).join('')}</ol>`;}
let activePath=null;
const chapters=materials.filter(x=>x.format==='course'), selected=new Set();const PAGE_SIZE=8;let currentPage=1,basicPage=1;let searchQuery='';let view='all',active=null;let completed=new Set();try{completed=new Set(JSON.parse(localStorage.getItem('beckhoff-learning-completed')||'[]'));}catch{}
const $=s=>document.querySelector(s),escape=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function save(){try{localStorage.setItem('beckhoff-learning-completed',JSON.stringify([...completed]));}catch{}}
const tagTones = {TwinCAT:'software', EtherCAT:'network', IPC:'hardware', 'I/O':'signals', Motion:'motion'};
const monthYear = new Intl.DateTimeFormat('id-ID', {month:'long', year:'numeric', timeZone:'UTC'});
function badges(m){return m.products.map(p=>`<span class="product-tag" data-tone="${tagTones[p]}">${p}</span>`).join('');}
const introTitle = $('.page-intro h1');
const introDescription = $('.page-intro > p');
const homeIntro = [introTitle.textContent, introDescription.textContent];
const viewIntros = {
  course: ['Temukan jenjang belajar yang sesuai', 'Pilih jenjang pembelajaran berdasarkan peran dan kebutuhan anda di industri.'],
  tutorial: ['Panduan langkah demi langkah', 'Tutorial dan tips berbagai langkah penggunaan TwinCAT dan Beckhoff hardware.'],
  article: ['Catatan teknis berbagai aplikasi', 'Artikel yang berisi perencanaan sistem hingga pengujian fungsi dan fitur']
};
function updateViewIntro() {
  const [title, description] = viewIntros[view] ?? homeIntro;
  introTitle.textContent = title;
  introDescription.textContent = description;
}
function renderMaterials(result, page, pageSize, prefix='') {
  const pageCount=Math.max(1,Math.ceil(result.length/pageSize));page=Math.min(page,pageCount);const start=(page-1)*pageSize;$('#'+prefix+'cards').innerHTML=result.slice(start,start+pageSize).map(m=>`<article class="card"><h3>${m.title}</h3><p>${m.summary}</p><div class="product-tags">${badges(m)}</div><div class="card-actions"><time class="meta" datetime="${m.published}">${monthYear.format(new Date(m.published+"-01T00:00:00Z"))}</time><button data-open="${m.id}">Selengkapnya →</button></div></article>`).join('');$('#'+prefix+'result-count').textContent=result.length?`${start+1}–${Math.min(start+pageSize,result.length)} dari ${result.length} materi`:'0 materi';$('#'+prefix+'pagination').hidden=!result.length;$('#'+prefix+'pagination').innerHTML=`<button data-page="${page-1}" aria-label="Halaman sebelumnya" ${page===1?'disabled':''}>←</button>${Array.from({length:pageCount},(_,i)=>`<button data-page="${i+1}" ${i+1===page?'aria-current="page"':''} aria-label="Halaman ${i+1}">${i+1}</button>`).join('')}<button data-page="${page+1}" aria-label="Halaman berikutnya" ${page===pageCount?'disabled':''}>→</button>`;$('#'+prefix+'no-results').hidden=!!result.length;
  return page;
}
function matchesSearch(item, text) {
  const query=searchQuery.toLowerCase().trim().split(/\s+/).filter(Boolean);
  const searchableText=text.toLowerCase();
  return (!selected.size||item.products.some(t=>selected.has(t))) &&
    query.every(word=>searchableText.includes(word));
}
const materialSections = {
  tutorial: [
    { id: 'plc', title: 'TwinCAT PLC', category: 'plc' },
    { id: 'hmi', title: 'TwinCAT HMI', category: 'hmi' },
    { id: 'motion', title: 'TwinCAT Motion', category: 'motion' },
    { id: 'connectivity', title: 'TwinCAT Connectivity', category: 'connectivity' }
  ],
  article: [
    { id: 'latest', title: 'Tulisan terbaru' },
    { id: 'benchmark', title: 'Benchmark', category: 'benchmark' },
    { id: 'ipc', title: 'Troubleshooting IPC', category: 'ipc' }
  ]
};
const sectionPages = new Map();

function renderCategorizedMaterials(result, sections) {
  const area = $('#categorized-materials');
  if (area.dataset.view !== view) {
    area.dataset.view = view;
    area.innerHTML = sections.map(({ id, title }) => `
      <section id="category-${id}" class="material-category" aria-labelledby="${id}-title">
        <div class="section-title"><h2 id="${id}-title">${title}</h2><span id="${id}-result-count" role="status"></span></div>
        <div id="${id}-cards" class="category-cards"></div>
        <nav id="${id}-pagination" class="pagination" data-category="${id}" aria-label="Pagination ${title}"></nav>
        <p id="${id}-no-results" class="empty" hidden>Tidak ada materi yang cocok di bagian ini.</p>
      </section>`).join('');
  }
  for (const { id, category } of sections) {
    const posts = category ? result.filter(item => item.category === category) : result;
    const page = renderMaterials(posts, sectionPages.get(id) ?? 1, 3, id + '-');
    sectionPages.set(id, page);
  }
}

function filter(reset = true) {
  updateViewIntro();
  const sections = materialSections[view];
  $('#primary-materials').hidden = Boolean(sections);
  $('#categorized-materials').hidden = !sections;
  $('#basic-materials').hidden = view !== 'all';
  if (view === 'course') {
    renderPaths();
    return;
  }
  if (reset) {
    currentPage = 1;
    basicPage = 1;
    sectionPages.clear();
  }
  const result = materials.filter(item => (view === 'all' || item.format === view) &&
    matchesSearch(item, [item.title, item.summary, item.keywords, ...item.products].join(' ')));
  if (sections) {
    renderCategorizedMaterials(result, sections);
    return;
  }
  currentPage = renderMaterials(result, currentPage, PAGE_SIZE);
  basicPage = renderMaterials(result.filter(item => item.format === 'course'), basicPage, 3, 'basic-');
  $('#list-title').textContent = 'Post terbaru';
}
function showList(){active=null;$('#reader').hidden=true;$('#listing').hidden=false;filter();}
function openMaterial(id){const m=materials.find(x=>x.id===id);if(!m){showList();return;}active=id;$('#listing').hidden=true;$('#reader').hidden=false;const sequence=activePath?learningPaths.find(p=>p.id===activePath)?.steps.map(id=>materials.find(m=>m.id===id))||chapters:chapters;const index=sequence.findIndex(x=>x.id===id);$('#reader').innerHTML=`<div class="article-header"><button class="text-button" id="back-list">← Kembali ke daftar materi</button><p class="eyebrow">${m.kind} / ${m.format==='course'?'BAB '+(index+1):'BLOG TEKNIS'}</p><h1 tabindex="-1">${m.title}</h1><p>${m.summary}</p><div class="product-tags">${badges(m)}</div><p class="meta">${m.duration} · Materi contoh, belum ditinjau teknis</p></div><div class="reading-layout"><article class="article-body"><div class="callout">Gunakan materi ini untuk mengevaluasi pengalaman belajar. Instruksi commissioning, detail menu, dan kompatibilitas versi harus mengikuti dokumentasi resmi.</div><section id="tujuan"><h2>Tujuan belajar</h2><p>${m.goal}</p></section><section id="prasyarat"><h2>Prasyarat & versi</h2><ul><li>Lingkungan latihan atau simulasi yang disetujui instruktur.</li><li>Dasar penggunaan komputer dan pembacaan dokumentasi perangkat.</li><li>Versi TwinCAT, firmware, dan model perangkat: isi sesuai lingkungan latihan; kompatibilitas belum diverifikasi pada contoh ini.</li></ul></section><section id="langkah"><h2>Langkah pembelajaran</h2>${m.steps.map((s,i)=>`<h3>${i+1}. ${['Persiapkan informasi','Periksa konteks','Dokumentasikan hasil'][i]}</h3><p>${s}</p>`).join('')}<h3>Template catatan latihan</h3><button id="copy-note" class="text-button">Salin template catatan</button><pre id="note-code">Produk / model:
Versi software / firmware:
Tujuan:
Hasil aktual:
Pesan dan kode error:
Pemeriksaan yang dilakukan:</pre><p id="copy-status" class="hint" role="status"></p></section><section id="hasil"><h2>Hasil yang diharapkan</h2><p>${m.result}</p><label class="complete"><input id="mark-complete" type="checkbox" ${completed.has(id)?'checked':''}>Saya sudah menyelesaikan materi ini</label></section><section id="bantuan"><h2>Jika hasilnya berbeda</h2><details><summary>Informasi apa yang perlu diperiksa ulang?</summary><p>Pastikan identitas produk, versi, pesan error lengkap, dan kondisi pemicu sudah tercatat. Pisahkan pengamatan dari dugaan, lalu cocokkan dengan dokumentasi resmi.</p></details><a href="https://infosys.beckhoff.com/" target="_blank" rel="noopener noreferrer">Buka Beckhoff Information System →</a></section><div class="article-nav">${activePath?`<button class="outline" data-path="${activePath}">← Kembali ke paket</button>`:""}${index>=0?`<button class="outline" data-open="${sequence[Math.max(0,index-1)].id}" ${index===0?'disabled':''}>← Bab sebelumnya</button><button data-open="${sequence[Math.min(sequence.length-1,index+1)].id}" ${index===sequence.length-1?'disabled':''}>Bab berikutnya →</button>`:'<button id="more-materials">Kembali jelajahi materi →</button>'}</div></article><aside class="toc" aria-label="Daftar isi artikel"><strong>Di halaman ini</strong>${[['tujuan','Tujuan belajar'],['prasyarat','Prasyarat & versi'],['langkah','Langkah pembelajaran'],['hasil','Hasil yang diharapkan'],['bantuan','Jika hasilnya berbeda']].map(([id,name])=>`<a href="#${id}" data-section="${id}">${name}</a>`).join('')}</aside></div>`;$('#reader h1').focus({preventScroll:true});}
function navigate(id){location.hash='materi/'+id;}
document.addEventListener('click',async e=>{const path=e.target.closest('[data-path]');if(path){location.hash='paket/'+path.dataset.path;return;}const lesson=e.target.closest('[data-path-lesson]');if(lesson){activePath=lesson.dataset.parentPath;navigate(lesson.dataset.pathLesson);return;}if(e.target.closest('#back-paths')){view='course';location.hash='pembelajaran';return;}const pager=e.target.closest('[data-page]');if(pager&&!pager.disabled){const pagination=pager.closest('.pagination');const category=pagination.dataset.category;const basic=pagination.id==='basic-pagination';const page=Number(pager.dataset.page);if(category)sectionPages.set(category,page);else if(basic)basicPage=page;else currentPage=page;filter(false);$(category?'#category-'+category:basic?'#basic-materials':'#listing').scrollIntoView({block:'start'});const next=pagination.querySelector('[aria-current]');if(next)next.focus({preventScroll:true});return;}const open=e.target.closest('[data-open]');if(open&&!open.disabled){navigate(open.dataset.open);return;}const section=e.target.closest('[data-section]');if(section){e.preventDefault();document.getElementById(section.dataset.section).scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'});return;}if(e.target.closest('#back-list,#more-materials')){location.hash='';return;}if(e.target.closest('#copy-note')){try{await navigator.clipboard.writeText($('#note-code').textContent);$('#copy-status').textContent='Template disalin.';}catch{$('#copy-status').textContent='Clipboard tidak tersedia. Pilih dan salin template di atas.';}}});
document.addEventListener('change',e=>{if(e.target.id==='mark-complete'){e.target.checked?completed.add(active):completed.delete(active);save();}});
$('#material-search').addEventListener('submit', event => {
  event.preventDefault();
  searchQuery = $('#search').value;
  history.replaceState(null, '', location.href.split('#')[0]);
  showList();
});
const products=['TwinCAT','EtherCAT','IPC','I/O','Motion'];$('#tags').innerHTML=products.map(p=>`<button type="button" class="product-tag" data-tone="${tagTones[p]}" aria-pressed="false" data-product="${p}"><svg class="tag-check" width="12" height="12" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="m3 8 3 3 7-7"/></svg>${p}</button>`).join('');$('#tags').onclick=e=>{const t=e.target.closest('[data-product]');if(!t)return;const p=t.dataset.product;selected.has(p)?selected.delete(p):selected.add(p);t.setAttribute('aria-pressed',selected.has(p));history.replaceState(null,'',location.href.split('#')[0]);showList();};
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
    history.replaceState(null, '', location.href.split('#')[0]);
    showList();
  };
});
function route() {
  const hash = location.hash;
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
