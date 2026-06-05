/* ═══════════════════════════════════════════════════════
   e-Portfolio — main script
   ═══════════════════════════════════════════════════════ */

// typeIcons and typeClasses — overridden by xp-icons.js after load
const typeIcons   = { pdf:'📄', doc:'📝', vid:'🎥', img:'🖼', lnk:'🔗' };
const typeClasses = { pdf:'icon-pdf', doc:'icon-doc', vid:'icon-vid', img:'icon-img', lnk:'icon-lnk' };
function getTypeIcon(type) {
  return (window.XPIcons && window.XPIcons[type]) ? window.XPIcons[type] : (typeIcons[type] || '📄');
}
function getTypeClass(type) {
  return (window.XPIcons && window.XPIcons[type]) ? 'icon-xp' : (typeClasses[type] || 'icon-pdf');
}
const catLabels   = { academic:'Ακαδημαϊκή', practice:'Πρακτική', digital:'Ψηφιακό', other:'Άλλο' };
const catGrids    = { academic:'grid-academic', practice:'grid-practice', digital:'grid-digital', other:'grid-academic' };
const depthLabels = { descriptive:'Περιγραφικός', analytical:'Αναλυτικός', critical:'Κριτικός' };
const depthColors = { descriptive:'depth-desc', analytical:'depth-anal', critical:'depth-crit' };
const compLabels  = { c1:'Θεωρητική Γνώση', c2:'Πρακτική Εφαρμογή', c3:'Αναλυτική Σκέψη', c4:'Κριτική Ικανότητα', reflect:'Αναστοχαστικότητα' };
const criteriaNames = { c1:'Θεωρητική Γνώση', c2:'Πρακτική Εφαρμογή', c3:'Αναλυτική Σκέψη', c4:'Κριτική Ικανότητα' };
const levelLabels   = { 1:'Αρχάριος', 2:'Βασικός', 3:'Ικανός', 4:'Άριστος' };

const AUTH_SESSION_KEY = 'eportfolio_session';
let defaultProfile = null;

/* ── Edit / Delete state ─────────────────────────────── */
let currentEdit     = null;   // { type, id }
let lastDeleted     = null;   // { type, item }
let undoTimer       = null;
let selectedFileData= null;   // { name, size, type, data }

/* ── Date helper — dd/mm/yyyy ────────────────────────── */
function fmtDate(str, opts) {
  if (!str) return '';
  // YYYY-MM-DD from <input type="date"> — parse as local to avoid UTC shift
  const iso = str.match(/^(\d{4})-(\d{2})-(\d{2})/);
  const d   = iso ? new Date(+iso[1], +iso[2]-1, +iso[3])
                  : new Date(str);
  if (isNaN(d)) return '';
  return d.toLocaleDateString('el-GR', opts || { day:'2-digit', month:'2-digit', year:'numeric' });
}

/* ── Storage helpers ─────────────────────────────────── */
function storageKey(type) {
  const user  = getSessionUser();
  const email = (user && user.email) ? user.email.toLowerCase() : 'guest';
  return `eportfolio_${type}_${email}`;
}
function getData(type) {
  try { return JSON.parse(localStorage.getItem(storageKey(type)) || '[]'); }
  catch { return []; }
}
function setData(type, arr) {
  localStorage.setItem(storageKey(type), JSON.stringify(arr));
}
function genId() {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
}

/* ── Profile ─────────────────────────────────────────── */
function profileStorageKey(email) {
  return `eportfolio_profile_${(email || '').toLowerCase()}`;
}
function getNameInitials(name) {
  const s = (name || '').trim();
  if (!s) return 'ΧΡ';
  return s.split(/\s+/).map(w => w[0]).join('').substring(0, 2).toUpperCase();
}
function captureCurrentProfile() {
  return {
    name:   document.getElementById('profileName').textContent.trim(),
    dept:   document.getElementById('profileDept').textContent.trim(),
    amLine: document.getElementById('profileAM').textContent.trim(),
    bio:    document.getElementById('pBio').textContent.trim()
  };
}
function applyProfileToUI(p) {
  const initials = getNameInitials(p.name);
  const amLine   = p.amLine || ((p.am ? 'ΑΜ: ' + p.am : '') + (p.sem ? ' · ' + p.sem : ''));
  const deptLine = p.dept + (p.am ? ' · ΑΜ: ' + p.am : '') + (p.sem ? ' · ' + p.sem : '');
  document.getElementById('profileName').textContent  = p.name || '';
  document.getElementById('profileDept').textContent  = p.dept || '';
  document.getElementById('profileAM').textContent    = amLine;
  document.getElementById('avatarInitials').textContent  = initials;
  document.getElementById('profileAvatar2').textContent  = initials;
  document.getElementById('pName2').textContent       = p.name || '';
  document.getElementById('pDept2').textContent       = deptLine.trim() || p.dept || '';
  if (p.bio) document.getElementById('pBio').textContent = p.bio;
}
function loadUserProfile(user) {
  let s = null;
  try { s = JSON.parse(localStorage.getItem(profileStorageKey(user.email)) || 'null'); } catch {}
  return s || {
    name: user.name || user.email, dept: 'Χρήστης e-Portfolio',
    am: '', sem: '',
    amLine: user.email ? `Email: ${user.email}` : '',
    bio: 'Νέος χρήστης e-Portfolio. Ενημέρωσε το προφίλ σου.'
  };
}
function saveUserProfile(user, profile) {
  if (!user || !user.email) return;
  localStorage.setItem(profileStorageKey(user.email), JSON.stringify(profile));
}

/* ── Auth ────────────────────────────────────────────── */
function getSessionUser() {
  try { return JSON.parse(localStorage.getItem(AUTH_SESSION_KEY)); } catch { return null; }
}
function setSessionUser(user) {
  localStorage.setItem(AUTH_SESSION_KEY, JSON.stringify(user));
}
async function authRequest(path, payload) {
  const res  = await fetch(path, { method:'POST', headers:{'Content-Type':'application/json'}, body:JSON.stringify(payload) });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'Αποτυχία αιτήματος');
  return data;
}
function updateAuthUI() {
  const user     = getSessionUser();
  const isLogged = !!(user && user.email);
  if (!isLogged) { window.location.href = 'auth.html'; return; }
  const authUser  = document.getElementById('authUser');
  const logoutBtn = document.getElementById('logoutBtn');
  if (authUser)  { authUser.style.display  = 'block';  authUser.textContent = `👤 ${user.name || user.email}`; }
  if (logoutBtn)   logoutBtn.style.display  = 'inline-flex';
  applyProfileToUI(loadUserProfile(user));
}
function logout() {
  localStorage.removeItem(AUTH_SESSION_KEY);
  window.location.href = 'auth.html';
}
function initAuth() {
  defaultProfile = captureCurrentProfile();
  updateAuthUI();
}

/* ── Theme ───────────────────────────────────────────── */
function updateThemeButton() {
  const btn = document.getElementById('themeToggle');
  if (!btn) return;
  btn.textContent = document.body.classList.contains('dark-theme') ? '☀ Light' : '🌙 Dark';
}
function applyTheme(theme) {
  document.body.classList.toggle('dark-theme', theme === 'dark');
  updateThemeButton();
}
function initTheme() {
  const saved = localStorage.getItem('theme');
  const sysDark = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
  applyTheme(saved || (sysDark ? 'dark' : 'light'));
}
function toggleTheme() {
  const next = document.body.classList.contains('dark-theme') ? 'light' : 'dark';
  applyTheme(next);
  localStorage.setItem('theme', next);
  showToast(next === 'dark' ? '✓ Dark Mode' : '✓ Light Mode');
}

