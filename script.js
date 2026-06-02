/* ═══════════════════════════════════════════════════════
   e-Portfolio — main script
   ═══════════════════════════════════════════════════════ */

const typeIcons   = { pdf:'📄', doc:'📝', vid:'🎥', img:'🖼', lnk:'🔗' };
const typeClasses = { pdf:'icon-pdf', doc:'icon-doc', vid:'icon-vid', img:'icon-img', lnk:'icon-lnk' };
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
let currentEdit  = null;   // { type, id }
let lastDeleted  = null;   // { type, item }
let undoTimer    = null;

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
function openModal(type) {
  if (type === 'artifact' && !currentEdit) document.getElementById('art-date').value = new Date().toISOString().split('T')[0];
  if (type === 'goal'     && !currentEdit) document.getElementById('goal-date-in').value = '';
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

/* ── ARTIFACTS ───────────────────────────────────────── */
function buildArtifactCard(art) {
  const card = document.createElement('div');
  card.className = 'artifact-card';
  card.dataset.id = art.id;
  const dateStr    = art.date ? new Date(art.date).toLocaleDateString('el-GR',{month:'long',year:'numeric'}) : '';
  const compTags   = (art.competencies||[]).map(c=>`<span class="artifact-comp-tag">${compLabels[c]||c}</span>`).join('');
  const courseBadge= art.course ? `<div class="artifact-course">${art.course}</div>` : '';
  const descSnip   = art.desc   ? `<div class="artifact-desc">${art.desc.slice(0,80)}${art.desc.length>80?'…':''}</div>` : '';
  card.innerHTML = `
    <div class="card-actions">
      <button class="card-btn-edit"  onclick="editArtifact('${art.id}')"  title="Επεξεργασία">✏</button>
      <button class="card-btn-del"   onclick="deleteItem('artifacts','${art.id}','Τεκμήριο')" title="Διαγραφή">✕</button>
    </div>
    <div class="artifact-icon ${typeClasses[art.type]||'icon-pdf'}">${typeIcons[art.type]||'📄'}</div>
    <div class="artifact-name">${art.title}</div>
    ${courseBadge}${descSnip}
    <div class="artifact-meta">${dateStr}</div>
    <span class="artifact-tag">${catLabels[art.cat]||art.cat}</span>
    ${compTags ? `<div class="artifact-comp-tags">${compTags}</div>` : ''}`;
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
  if (currentEdit && currentEdit.type === 'artifacts') {
    const idx = arts.findIndex(a => a.id === currentEdit.id);
    if (idx !== -1) arts[idx] = { ...arts[idx], title, type, cat, date, course, desc, competencies };
    showToast('✓ Το τεκμήριο ενημερώθηκε');
  } else {
    arts.push({ id:genId(), title, type, cat, date, course, desc, competencies });
    showToast('✓ Το τεκμήριο προστέθηκε');
  }
  setData('artifacts', arts);
  renderArtifacts(); updateCounts(); renderDashboard();
  closeModal('artifact');
  ['art-title','art-course','art-desc'].forEach(id => document.getElementById(id).value='');
  document.querySelectorAll('#modal-artifact .comp-checks input').forEach(cb => cb.checked=false);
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
  document.getElementById('modal-artifact').classList.add('open');
}

/* ── REFLECTIONS ─────────────────────────────────────── */
function buildReflectionCard(ref) {
  const card = document.createElement('div');
  card.className = 'ref-card';
  card.dataset.id = ref.id;
  const dateStr    = ref.created ? new Date(ref.created).toLocaleDateString('el-GR',{day:'numeric',month:'short',year:'numeric'}) : '';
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
  renderReflections(); updateCounts(); updateCompetencyGrid(); renderDashboard();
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
  const dateStr = goal.date ? new Date(goal.date).toLocaleDateString('el-GR',{month:'long',year:'numeric'}) : '';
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
  renderGoals(); updateCounts(); renderDashboard();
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
  renderEvals(); updateCounts(); updateCompetencyGrid(); renderDashboard();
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
  renderDashboard();
}

initTheme();
initAuth();
initData();
