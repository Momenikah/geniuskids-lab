// Identitas lokal tanpa server/database: email hanya dipakai sebagai penanda akun
// untuk memisahkan data tiap keluarga di perangkat ini. Tidak ada password.
const $ = selector => document.querySelector(selector);
const esc = value => String(value ?? '').replace(/[&<>"']/g, c => ({ '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;' }[c]));
const SESSION_KEY = 'genius-kids-lab-session';
const ACCOUNTS_KEY = 'genius-kids-lab-accounts';
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
let user = null;

const read = key => { try { return JSON.parse(localStorage.getItem(key)); } catch { return null; } };
const accounts = () => { const list = read(ACCOUNTS_KEY); return list && typeof list === 'object' && !Array.isArray(list) ? list : {}; };

export const currentUser = () => user;
export function dataKey(email = user?.email) { return `genius-kids-lab-v1:${email}`; }
export async function initAuth() {
  const session = read(SESSION_KEY);
  user = session && typeof session.email === 'string' && EMAIL.test(session.email) ? { id: session.email, email: session.email, name: String(session.name || session.email.split('@')[0]).slice(0, 80) } : null;
}
function signIn(name, email) {
  const list = accounts();
  const finalName = name || list[email]?.name || email.split('@')[0];
  list[email] = { name: finalName, lastLogin: new Date().toISOString() };
  try {
    localStorage.setItem(ACCOUNTS_KEY, JSON.stringify(list));
    localStorage.setItem(SESSION_KEY, JSON.stringify({ email, name: finalName }));
  } catch { throw new Error('Penyimpanan browser penuh atau diblokir. Izinkan penyimpanan situs lalu coba lagi.'); }
}
function message(form, text, success = false) {
  const node = form.querySelector('[data-message]');
  node.textContent = text;
  node.className = `form-message ${success ? 'success' : 'error'}`;
  node.setAttribute('role', success ? 'status' : 'alert');
}

export function renderAuthPage() {
  document.title = 'Masuk · Genius Kids Lab';
  const known = Object.entries(accounts()).sort((a, b) => String(b[1].lastLogin).localeCompare(String(a[1].lastLogin))).slice(0, 5);
  $('#app').innerHTML = `<main class="auth-layout"><section class="auth-story"><a class="auth-brand" href="#login"><img src="/assets/logo.png" alt="Genius Kids"><span>LAB<span class="branddot">•</span></span></a><div><p class="eyebrow">RASA INGIN TAHU DIMULAI DI SINI</p><h1>Ide kecil.<br>Penemuan <em>besar.</em></h1><p>Temani si kecil bertanya, mencoba, dan menemukan dunia sains yang seru.</p><img class="auth-illustration" src="/assets/workshop.webp" alt="Anak bereksperimen dengan kertas"><div class="auth-facts"><span>250 misi sains</span><span>25 dunia eksplorasi</span></div></div><small>Genius Kids Lab · Belajar dengan mencoba</small></section><section class="auth-form-area"><div class="auth-card"><p class="eyebrow">AKUN ORANG TUA</p><h2>Selamat datang</h2><p class="muted">Masukkan nama dan email Anda untuk mulai atau melanjutkan penemuan bersama si kecil.</p>${known.length ? `<div class="known-accounts"><p class="field-label">Lanjutkan sebagai</p>${known.map(([email, info]) => `<button type="button" class="profile-chip" data-email="${esc(email)}"><span class="avatar">${esc(String(info.name || email).slice(0, 1).toUpperCase())}</span><span>${esc(info.name || email)}<small class="user-email">${esc(email)}</small></span></button>`).join('')}</div>` : ''}<form id="auth-form"><label>Nama orang tua<input name="name" type="text" autocomplete="name" maxlength="80" placeholder="Nama Anda (opsional)"></label><label>Alamat email<input name="email" type="email" autocomplete="email" required maxlength="254" placeholder="nama@email.com"></label><p data-message class="form-message error" role="alert"></p><button type="submit" class="button big">Masuk ke lab <span aria-hidden="true">→</span></button></form><p class="auth-note">Email hanya dipakai sebagai identitas untuk memisahkan data tiap keluarga. Tidak ada password dan tidak ada data yang dikirim ke server: profil anak, progres, jurnal, dan foto tersimpan di browser perangkat ini. Gunakan ekspor di Area orang tua untuk memindahkan data ke perangkat lain.</p></div></section></main>`;
  const form = $('#auth-form');
  document.querySelectorAll('[data-email]').forEach(button => {
    button.onclick = () => { try { signIn('', button.dataset.email); enterLab(); } catch (error) { message(form, error.message); } };
  });
  form.onsubmit = event => {
    event.preventDefault();
    const name = form.elements.name.value.trim();
    const email = form.elements.email.value.trim().toLowerCase();
    if (!EMAIL.test(email) || email.length > 254) { message(form, 'Masukkan alamat email yang valid.'); return; }
    try { signIn(name, email); enterLab(); } catch (error) { message(form, error.message); }
  };
}
function enterLab() { location.replace('/#home'); location.reload(); }

export function accountPanel() {
  return `<section class="panel account-panel"><div><p class="eyebrow">AKUN ORANG TUA</p><h2>${esc(user.name)}</h2><p>${esc(user.email)} · data tersimpan di perangkat ini</p></div><div class="form-actions"><button id="logout" class="button secondary">Keluar / ganti akun</button></div></section>`;
}
export function bindLogout(notify, beforeLogout = async () => true) {
  if (!$('#logout')) return;
  $('#logout').onclick = async () => {
    const button = $('#logout'); button.disabled = true;
    try {
      if (!await beforeLogout()) { button.disabled = false; return; }
      localStorage.removeItem(SESSION_KEY);
      location.replace('/#login'); location.reload();
    } catch (error) { notify(error.message); button.disabled = false; }
  };
}