/* ── Navigation ──────────────────────────────────────── */
function showPage(id, btn) {
  document.querySelectorAll('.tab-panel').forEach(p => p.classList.remove('active-page'));
  document.querySelectorAll('.nav-item').forEach(b => b.classList.remove('active'));
  const page = document.getElementById('page-' + id);
  if (page) page.classList.add('active-page');
  if (btn)  btn.classList.add('active');
  closeSidebar();
}

/* ── Mobile Sidebar ──────────────────────────────────── */
function toggleSidebar() {
  document.querySelector('.sidebar').classList.toggle('sidebar-open');
  document.getElementById('sidebarOverlay').classList.toggle('active');
}
function closeSidebar() {
  document.querySelector('.sidebar').classList.remove('sidebar-open');
  document.getElementById('sidebarOverlay').classList.remove('active');
}

/* ── Modals ──────────────────────────────────────────── */
function openModal(type, presetCat) {
  if (type === 'artifact' && !currentEdit) {
    document.getElementById('art-date').value = new Date().toISOString().split('T')[0];
    // Pre-select category when opened from section button
    if (presetCat) document.getElementById('art-cat').value = presetCat;
    updateFileAccept();
  }
  if (type === 'goal' && !currentEdit) document.getElementById('goal-date-in').value = '';
  document.getElementById('modal-' + type).classList.add('open');
}
function closeModal(type) {
  document.getElementById('modal-' + type).classList.remove('open');
  if (currentEdit && currentEdit.type === type) currentEdit = null;
}
document.querySelectorAll('.modal-overlay').forEach(o => {
  o.addEventListener('click', e => { if (e.target === o) { const m = o.id.replace('modal-',''); closeModal(m); } });
});

/* ── Toast / Undo ────────────────────────────────────── */
function showToast(msg) {
  const t = document.getElementById('toast');
  t.innerHTML = msg; t.classList.add('show');
  if (undoTimer) clearTimeout(undoTimer);
  undoTimer = setTimeout(() => t.classList.remove('show'), 3500);
}
function showUndoToast(label) {
  showToast(`${label} διαγράφηκε &nbsp;<button class="toast-undo" onclick="undoDelete()">Αναίρεση</button>`);
}
function undoDelete() {
  if (!lastDeleted) return;
  const arr = getData(lastDeleted.type);
  arr.push(lastDeleted.item);
  setData(lastDeleted.type, arr);
  rerenderType(lastDeleted.type);
  updateCounts(); updateCompetencyGrid(); renderDashboard();
  lastDeleted = null;
  showToast('✓ Αναιρέθηκε');
}
function rerenderType(type) {
  ({ artifacts: renderArtifacts, reflections: renderReflections, goals: renderGoals, evals: renderEvals })[type]?.();
}

/* ── Delete ──────────────────────────────────────────── */
function deleteItem(type, id, label) {
  const arr = getData(type);
  const idx = arr.findIndex(i => i.id === id);
  if (idx === -1) return;
  lastDeleted = { type, item: arr[idx] };
  arr.splice(idx, 1);
  setData(type, arr);
  rerenderType(type);
  updateCounts(); updateCompetencyGrid(); renderDashboard();
  showUndoToast(label || 'Στοιχείο');
}

/* ── File accept filter (per artifact type) ─────────── */
const fileAcceptMap = {
  pdf: '.pdf,application/pdf',
  doc: '.doc,.docx,.ppt,.pptx,.xls,.xlsx,.odt,.odp,.ods',
  vid: '.mp4,.mov,.avi,.mkv,.webm,.m4v,.wmv,video/*',
  img: '.jpg,.jpeg,.png,.gif,.webp,.bmp,.svg,image/*',
  lnk: ''  // σύνδεσμοι δεν ανεβάζουν αρχείο
};
const fileDropHint = {
  pdf: '📄 Επέλεξε αρχείο PDF',
  doc: '📝 Επέλεξε DOCX · PPTX · XLSX · ODT',
  vid: '🎥 Επέλεξε βίντεο: MP4 · MOV · AVI · MKV',
  img: '🖼 Επέλεξε εικόνα: JPG · PNG · SVG · GIF',
  lnk: ''
};

function updateFileAccept() {
  const type     = document.getElementById('art-type')?.value || 'pdf';
  const fileIn   = document.getElementById('art-file');
  const dropArea = document.getElementById('file-drop-area');
  const label    = document.getElementById('file-drop-label');
  const group    = dropArea?.closest?.('.form-group');

  if (type === 'lnk') {
    // Σύνδεσμοι: κρύβουμε την επισύναψη
    if (group) { group.style.opacity = '0.4'; group.style.pointerEvents = 'none'; }
    if (label) label.textContent = '🔗 Οι σύνδεσμοι δεν χρειάζονται αρχείο';
  } else {
    if (group) { group.style.opacity = '1'; group.style.pointerEvents = 'auto'; }
    if (label && !document.getElementById('file-preview')?.style.display?.includes('flex'))
      label.textContent = fileDropHint[type] || '📎 Κλίκαρε για επιλογή αρχείου';
    if (fileIn) fileIn.setAttribute('accept', fileAcceptMap[type] || '');
  }
}

/* ── Section visibility (filter pills) ──────────────── */
const sectionCatMap = {
  all:      ['section-academic','section-practice','section-digital'],
  academic: ['section-academic'],
  practice: ['section-practice'],
  digital:  ['section-digital'],
  other:    ['section-academic'],
};

function updateSectionVisibility() {
  const allSecs = ['section-academic','section-practice','section-digital'];
  const visible = sectionCatMap[activeCatFilter] || allSecs;
  allSecs.forEach(id => {
    const el = document.getElementById(id);
    if (el) el.style.display = visible.includes(id) ? 'block' : 'none';
  });
}

/* ── File attachment helpers ─────────────────────────── */
function handleFileSelect(event) {
  const file = event.target.files[0];
  if (!file) return;
  if (file.size > 2 * 1024 * 1024) {
    showToast('⚠ Το αρχείο υπερβαίνει τα 2 MB — επέλεξε μικρότερο αρχείο');
    event.target.value = '';
    return;
  }
  const reader = new FileReader();
  reader.onload = e => {
    selectedFileData = { name: file.name, size: file.size, mimeType: file.type, data: e.target.result };
    const preview = document.getElementById('file-preview');
    const label   = document.getElementById('file-drop-label');
    if (preview) {
      preview.style.display = 'flex';
      preview.innerHTML = `<span class="fpr-icon">📎</span>
        <span class="fpr-name">${file.name}</span>
        <span class="fpr-size">${(file.size/1024).toFixed(0)} KB</span>
        <button class="fpr-remove" onclick="resetFileInput()" title="Αφαίρεση">✕</button>`;
    }
    if (label) label.style.display = 'none';
  };
  reader.readAsDataURL(file);
}
function resetFileInput() {
  selectedFileData = null;
  const inp     = document.getElementById('art-file');
  const preview = document.getElementById('file-preview');
  const label   = document.getElementById('file-drop-label');
  if (inp)     inp.value = '';
  if (preview) { preview.style.display = 'none'; preview.innerHTML = ''; }
  if (label)   label.style.display = 'block';
}

