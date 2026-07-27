import { createClient } from 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm';
import { SUPABASE_URL, SUPABASE_ANON_KEY, isSupabaseConfigured } from './supabase-config.js';

const authGate = document.querySelector('#authGate');
const appShell = document.querySelector('#appShell');
const authForm = document.querySelector('#authForm');
const authMessage = document.querySelector('#authMessage');
const backendNotice = document.querySelector('#backendNotice');
const previewButton = document.querySelector('#previewButton');
const accountEmail = document.querySelector('#accountEmail');
const accountAvatar = document.querySelector('#accountAvatar');
const syncStatus = document.querySelector('#syncStatus');

let supabase = null;

function getAuthRedirectUrl() {
  const redirectUrl = new URL('./', window.location.href);
  redirectUrl.search = '';
  redirectUrl.hash = '';
  return redirectUrl.href;
}

function getAuthCallbackMessage() {
  const params = new URLSearchParams(window.location.hash.slice(1));
  if (params.get('error_code') === 'otp_expired') {
    return '验证链接已过期。请重新输入邮箱和密码，再点击“创建账户”获取新邮件。';
  }
  return params.get('error_description')?.replaceAll('+', ' ') || '';
}

const authCallbackMessage = getAuthCallbackMessage();

function showApp(user = null, preview = false) {
  authGate.classList.add('hidden');
  appShell.classList.remove('hidden');
  const email = user?.email || '预览模式';
  accountEmail.textContent = email;
  accountAvatar.textContent = email.slice(0, 1).toUpperCase();
  syncStatus.textContent = preview ? '未连接后端' : '已连接个人空间';
  document.querySelector('#signOutButton').classList.toggle('hidden', preview);
  window.PapertrailContext = preview ? null : { supabase, user };
  if (!preview) window.PapertrailApp?.loadUserWorkspace(supabase, user.id);
}

function showAuth(message = '') {
  window.PapertrailContext = null;
  authGate.classList.remove('hidden');
  appShell.classList.add('hidden');
  authMessage.textContent = message;
}

function setBusy(busy) {
  document.querySelector('#signInButton').disabled = busy;
  document.querySelector('#signUpButton').disabled = busy;
  document.querySelector('#resendVerificationButton').disabled = busy;
}

async function signIn(event) {
  event.preventDefault();
  setBusy(true);
  authMessage.textContent = '正在登录…';
  const email = document.querySelector('#authEmail').value.trim();
  const password = document.querySelector('#authPassword').value;
  const { error } = await supabase.auth.signInWithPassword({ email, password });
  authMessage.textContent = error ? error.message : '';
  setBusy(false);
}

async function signUp() {
  setBusy(true);
  authMessage.textContent = '正在创建账户…';
  const email = document.querySelector('#authEmail').value.trim();
  const password = document.querySelector('#authPassword').value;
  if (!email || password.length < 8) {
    authMessage.textContent = '请输入有效邮箱和至少 8 位密码。';
    setBusy(false);
    return;
  }
  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: { emailRedirectTo: getAuthRedirectUrl() }
  });
  authMessage.textContent = error ? error.message : data.session ? '' : '验证邮件已发送，请完成验证后登录。';
  setBusy(false);
}

async function resendVerification() {
  const email = document.querySelector('#authEmail').value.trim();
  if (!email) {
    authMessage.textContent = '请先输入注册邮箱。';
    return;
  }
  setBusy(true);
  authMessage.textContent = '正在重新发送验证邮件…';
  const { error } = await supabase.auth.resend({
    type: 'signup',
    email,
    options: { emailRedirectTo: getAuthRedirectUrl() }
  });
  authMessage.textContent = error
    ? `发送失败：${error.message}`
    : '新的验证邮件已发送，请检查收件箱和垃圾邮件。';
  setBusy(false);
}

if (!isSupabaseConfigured()) {
  backendNotice.textContent = '账户后端尚未配置。部署前需要连接 Supabase 项目。';
  backendNotice.classList.remove('hidden');
  previewButton.classList.remove('hidden');
  authForm.classList.add('disabled-form');
  authForm.querySelectorAll('input, button').forEach(element => { element.disabled = true; });
  previewButton.addEventListener('click', () => showApp(null, true));
} else {
  supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
    auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true }
  });
  authForm.addEventListener('submit', signIn);
  document.querySelector('#signUpButton').addEventListener('click', signUp);
  document.querySelector('#resendVerificationButton').addEventListener('click', resendVerification);
  document.querySelector('#signOutButton').addEventListener('click', async () => {
    await supabase.auth.signOut();
  });
  supabase.auth.onAuthStateChange((_event, session) => {
    if (session?.user) showApp(session.user);
    else showAuth(authCallbackMessage);
  });
  const { data } = await supabase.auth.getSession();
  if (data.session?.user) showApp(data.session.user);
  else {
    if (authCallbackMessage) showAuth(authCallbackMessage);
  }
}
