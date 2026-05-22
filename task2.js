
  /* ── STATE ── */
  let profiles = JSON.parse(localStorage.getItem('spr_profiles') || '[]');
  let pendingAction = null; // { type: 'edit'|'delete', index: number }
  let editingIndex  = null;

  /* ── INIT ── */
  renderProfiles();

  /* ── SAVE NEW PROFILE ── */
  function saveProfile() {
    const name     = document.getElementById('inp-name').value.trim();
    const email    = document.getElementById('inp-email').value.trim();
    const password = document.getElementById('inp-password').value;
    const age      = document.getElementById('inp-age').value.trim();

    if (isNaN(age) || +age < 1 || +age > 120) {
      showToast('ENTER A VALID AGE', 'error'); return;
    }

    profiles.push({ name, email, password, age: +age });
    persist();
    renderProfiles();
    clearForm();
    showToast('PROFILE SAVED', 'success');
  }

  function clearForm() {
    ['inp-name','inp-email','inp-password','inp-age'].forEach(id =>
      document.getElementById(id).value = '');
  }

  /* ── RENDER ── */
  function esc(str) {
    return str.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;')
              .replace(/"/g,'&quot;').replace(/'/g,'&#39;');
  }
  function renderProfiles() {
    const list = document.getElementById('profiles-list');
    const badge = document.getElementById('count-badge');
    badge.textContent = profiles.length + (profiles.length === 1 ? ' record' : ' records');

    if (!profiles.length) {
      list.innerHTML = `
        <div class="empty-state">
          <div class="icon">🔒</div>
          <div>NO RECORDS FOUND<br>ADD A PROFILE ABOVE</div>
        </div>`;
      return;
    }

    list.innerHTML = profiles.map((p, i) => `
      <div class="profile-card" id="card-${i}">
        <div class="profile-info">
          <div class="profile-name">${esc(p.name)}</div>
          <div class="profile-meta">
            <span> ${esc(p.email)}</span>
            <span> AGE ${esc(String(p.age))}</span>
            <span class="badge">LOCKED</span>
          </div>
        </div>
        <div class="profile-actions">
          <button class="btn btn-edit" onclick="requestAction('edit',${i})">EDIT</button>
          <button class="btn btn-delete" onclick="requestAction('delete',${i})">DELETE</button>
        </div>
      </div>`).join('');
  }

  /* ── AUTH GATE ── */
  function requestAction(type, index) {
    pendingAction = { type, index };
    document.getElementById('auth-input').value = '';
    document.getElementById('auth-error').style.display = 'none';
    document.getElementById('auth-modal').classList.add('open');
    setTimeout(() => document.getElementById('auth-input').focus(), 50);
  }

  function confirmAuth() {
    const entered = document.getElementById('auth-input').value;
    const profile = profiles[pendingAction.index];

    if (entered !== profile.password) {
      document.getElementById('auth-error').style.display = 'block';
      document.getElementById('auth-input').value = '';
      return;
    }

    closeAuthModal();

    if (pendingAction.type === 'delete') {
      doDelete(pendingAction.index);
    } else {
      openEditModal(pendingAction.index);
    }
  }

  function closeAuthModal() {
    document.getElementById('auth-modal').classList.remove('open');
    document.getElementById('auth-error').style.display = 'none';
  }

  /* ── DELETE ── */
  function doDelete(index) {
    profiles.splice(index, 1);
    persist();
    renderProfiles();
    showToast('PROFILE DELETED', 'error');
  }

  /* ── EDIT ── */
  function openEditModal(index) {
    editingIndex = index;
    const p = profiles[index];
    document.getElementById('edit-name').value  = p.name;
    document.getElementById('edit-email').value = p.email;
    document.getElementById('edit-age').value   = p.age;
    document.getElementById('edit-modal').classList.add('open');
    setTimeout(() => document.getElementById('edit-name').focus(), 50);
  }

  function saveEdit() {
    const name  = document.getElementById('edit-name').value.trim();
    const email = document.getElementById('edit-email').value.trim();
    const age   = document.getElementById('edit-age').value.trim();

    if (!name || !email || !age) { showToast('ALL FIELDS REQUIRED', 'error'); return; }
    if (isNaN(age) || +age < 1 || +age > 120) { showToast('VALID AGE REQUIRED', 'error'); return; }

    profiles[editingIndex].name  = name;
    profiles[editingIndex].email = email;
    profiles[editingIndex].age   = +age;
    persist();
    renderProfiles();
    closeEditModal();
    showToast('PROFILE UPDATED', 'success');
  }

  function closeEditModal() {
    document.getElementById('edit-modal').classList.remove('open');
    editingIndex = null;
  }

  /* ── UTILS ── */
  function persist() {
    localStorage.setItem('spr_profiles', JSON.stringify(profiles));
  }

  

  let toastTimer;
  function showToast(msg, type = 'success') {
    const t = document.getElementById('toast');
    t.textContent = msg;
    t.className = 'show ' + type;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => { t.className = ''; }, 2800);
  }

  /* Close modals on overlay click */
  document.getElementById('auth-modal').addEventListener('click', function(e) {
    if (e.target === this) closeAuthModal();
  });
  document.getElementById('edit-modal').addEventListener('click', function(e) {
    if (e.target === this) closeEditModal();
  });