/* ── ARTIFACTS ───────────────────────────────────────── */
function buildArtifactCard(art) {
  const card = document.createElement('div');
  card.className = 'artifact-card';
  card.dataset.id = art.id;
  const dateStr    = fmtDate(art.date);
  const compTags   = (art.competencies||[]).map(c=>`<span class="artifact-comp-tag">${compLabels[c]||c}</span>`).join('');
  const courseBadge= art.course ? `<div class="artifact-course">${art.course}</div>` : '';
  const descSnip   = art.desc   ? `<div class="artifact-desc">${art.desc.slice(0,80)}${art.desc.length>80?'…':''}</div>` : '';
  const fileLink   = art.fileAttachment
    ? `<a class="artifact-file-link" href="${art.fileAttachment.data}" download="${art.fileAttachment.name}" onclick="event.stopPropagation()">📎 ${art.fileAttachment.name}<span class="afl-size">${(art.fileAttachment.size/1024).toFixed(0)} KB</span></a>`
    : '';
  card.innerHTML = `
    <div class="card-actions">
      <button class="card-btn-edit"  onclick="editArtifact('${art.id}')"  title="Επεξεργασία">✏</button>
      <button class="card-btn-del"   onclick="deleteItem('artifacts','${art.id}','Τεκμήριο')" title="Διαγραφή">✕</button>
    </div>
    <div class="artifact-icon ${getTypeClass(art.type)}">${getTypeIcon(art.type)}</div>
    <div class="artifact-name">${art.title}</div>
    ${courseBadge}${descSnip}
    <div class="artifact-meta">${dateStr}</div>
    <span class="artifact-tag">${catLabels[art.cat]||art.cat}</span>
    ${compTags ? `<div class="artifact-comp-tags">${compTags}</div>` : ''}
    ${fileLink}`;
  return card;
}
function renderArtifacts() {
  ['grid-academic','grid-practice','grid-digital'].forEach(gid => {
    const g = document.getElementById(gid);
    const addBtn = g.querySelector('.add-card');
    g.querySelectorAll('.artifact-card,.empty-section').forEach(c => c.remove());
  });
  const all = getData('artifacts');
  all.forEach(art => {
    const gid = catGrids[art.cat]||'grid-academic';
    const g   = document.getElementById(gid);
    g.insertBefore(buildArtifactCard(art), g.querySelector('.add-card'));
  });
}
function saveArtifact() {
  const title = document.getElementById('art-title').value.trim();
  if (!title) { alert('Συμπλήρωσε τον τίτλο'); return; }
  const type  = document.getElementById('art-type').value;
  const cat   = document.getElementById('art-cat').value;
  const date  = document.getElementById('art-date').value;
  const course= document.getElementById('art-course').value.trim();
  const desc  = document.getElementById('art-desc').value.trim();
  const competencies = Array.from(document.querySelectorAll('#modal-artifact .comp-checks input:checked')).map(cb=>cb.value);
  const arts = getData('artifacts');
  let msg = '✓ Το τεκμήριο προστέθηκε';

  if (currentEdit && currentEdit.type === 'artifacts') {
    const idx = arts.findIndex(a => a.id === currentEdit.id);
    if (idx !== -1) {
      const fileAttachment = selectedFileData ? { ...selectedFileData } : (arts[idx].fileAttachment || null);
      arts[idx] = { ...arts[idx], title, type, cat, date, course, desc, competencies, fileAttachment };
    }
    msg = '✓ Το τεκμήριο ενημερώθηκε';
  } else {
    const fileAttachment = selectedFileData ? { ...selectedFileData } : null;
    arts.push({ id:genId(), title, type, cat, date, course, desc, competencies, fileAttachment });
  }

  try {
    setData('artifacts', arts);
  } catch(e) {
    showToast('⚠ Ο αποθηκευτικός χώρος είναι γεμάτος. Δοκίμασε χωρίς αρχείο.');
    return;
  }

  currentEdit = null; // ── BUG FIX: clear after every save ──
  selectedFileData = null;

  renderArtifacts(); filterArtifacts(); updateCounts(); renderTimeline(); renderDashboard();
  closeModal('artifact');
  ['art-title','art-course','art-desc'].forEach(id => document.getElementById(id).value='');
  document.querySelectorAll('#modal-artifact .comp-checks input').forEach(cb => cb.checked=false);
  resetFileInput();
  showToast(msg);
}
function editArtifact(id) {
  const item = getData('artifacts').find(i => i.id === id);
  if (!item) return;
  currentEdit = { type:'artifacts', id };
  document.getElementById('art-title').value  = item.title;
  document.getElementById('art-type').value   = item.type;
  document.getElementById('art-cat').value    = item.cat;
  document.getElementById('art-date').value   = item.date || '';
  document.getElementById('art-course').value = item.course || '';
  document.getElementById('art-desc').value   = item.desc || '';
  document.querySelectorAll('#modal-artifact .comp-checks input').forEach(cb => {
    cb.checked = (item.competencies||[]).includes(cb.value);
  });
  updateFileAccept();
  document.getElementById('modal-artifact').classList.add('open');
}

/* ── REFLECTIONS ─────────────────────────────────────── */
function buildReflectionCard(ref) {
  const card = document.createElement('div');
  card.className = 'ref-card';
  card.dataset.id = ref.id;
  const dateStr    = fmtDate(ref.created);
  const depthBadge = ref.depth ? `<span class="ref-depth-badge ${depthColors[ref.depth]}">${depthLabels[ref.depth]}</span>` : '';
  const promptHtml = ref.prompt ? `<div class="ref-prompt">Ερώτηση-οδηγός: ${ref.prompt}</div>` : '';
  const tagsHtml   = (ref.tags||[]).length ? `<div class="ref-tags">${ref.tags.map(t=>`<span class="ref-tag">${t}</span>`).join('')}</div>` : '';
  const artLink    = ref.artifactRef ? `<div class="ref-artifact-link">🔗 Τεκμήριο: ${ref.artifactRef}</div>` : '';
  card.innerHTML   = `
    <div class="ref-header">
      <div class="ref-title-text">${ref.title} ${depthBadge}</div>
      <div style="display:flex;align-items:center;gap:8px">
        <span class="ref-date">${dateStr}</span>
        <button class="card-btn-edit" onclick="editReflection('${ref.id}')" title="Επεξεργασία">✏</button>
        <button class="card-btn-del"  onclick="deleteItem('reflections','${ref.id}','Αναστοχασμός')" title="Διαγραφή">✕</button>
      </div>
    </div>
    <div class="ref-body">${ref.body}</div>
    ${promptHtml}${tagsHtml}${artLink}`;
  return card;
}
function renderReflections() {
  const list = document.getElementById('reflection-list');
  list.innerHTML = '';
  const refs = getData('reflections');
  if (!refs.length) {
    list.innerHTML = emptyState('✍', 'Δεν υπάρχουν αναστοχασμοί ακόμη', "openModal('reflection')");
    return;
  }
  refs.slice().reverse().forEach(r => list.appendChild(buildReflectionCard(r)));
}
function saveReflection() {
  const title = document.getElementById('ref-title-in').value.trim();
  const body  = document.getElementById('ref-body-in').value.trim();
  if (!title || !body) { alert('Συμπλήρωσε τίτλο και κείμενο'); return; }
  const prompt      = document.getElementById('ref-prompt-in').value.trim();
  const depth       = document.getElementById('ref-depth-in').value;
  const tags        = document.getElementById('ref-tags-in').value.split(',').map(t=>t.trim()).filter(Boolean);
  const artifactRef = document.getElementById('ref-artifact-in').value.trim();
  const refs = getData('reflections');
  if (currentEdit && currentEdit.type === 'reflections') {
    const idx = refs.findIndex(r => r.id === currentEdit.id);
    if (idx !== -1) refs[idx] = { ...refs[idx], title, body, prompt, depth, tags, artifactRef };
    showToast('✓ Ο αναστοχασμός ενημερώθηκε');
  } else {
    refs.push({ id:genId(), title, body, prompt, depth, tags, artifactRef, created:new Date().toISOString() });
    showToast('✓ Ο αναστοχασμός καταχωρήθηκε');
  }
  setData('reflections', refs);
  currentEdit = null;
  renderReflections(); updateCounts(); updateCompetencyGrid(); updateRadarChart(); renderTimeline(); renderDashboard();
  closeModal('reflection');
  ['ref-title-in','ref-body-in','ref-prompt-in','ref-tags-in','ref-artifact-in'].forEach(id => document.getElementById(id).value='');
}
function editReflection(id) {
  const item = getData('reflections').find(i => i.id === id);
  if (!item) return;
  currentEdit = { type:'reflections', id };
  document.getElementById('ref-title-in').value    = item.title;
  document.getElementById('ref-body-in').value     = item.body;
  document.getElementById('ref-prompt-in').value   = item.prompt || '';
  document.getElementById('ref-depth-in').value    = item.depth || 'descriptive';
  document.getElementById('ref-tags-in').value     = (item.tags||[]).join(', ');
  document.getElementById('ref-artifact-in').value = item.artifactRef || '';
  document.getElementById('modal-reflection').classList.add('open');
}

/* ── GOALS ───────────────────────────────────────────── */
function buildGoalItem(goal) {
  const item = document.createElement('div');
  item.className = 'goal-item';
  item.dataset.id = goal.id;
  const statusLabel = { done:'✓ Ολοκληρώθηκε', prog:'⏳ Σε εξέλιξη', pend:'○ Εκκρεμεί' };
  const dateStr = fmtDate(goal.date);
  item.innerHTML = `
    <div class="goal-dot gs-${goal.status}"><div class="gdot-inner"></div></div>
    <div style="flex:1">
      <div class="goal-text">${goal.text}</div>
      <div class="goal-date">${statusLabel[goal.status]}${dateStr?' · Προθεσμία: '+dateStr:''}</div>
    </div>
    <div style="display:flex;gap:4px;flex-shrink:0">
      <button class="card-btn-edit" onclick="editGoal('${goal.id}')" title="Επεξεργασία">✏</button>
      <button class="card-btn-del"  onclick="deleteItem('goals','${goal.id}','Στόχος')" title="Διαγραφή">✕</button>
    </div>`;
  return item;
}
function renderGoals() {
  const list = document.getElementById('goal-list');
  list.innerHTML = '';
  const goals = getData('goals');
  if (!goals.length) {
    list.innerHTML = emptyState('🎯', 'Δεν υπάρχουν στόχοι ακόμη', "openModal('goal')");
    return;
  }
  goals.forEach(g => list.appendChild(buildGoalItem(g)));
}
function saveGoal() {
  const text   = document.getElementById('goal-text-in').value.trim();
  if (!text) { alert('Συμπλήρωσε τον στόχο'); return; }
  const status = document.getElementById('goal-status-in').value;
  const date   = document.getElementById('goal-date-in').value;
  const goals  = getData('goals');
  if (currentEdit && currentEdit.type === 'goals') {
    const idx = goals.findIndex(g => g.id === currentEdit.id);
    if (idx !== -1) goals[idx] = { ...goals[idx], text, status, date };
    showToast('✓ Ο στόχος ενημερώθηκε');
  } else {
    goals.push({ id:genId(), text, status, date });
    showToast('✓ Ο στόχος προστέθηκε');
  }
  setData('goals', goals);
  currentEdit = null;
  renderGoals(); updateCounts(); renderTimeline(); renderDashboard();
  closeModal('goal');
  document.getElementById('goal-text-in').value = '';
}
function editGoal(id) {
  const item = getData('goals').find(i => i.id === id);
  if (!item) return;
  currentEdit = { type:'goals', id };
  document.getElementById('goal-text-in').value    = item.text;
  document.getElementById('goal-status-in').value  = item.status;
  document.getElementById('goal-date-in').value    = item.date || '';
  document.getElementById('modal-goal').classList.add('open');
}

/* ── EVALUATIONS ─────────────────────────────────────── */
function criteriaAvgGrade(criteria) {
  const vals = Object.values(criteria).map(Number).filter(v => v > 0);
  if (!vals.length) return 'amber';
  const avg = vals.reduce((a,b)=>a+b,0) / vals.length;
  return avg >= 3.5 ? 'green' : avg >= 2 ? 'amber' : 'red';
}
function buildEvalCard(ev) {
  const card = document.createElement('div');
  card.className = 'eval-card';
  card.dataset.id = ev.id;
  const gradeLabel = { green:'Άριστα', amber:'Καλά', red:'Χρειάζεται βελτίωση' };
  const grade = criteriaAvgGrade(ev.criteria||{});
  const rubricRows = Object.entries(ev.criteria||{}).map(([key,val]) => {
    const v = Number(val);
    const dots = [1,2,3,4].map(i=>`<span class="dot${i<=v?(v>=3?' filled':' partial'):''}"></span>`).join('');
    return `<tr>
      <td class="rubric-label-col">${criteriaNames[key]||key}</td>
      <td><div class="rubric-dots">${dots}</div></td>
      <td style="font-size:12px;color:var(--gray-400);padding-left:8px">${levelLabels[v]||''}</td>
    </tr>`;
  }).join('');
  const commentHtml = ev.comment ? `<div class="eval-comment">${ev.comment}</div>` : '';
  card.innerHTML = `
    <div class="eval-top">
      <div class="eval-title-text">${ev.title}</div>
      <div style="display:flex;align-items:center;gap:8px">
        <span class="badge badge-${grade}">${gradeLabel[grade]}</span>
        <button class="card-btn-edit" onclick="editEval('${ev.id}')" title="Επεξεργασία">✏</button>
        <button class="card-btn-del"  onclick="deleteItem('evals','${ev.id}','Αξιολόγηση')" title="Διαγραφή">✕</button>
      </div>
    </div>
    <table class="rubric-table">${rubricRows}</table>
    ${commentHtml}`;
  return card;
}
function renderEvals() {
  const list = document.getElementById('eval-list');
  list.innerHTML = '';
  const evals = getData('evals');
  if (!evals.length) {
    list.innerHTML = emptyState('📊', 'Δεν υπάρχουν αξιολογήσεις ακόμη', "openModal('eval')");
    return;
  }
  evals.forEach(ev => list.appendChild(buildEvalCard(ev)));
}
function saveEval() {
  const title = document.getElementById('eval-title-in').value.trim();
  if (!title) { alert('Συμπλήρωσε τον τίτλο'); return; }
  const criteria = { c1:document.getElementById('eval-c1').value, c2:document.getElementById('eval-c2').value, c3:document.getElementById('eval-c3').value, c4:document.getElementById('eval-c4').value };
  const comment  = document.getElementById('eval-comment-in').value.trim();
  const evals = getData('evals');
  if (currentEdit && currentEdit.type === 'evals') {
    const idx = evals.findIndex(e => e.id === currentEdit.id);
    if (idx !== -1) evals[idx] = { ...evals[idx], title, criteria, comment };
    showToast('✓ Η αξιολόγηση ενημερώθηκε');
  } else {
    evals.push({ id:genId(), title, criteria, comment });
    showToast('✓ Η αξιολόγηση καταχωρήθηκε');
  }
  setData('evals', evals);
  currentEdit = null;
  renderEvals(); updateCounts(); updateCompetencyGrid(); updateRadarChart(); renderTimeline(); renderDashboard();
  closeModal('eval');
  document.getElementById('eval-title-in').value = '';
  document.getElementById('eval-comment-in').value = '';
}
function editEval(id) {
  const item = getData('evals').find(i => i.id === id);
  if (!item) return;
  currentEdit = { type:'evals', id };
  document.getElementById('eval-title-in').value   = item.title;
  document.getElementById('eval-c1').value = (item.criteria||{}).c1 || '3';
  document.getElementById('eval-c2').value = (item.criteria||{}).c2 || '3';
  document.getElementById('eval-c3').value = (item.criteria||{}).c3 || '3';
  document.getElementById('eval-c4').value = (item.criteria||{}).c4 || '3';
  document.getElementById('eval-comment-in').value = item.comment || '';
  document.getElementById('modal-eval').classList.add('open');
}

/* ── Competency Grid ─────────────────────────────────── */
const compColor = pct => pct >= 75 ? 'var(--green)' : pct >= 50 ? '#4A8FC4' : pct >= 25 ? 'var(--amber)' : 'var(--gray-200)';
function updateCompetencyGrid() {
  const evals = getData('evals');
  const refs  = getData('reflections');
  ['c1','c2','c3','c4'].forEach(key => {
    const vals = evals.map(ev=>Number((ev.criteria||{})[key]||0)).filter(v=>v>0);
    const avg  = vals.length ? vals.reduce((a,b)=>a+b,0)/vals.length : 0;
    const pct  = Math.round((avg/4)*100);
    const bar  = document.getElementById('bar-'+key);
    const lbl  = document.getElementById('pct-'+key);
    if (bar) { bar.style.width = pct+'%'; bar.style.background = compColor(pct); }
    if (lbl) lbl.textContent = pct > 0 ? pct+'%' : '—';
  });
  const rPct = Math.min(100, Math.round((refs.length/4)*100));
  const rBar = document.getElementById('bar-reflect');
  const rLbl = document.getElementById('pct-reflect');
  if (rBar) { rBar.style.width = rPct+'%'; rBar.style.background = compColor(rPct); }
  if (rLbl) rLbl.textContent = rPct > 0 ? rPct+'%' : '—';
}

/* ── Profile modal ───────────────────────────────────── */
function editProfile() {
  document.getElementById('prof-name').value = document.getElementById('profileName').textContent;
  document.getElementById('prof-dept').value = document.getElementById('profileDept').textContent;
  const amSem = document.getElementById('profileAM').textContent;
  const amM   = amSem.match(/ΑΜ:\s*([^·]+)/);
  const semM  = amSem.match(/·\s*(.+)$/);
  document.getElementById('prof-am').value  = amM  ? amM[1].trim()  : '';
  document.getElementById('prof-sem').value = semM ? semM[1].trim() : '';
  document.getElementById('prof-bio').value = document.getElementById('pBio').textContent.trim();
  openModal('profile');
}
function saveProfile() {
  const name = document.getElementById('prof-name').value.trim();
  if (!name) { alert('Συμπλήρωσε το ονοματεπώνυμο'); return; }
  const dept = document.getElementById('prof-dept').value.trim();
  const am   = document.getElementById('prof-am').value.trim();
  const sem  = document.getElementById('prof-sem').value.trim();
  const bio  = document.getElementById('prof-bio').value.trim();
  const profile = { name, dept, am, sem, amLine:(am?'ΑΜ: '+am:'')+(sem?' · '+sem:''), bio:bio||document.getElementById('pBio').textContent.trim() };
  applyProfileToUI(profile);
  saveUserProfile(getSessionUser(), profile);
  closeModal('profile');
  renderDashboard();
  showToast('✓ Το προφίλ ενημερώθηκε');
}

/* ── Empty state helper ──────────────────────────────── */
function emptyState(icon, text, action) {
  return `<div class="empty-state">
    <div class="es-icon">${icon}</div>
    <div class="es-text">${text}</div>
    <button class="btn-sm primary es-btn" onclick="${action}">+ Προσθήκη</button>
  </div>`;
}

/* ── Counts & Progress ───────────────────────────────── */
function updateCounts() {
  const arts   = getData('artifacts').length;
  const refs   = getData('reflections').length;
  const goals  = getData('goals');
  const evals  = getData('evals').length;
  const done   = goals.filter(g=>g.status==='done').length;
  const set = (id, v) => { const el=document.getElementById(id); if(el) el.textContent=v; };
  set('badge-tekmiria',    arts);
  set('badge-anastoxasmos',refs);
  set('badge-stoxoi',      goals.length);
  set('badge-axiologisi',  evals);
  set('countArtifacts',    arts);
  set('countRef',          refs);
  set('countGoals',        goals.length);
  set('countDone',         done);
  const pct = Math.round(Math.min(100, (arts/6*35)+(refs/4*25)+(done/(goals.length||1)*25)+(evals/4*15)));
  set('progressPct', pct+'%');
  const fill = document.getElementById('progressFill');
  if (fill) fill.style.width = pct+'%';
  return pct;
}

/* ── Dashboard ───────────────────────────────────────── */
function renderDashboard() {
  const pct  = updateCounts();
  const arts  = getData('artifacts');
  const refs  = getData('reflections');
  const goals = getData('goals');
  const evals = getData('evals');

  // Greeting name
  const user = getSessionUser();
  const prof = user ? loadUserProfile(user) : null;
  const fname= (prof&&prof.name) ? prof.name.split(' ')[0] : 'Φοιτητή';
  const nameEl = document.getElementById('dash-name');
  if (nameEl) nameEl.textContent = fname;

  // Stat cards
  const set = (id,v) => { const el=document.getElementById(id); if(el) el.textContent=v; };
  set('dstat-arts',  arts.length);
  set('dstat-refs',  refs.length);
  set('dstat-goals', goals.length);
  set('dstat-evals', evals.length);

  // Progress ring
  set('dashPct', pct+'%');
  const ring = document.getElementById('dashRingCircle');
  if (ring) ring.style.strokeDashoffset = 314 * (1 - pct/100);

  // Deadline warnings
  renderDeadlineWarnings();

  // Recent activity
  const typeInfo = {
    artifacts:   { icon:'📁', sub: a => catLabels[a.cat]||'' },
    reflections: { icon:'✍', sub: r => depthLabels[r.depth]||'Αναστοχασμός' },
    goals:       { icon:'🎯', sub: g => ({done:'Ολοκληρώθηκε',prog:'Σε εξέλιξη',pend:'Εκκρεμεί'})[g.status] },
    evals:       { icon:'📊', sub: () => 'Αξιολόγηση' }
  };
  const all = [
    ...arts.map(i=>({ ...i, _type:'artifacts',   _date: i.date||i.created||'' })),
    ...refs.map(i=>({ ...i, _type:'reflections', _date: i.created||'' })),
    ...goals.map(i=>({ ...i,_type:'goals',       _date: i.date||'' })),
    ...evals.map(i=>({ ...i,_type:'evals',       _date: '' }))
  ].sort((a,b)=>(b._date||'').localeCompare(a._date||'')).slice(0,6);

  const actDiv = document.getElementById('recent-activity');
  if (actDiv) {
    if (!all.length) {
      actDiv.innerHTML = `<div class="empty-state"><div class="es-icon">🌱</div><div class="es-text">Ξεκίνα προσθέτοντας το πρώτο σου τεκμήριο!</div></div>`;
    } else {
      actDiv.innerHTML = all.map(item => {
        const info  = typeInfo[item._type];
        const label = item.title || item.text || '—';
        const sub   = info.sub(item);
        return `<div class="activity-item">
          <div class="act-icon">${info.icon}</div>
          <div class="act-body">
            <div class="act-label">${label.slice(0,60)}${label.length>60?'…':''}</div>
            <div class="act-sub">${sub}</div>
          </div>
        </div>`;
      }).join('');
    }
  }

  // Onboarding
  const profDone = !!(prof && prof.am && prof.dept && prof.dept !== 'Χρήστης e-Portfolio');
  const checks   = { profile: profDone, artifact: arts.length>0, reflection: refs.length>0, goal: goals.length>0 };
  const allDone  = Object.values(checks).every(Boolean);
  const wrap     = document.getElementById('onboarding-wrap');
  if (wrap) wrap.style.display = allDone ? 'none' : 'block';
  Object.entries(checks).forEach(([key, done]) => {
    const el = document.getElementById('ob-' + key);
    if (el) el.classList.toggle('ob-done', done);
  });
}

/* ══════════════════════════════════════════════════════
   SEARCH / FILTER / SORT — Τεκμήρια
   ══════════════════════════════════════════════════════ */
let activeCatFilter = 'all';

function setCatFilter(cat, btn) {
  activeCatFilter = cat;
  document.querySelectorAll('#filter-pills .fpill').forEach(b => b.classList.remove('active'));
  btn.classList.add('active');
  updateSectionVisibility();
  filterArtifacts();
}

function clearSearch() {
  document.getElementById('art-search').value = '';
  document.getElementById('art-search-clear').style.display = 'none';
  filterArtifacts();
}

function filterArtifacts() {
  const q     = (document.getElementById('art-search')?.value || '').toLowerCase().trim();
  const sort  = document.getElementById('art-sort')?.value || 'newest';
  const clearBtn = document.getElementById('art-search-clear');
  if (clearBtn) clearBtn.style.display = q ? 'block' : 'none';

  let arts = getData('artifacts');

  // Category filter
  if (activeCatFilter !== 'all') arts = arts.filter(a => a.cat === activeCatFilter);

  // Text search
  if (q) arts = arts.filter(a =>
    (a.title||'').toLowerCase().includes(q) ||
    (a.course||'').toLowerCase().includes(q) ||
    (a.desc||'').toLowerCase().includes(q)
  );

  // Sort
  arts = [...arts].sort((a, b) => {
    if (sort === 'newest') return (b.date||'').localeCompare(a.date||'');
    if (sort === 'oldest') return (a.date||'').localeCompare(b.date||'');
    if (sort === 'az')     return (a.title||'').localeCompare(b.title||'', 'el');
    if (sort === 'za')     return (b.title||'').localeCompare(a.title||'', 'el');
    return 0;
  });

  // Re-render grids with filtered results
  ['grid-academic','grid-practice','grid-digital'].forEach(gid => {
    const g = document.getElementById(gid);
    g.querySelectorAll('.artifact-card,.empty-section').forEach(c => c.remove());
  });
  arts.forEach(art => {
    const gid = catGrids[art.cat]||'grid-academic';
    const g   = document.getElementById(gid);
    g.insertBefore(buildArtifactCard(art), g.querySelector('.add-card'));
  });

  // Show/hide no-results
  const noRes = document.getElementById('no-results');
  if (noRes) noRes.style.display = (q || activeCatFilter !== 'all') && arts.length === 0 ? 'flex' : 'none';

  // Keep section visibility in sync
  updateSectionVisibility();
}

/* ══════════════════════════════════════════════════════
   TIMELINE — Χρονολόγιο
   ══════════════════════════════════════════════════════ */
let tlFilter = 'all';

function setTimelineFilter(type, btn) {
  tlFilter = type;
  document.querySelectorAll('.tl-filter-row .fpill').forEach(b => b.classList.remove('active'));
  btn.classList.add('active');
  renderTimeline();
}

function renderTimeline() {
  const list = document.getElementById('timeline-list');
  if (!list) return;

  const typeConf = {
    artifacts:   { color:'var(--green)',      icon:'📁', label:'Τεκμήριο' },
    reflections: { color:'#4A8FC4',           icon:'✍',  label:'Αναστοχασμός' },
    goals:       { color:'var(--amber)',      icon:'🎯', label:'Στόχος' },
    evals:       { color:'var(--green-dark)', icon:'📊', label:'Αξιολόγηση' }
  };

  let all = [
    ...getData('artifacts').map(i   => ({ ...i, _type:'artifacts',   _date: i.date||i.created||'' })),
    ...getData('reflections').map(i => ({ ...i, _type:'reflections', _date: i.created||'' })),
    ...getData('goals').map(i       => ({ ...i, _type:'goals',       _date: i.date||'' })),
    ...getData('evals').map(i       => ({ ...i, _type:'evals',       _date: '' }))
  ].filter(i => tlFilter === 'all' || i._type === tlFilter)
   .sort((a, b) => (b._date||'9999').localeCompare(a._date||'9999'));

  if (!all.length) {
    list.innerHTML = `<div class="empty-state"><div class="es-icon">📅</div><div class="es-text">Δεν υπάρχουν εγγραφές ακόμη.</div></div>`;
    return;
  }

  // Group by month/year
  const groups = {};
  all.forEach(item => {
    const d     = item._date ? new Date(item._date) : null;
    const key   = d && !isNaN(d) ? d.toLocaleDateString('el-GR',{month:'long',year:'numeric'}) : 'Χωρίς ημερομηνία';
    if (!groups[key]) groups[key] = [];
    groups[key].push(item);
  });

  list.innerHTML = Object.entries(groups).map(([month, items]) => `
    <div class="tl-month-group">
      <div class="tl-month-label">${month}</div>
      <div class="tl-entries">
        ${items.map(item => {
          const conf  = typeConf[item._type];
          const label = item.title || item.text || '—';
          const day   = fmtDate(item._date, {day:'2-digit', month:'2-digit'});
          let detail  = '';
          if (item._type==='artifacts')   detail = catLabels[item.cat]||'';
          if (item._type==='reflections') detail = depthLabels[item.depth]||'';
          if (item._type==='goals')       detail = ({done:'✓ Ολοκληρώθηκε',prog:'Σε εξέλιξη',pend:'Εκκρεμεί'})[item.status]||'';
          if (item._type==='evals')       detail = 'Ρουμπρίκα Bloom';
          return `
            <div class="tl-entry">
              <div class="tl-dot" style="background:${conf.color}"></div>
              <div class="tl-card">
                <div class="tl-card-head">
                  <span class="tl-type-badge" style="background:${conf.color}22;color:${conf.color}">${conf.icon} ${conf.label}</span>
                  <span class="tl-day">${day}</span>
                </div>
                <div class="tl-title">${label.slice(0,80)}${label.length>80?'…':''}</div>
                ${detail ? `<div class="tl-detail">${detail}</div>` : ''}
              </div>
            </div>`;
        }).join('')}
      </div>
    </div>`).join('');
}

/* ══════════════════════════════════════════════════════
   GOAL DEADLINE WARNINGS
   ══════════════════════════════════════════════════════ */
function renderDeadlineWarnings() {
  const section  = document.getElementById('deadline-section');
  const list     = document.getElementById('deadline-list');
  if (!section || !list) return;

  const today   = new Date(); today.setHours(0,0,0,0);
  const in7     = new Date(today); in7.setDate(in7.getDate() + 7);

  const warnings = getData('goals').filter(g => g.status !== 'done' && g.date).map(g => {
    const d = new Date(g.date); d.setHours(0,0,0,0);
    const diff = Math.round((d - today) / 86400000);
    return { ...g, diff };
  }).filter(g => g.diff <= 7).sort((a, b) => a.diff - b.diff);

  if (!warnings.length) { section.style.display = 'none'; return; }
  section.style.display = 'block';

  list.innerHTML = warnings.map(g => {
    const overdue = g.diff < 0;
    const cls     = overdue ? 'dw-overdue' : g.diff <= 2 ? 'dw-urgent' : 'dw-soon';
    const label   = overdue ? `Καθυστέρηση ${Math.abs(g.diff)} ημ.` : g.diff === 0 ? 'Σήμερα!' : `${g.diff} ημ. ακόμη`;
    return `<div class="deadline-warn ${cls}">
      <div class="dw-dot"></div>
      <div class="dw-text">${g.text.slice(0,70)}${g.text.length>70?'…':''}</div>
      <span class="dw-badge">${label}</span>
    </div>`;
  }).join('');
}

/* ══════════════════════════════════════════════════════
   SVG RADAR CHART — Ικανότητες
   ══════════════════════════════════════════════════════ */
function buildRadarChart(scores) {
  // scores = [c1, c2, c3, c4, reflect] each 0-100
  const cx = 100, cy = 100, r = 75;
  const labels = ['Θεωρητική\nΓνώση','Πρακτική\nΕφαρμογή','Αναλυτική\nΣκέψη','Κριτική\nΙκανότητα','Αναστοχα-\nστικότητα'];
  const n = 5;
  const angle = i => (i * 2 * Math.PI / n) - Math.PI / 2;

  const gridPoly = lvl => Array.from({length:n}, (_,i) => {
    const a = angle(i), frac = lvl/4;
    return `${cx + r*frac*Math.cos(a)},${cy + r*frac*Math.sin(a)}`;
  }).join(' ');

  const dataPoints = scores.map((s,i) => {
    const a = angle(i), frac = (s/100);
    return `${cx + r*frac*Math.cos(a)},${cy + r*frac*Math.sin(a)}`;
  }).join(' ');

  const axisLines = Array.from({length:n}, (_,i) => {
    const a = angle(i);
    return `<line x1="${cx}" y1="${cy}" x2="${cx+r*Math.cos(a)}" y2="${cy+r*Math.sin(a)}" stroke="var(--gray-200)" stroke-width="1"/>`;
  }).join('');

  const labelEls = labels.map((lbl, i) => {
    const a = angle(i), dist = r + 20;
    const x = cx + dist*Math.cos(a), y = cy + dist*Math.sin(a);
    const anchor = Math.cos(a) > 0.1 ? 'start' : Math.cos(a) < -0.1 ? 'end' : 'middle';
    const lines  = lbl.split('\n');
    return `<text x="${x}" y="${y - (lines.length-1)*6}" text-anchor="${anchor}" font-size="9" fill="var(--gray-400)" font-family="DM Sans,sans-serif">
      ${lines.map((l,j) => `<tspan x="${x}" dy="${j===0?0:12}">${l}</tspan>`).join('')}
    </text>`;
  }).join('');

  return `<svg viewBox="0 0 200 200" width="200" height="200" style="overflow:visible">
    ${[1,2,3,4].map(l => `<polygon points="${gridPoly(l)}" fill="none" stroke="var(--gray-200)" stroke-width="1"/>`).join('')}
    ${axisLines}
    <polygon points="${dataPoints}" fill="rgba(103,173,224,0.25)" stroke="#67ADE0" stroke-width="2"/>
    ${scores.map((s,i) => {
      const a = angle(i), frac = s/100;
      return `<circle cx="${cx+r*frac*Math.cos(a)}" cy="${cy+r*frac*Math.sin(a)}" r="4" fill="#67ADE0"/>`;
    }).join('')}
    ${labelEls}
  </svg>`;
}

function updateRadarChart() {
  const wrap = document.getElementById('radar-wrap');
  if (!wrap) return;
  const evals = getData('evals');
  const refs  = getData('reflections');

  const compScore = key => {
    const vals = evals.map(ev => Number((ev.criteria||{})[key]||0)).filter(v=>v>0);
    return vals.length ? Math.round((vals.reduce((a,b)=>a+b,0)/vals.length/4)*100) : 0;
  };
  const scores = [compScore('c1'), compScore('c2'), compScore('c3'), compScore('c4'),
                  Math.min(100, Math.round((refs.length/4)*100))];
  wrap.innerHTML = buildRadarChart(scores);
}

/* ══════════════════════════════════════════════════════
   IMPORT JSON
   ══════════════════════════════════════════════════════ */
function importData(event) {
  const file = event.target.files[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = e => {
    try {
      const data = JSON.parse(e.target.result);
      const types = ['artifacts','reflections','goals','evals'];
      let imported = 0;
      types.forEach(t => {
        if (Array.isArray(data[t]) && data[t].length > 0) {
          setData(t, data[t]); imported += data[t].length;
        }
      });
      if (imported === 0) { showToast('⚠ Δεν βρέθηκαν δεδομένα στο αρχείο'); return; }
      initData();
      showToast(`✓ Εισήχθησαν ${imported} εγγραφές`);
    } catch { showToast('⚠ Μη έγκυρο αρχείο JSON'); }
    event.target.value = '';
  };
  reader.readAsText(file);
}

/* ══════════════════════════════════════════════════════
   EXPORT AS STANDALONE HTML PORTFOLIO
   ══════════════════════════════════════════════════════ */
function exportAsHTML() {
  const user    = getSessionUser();
  const profile = user ? loadUserProfile(user) : {};
  const name    = profile.name || 'Φοιτητής';
  const dept    = profile.dept || '';
  const am      = profile.am  || '';
  const sem     = profile.sem || '';
  const bio     = profile.bio || '';
  const arts    = getData('artifacts');
  const refs    = getData('reflections');
  const goals   = getData('goals');
  const evals   = getData('evals');
  const date    = new Date().toLocaleDateString('el-GR',{day:'numeric',month:'long',year:'numeric'});
  const initials= name.split(' ').map(w=>w[0]).join('').slice(0,2).toUpperCase();

  const gradeLabel = { green:'Άριστα', amber:'Καλά', red:'Χρειάζεται βελτίωση' };
  const depthLbl   = { descriptive:'Περιγραφικός', analytical:'Αναλυτικός', critical:'Κριτικός' };
  const statusLbl  = { done:'✓ Ολοκληρώθηκε', prog:'⏳ Σε εξέλιξη', pend:'○ Εκκρεμεί' };

  const html = `<!DOCTYPE html>
<html lang="el">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>e-Portfolio — ${name}</title>
<link href="https://fonts.googleapis.com/css2?family=DM+Serif+Display&family=DM+Sans:wght@300;400;500&display=swap" rel="stylesheet">
<style>
*{box-sizing:border-box;margin:0;padding:0}
body{font-family:'DM Sans',sans-serif;background:#F5F5F2;color:#18181A;font-size:15px;line-height:1.6}
.container{max-width:860px;margin:0 auto;padding:2.5rem 1.5rem}
.portfolio-header{background:#123C64;color:#fff;border-radius:14px;padding:2.5rem;margin-bottom:2rem;display:flex;gap:2rem;align-items:center;flex-wrap:wrap}
.avatar{width:80px;height:80px;border-radius:50%;background:linear-gradient(135deg,#67ADE0,#4A8FC4);display:flex;align-items:center;justify-content:center;font-size:26px;font-weight:500;flex-shrink:0}
.hname{font-family:'DM Serif Display',serif;font-size:26px;margin-bottom:4px}
.hdept{color:rgba(255,255,255,0.7);font-size:14px;margin-bottom:6px}
.hbio{color:rgba(255,255,255,0.65);font-size:13px;max-width:500px;line-height:1.6}
.section{margin-bottom:2.5rem}
.section-title{font-family:'DM Serif Display',serif;font-size:20px;color:#123C64;border-bottom:2px solid #67ADE0;padding-bottom:6px;margin-bottom:1rem}
.art-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(220px,1fr));gap:12px}
.art-card{background:#fff;border:1px solid #EDEDE8;border-radius:10px;padding:1rem;box-shadow:0 1px 3px rgba(18,60,100,0.07)}
.art-title{font-weight:500;font-size:14px;margin-bottom:4px}
.art-course{font-size:11px;color:#4A8FC4;background:#E8F4FB;border-radius:4px;padding:2px 7px;display:inline-block;margin-bottom:6px}
.art-meta{font-size:12px;color:#9D9D88}
.art-tag{font-size:11px;padding:2px 8px;border-radius:99px;background:#EDEDE8;color:#9D9D88;display:inline-block;margin-top:6px}
.ref-card{background:#fff;border:1px solid #EDEDE8;border-radius:10px;padding:1.25rem;margin-bottom:10px;box-shadow:0 1px 3px rgba(18,60,100,0.07)}
.ref-head{display:flex;justify-content:space-between;align-items:center;margin-bottom:8px}
.ref-title{font-weight:500;font-size:15px}
.ref-date{font-size:12px;color:#9D9D88}
.ref-depth{font-size:11px;padding:2px 8px;border-radius:99px;background:#E8F4FB;color:#4A8FC4;display:inline-block;margin-left:8px}
.ref-body{font-size:14px;color:#3A3A35;line-height:1.7}
.eval-card{background:#fff;border:1px solid #EDEDE8;border-radius:10px;padding:1.25rem;margin-bottom:10px;box-shadow:0 1px 3px rgba(18,60,100,0.07)}
.eval-title{font-weight:500;font-size:15px;margin-bottom:10px}
.crit-row{display:flex;align-items:center;gap:12px;padding:5px 0;border-bottom:1px solid #EDEDE8;font-size:13px}
.crit-row:last-child{border-bottom:none}
.crit-name{width:160px;color:#3A3A35}
.crit-dots{display:flex;gap:5px}
.dot{width:12px;height:12px;border-radius:50%;background:#EDEDE8;border:1px solid #D5D5C8}
.dot.f{background:#67ADE0;border-color:#67ADE0}
.dot.p{background:#D4892A;border-color:#D4892A}
.crit-lbl{font-size:11px;color:#9D9D88}
.goal-item{display:flex;gap:10px;align-items:flex-start;background:#fff;border:1px solid #EDEDE8;border-radius:10px;padding:1rem;margin-bottom:8px;box-shadow:0 1px 3px rgba(18,60,100,0.07)}
.g-dot{width:20px;height:20px;border-radius:50%;flex-shrink:0;margin-top:2px}
.gs-done{background:#E8F4FB}.gs-done .gi{background:#67ADE0}
.gs-prog{background:#F7EDD8}.gs-prog .gi{background:#D4892A}
.gs-pend{background:#EDEDE8}.gs-pend .gi{background:#9D9D88}
.gi{width:8px;height:8px;border-radius:50%;margin:6px}
.g-text{font-size:14px;color:#18181A}
.g-stat{font-size:12px;color:#9D9D88;margin-top:2px}
.footer{text-align:center;color:#9D9D88;font-size:12px;padding:2rem 0;border-top:1px solid #EDEDE8;margin-top:2rem}
@media print{body{background:#fff}.portfolio-header{-webkit-print-color-adjust:exact;print-color-adjust:exact}}
</style>
</head>
<body>
<div class="container">
  <div class="portfolio-header">
    <div class="avatar">${initials}</div>
    <div>
      <div class="hname">${name}</div>
      <div class="hdept">${[dept, am?'ΑΜ: '+am:'', sem].filter(Boolean).join(' · ')}</div>
      ${bio ? `<div class="hbio">${bio}</div>` : ''}
    </div>
  </div>

  ${arts.length ? `
  <div class="section">
    <div class="section-title">📁 Τεκμήρια (${arts.length})</div>
    <div class="art-grid">
      ${arts.map(a => `
      <div class="art-card">
        <div class="art-title">${a.title}</div>
        ${a.course ? `<div class="art-course">${a.course}</div>` : ''}
        ${a.desc ? `<div class="art-meta" style="margin-bottom:4px">${a.desc.slice(0,80)}</div>` : ''}
        <div class="art-meta">${a.date ? new Date(a.date).toLocaleDateString('el-GR',{month:'long',year:'numeric'}) : ''}</div>
        <span class="art-tag">${catLabels[a.cat]||a.cat}</span>
      </div>`).join('')}
    </div>
  </div>` : ''}

  ${refs.length ? `
  <div class="section">
    <div class="section-title">✍ Αναστοχασμός (${refs.length})</div>
    ${refs.map(r => `
    <div class="ref-card">
      <div class="ref-head">
        <div class="ref-title">${r.title}<span class="ref-depth">${depthLbl[r.depth]||''}</span></div>
        <div class="ref-date">${r.created ? new Date(r.created).toLocaleDateString('el-GR',{day:'numeric',month:'short',year:'numeric'}) : ''}</div>
      </div>
      <div class="ref-body">${r.body}</div>
    </div>`).join('')}
  </div>` : ''}

  ${evals.length ? `
  <div class="section">
    <div class="section-title">📊 Αξιολογήσεις (${evals.length})</div>
    ${evals.map(ev => {
      const g = criteriaAvgGrade(ev.criteria||{});
      return `<div class="eval-card">
        <div class="eval-title">${ev.title} — <span style="color:${g==='green'?'#67ADE0':g==='amber'?'#D4892A':'#A32D2D'}">${gradeLabel[g]}</span></div>
        ${Object.entries(ev.criteria||{}).map(([k,v]) => {
          const val = Number(v);
          const dots = [1,2,3,4].map(i=>`<div class="dot${i<=val?(val>=3?' f':' p'):''}"></div>`).join('');
          return `<div class="crit-row"><div class="crit-name">${criteriaNames[k]||k}</div><div class="crit-dots">${dots}</div><div class="crit-lbl">${levelLabels[val]||''}</div></div>`;
        }).join('')}
        ${ev.comment ? `<div style="margin-top:8px;font-size:13px;color:#9D9D88;font-style:italic">${ev.comment}</div>` : ''}
      </div>`;
    }).join('')}
  </div>` : ''}

  ${goals.length ? `
  <div class="section">
    <div class="section-title">🎯 Μαθησιακοί Στόχοι (${goals.length})</div>
    ${goals.map(g => `
    <div class="goal-item">
      <div class="g-dot gs-${g.status}"><div class="gi"></div></div>
      <div><div class="g-text">${g.text}</div>
      <div class="g-stat">${statusLbl[g.status]}${g.date?' · Προθεσμία: '+new Date(g.date).toLocaleDateString('el-GR',{month:'long',year:'numeric'}):''}</div></div>
    </div>`).join('')}
  </div>` : ''}

  <div class="footer">e-Portfolio Φοιτητικός Ψηφιακός Φάκελος · Εξήχθη ${date}</div>
</div>
</body>
</html>`;

  const blob = new Blob([html], {type:'text/html;charset=utf-8'});
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = `eportfolio-${name.replace(/\s+/g,'-')}.html`;
  a.click();
  showToast('✓ Το HTML portfolio εξήχθη');
}

/* ── Export ──────────────────────────────────────────── */
function exportData() {
  const data = {
    student:     { name: document.getElementById('profileName').textContent, dept: document.getElementById('profileDept').textContent },
    artifacts:   getData('artifacts'),
    reflections: getData('reflections'),
    goals:       getData('goals'),
    evals:       getData('evals'),
    exported:    new Date().toLocaleString('el-GR')
  };
  const blob = new Blob([JSON.stringify(data, null, 2)], {type:'application/json'});
  const a = document.createElement('a'); a.href = URL.createObjectURL(blob);
  a.download = 'eportfolio-export.json'; a.click();
  showToast('✓ Εξαγωγή ολοκληρώθηκε');
}

/* ── Keyboard shortcuts ──────────────────────────────── */
document.addEventListener('keydown', e => {
  if (e.key === 'Escape') document.querySelectorAll('.modal-overlay.open').forEach(m => {
    const type = m.id.replace('modal-',''); closeModal(type);
  });
});

/* ── Init ────────────────────────────────────────────── */
function initData() {
  renderArtifacts();
  renderReflections();
  renderGoals();
  renderEvals();
  updateCompetencyGrid();
  updateRadarChart();
  renderTimeline();
  renderDashboard();
  updateSectionVisibility();
  updateFileAccept();
}

initTheme();
initAuth();
initData();
