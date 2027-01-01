// GoPause 맥용 창. 화면과 재생은 윈도우용과 같은 web-source.html, 곡 폴더는 같은 Go 서버를 쓴다.
const { app, BrowserWindow, Menu, dialog, ipcMain, nativeTheme, session, systemPreferences } = require('electron');
const { spawn } = require('node:child_process');
const http = require('node:http');
const path = require('node:path');

const HOST = '127.0.0.1', PORT = 47831, HOME = `http://${HOST}:${PORT}/`;
const MAC = process.platform === 'darwin';
let win = null, server = null, quitting = false, asking = false, ko = true;
const L = (k, e) => (ko ? k : e);

if (!app.requestSingleInstanceLock()) app.quit();
app.on('second-instance', () => { if (win) { if (win.isMinimized()) win.restore(); win.show(); win.focus(); } });

/* ---------- 곡 폴더 서버 ---------- */
function startServer() {
  const bin = app.isPackaged ? path.join(process.resourcesPath, 'bin', 'gopause-server') : process.env.GOPAUSE_SERVER;
  const p = spawn(bin, [], { stdio: ['pipe', 'ignore', 'pipe'], env: { ...process.env, GOPAUSE_LANG: ko ? 'ko' : 'en' } });
  p.stderr.on('data', () => {});
  p.stdin.on('error', () => {});
  p.on('error', () => { if (server === p) server = null; });
  p.on('exit', () => { if (server === p) { server = null; if (!quitting && win) startServer.t = setTimeout(startServer, 500); } }); // 도중에 끝나면 다시 켠다
  server = p;
}
function ping() {
  return new Promise((ok) => {
    const q = http.get(HOME + 'api/lib/info', { timeout: 1000 }, (r) => {
      let b = ''; r.on('data', (d) => { b += d; }); r.on('end', () => { try { ok(!!JSON.parse(b).dir); } catch { ok(false); } });
    });
    q.on('error', () => ok(false)); q.on('timeout', () => { q.destroy(); ok(false); });
  });
}
async function waitServer() {
  for (let i = 0; i < 100; i++) {
    if (!server) startServer(); // 바로 앞에 끈 앱이 자리를 비우는 중이면 다시 시도한다
    if (await ping()) return true;
    await new Promise((r) => setTimeout(r, i < 20 ? 50 : 150));
  }
  return false;
}

/* ---------- 모양: 제목줄은 늘 어둡게, 편집 화면은 맥 설정대로 ---------- */
const sysTheme = () => (MAC && systemPreferences.getUserDefault('AppleInterfaceStyle', 'string') === 'Dark' ? 'dark' : 'light');
ipcMain.on('theme', (e) => { e.returnValue = sysTheme(); });

/* ---------- 메뉴: 새로 고침, 인쇄, 찾기, 개발자 도구처럼 공연을 끊을 수 있는 것은 넣지 않는다 ---------- */
function buildMenu() {
  Menu.setApplicationMenu(Menu.buildFromTemplate([
    { label: 'GoPause', submenu: [
      { role: 'about', label: L('GoPause에 관하여', 'About GoPause') }, { type: 'separator' },
      { role: 'hide', label: L('GoPause 가리기', 'Hide GoPause') }, { role: 'hideOthers', label: L('기타 가리기', 'Hide Others') }, { role: 'unhide', label: L('모두 보기', 'Show All') }, { type: 'separator' },
      { role: 'quit', label: L('GoPause 종료', 'Quit GoPause') }] },
    { label: L('편집', 'Edit'), submenu: [
      { role: 'undo', label: L('실행 취소', 'Undo') }, { role: 'redo', label: L('실행 복귀', 'Redo') }, { type: 'separator' },
      { role: 'cut', label: L('오려두기', 'Cut') }, { role: 'copy', label: L('복사하기', 'Copy') }, { role: 'paste', label: L('붙여넣기', 'Paste') }, { role: 'selectAll', label: L('전체 선택', 'Select All') }] },
    { label: L('윈도우', 'Window'), submenu: [
      { role: 'minimize', label: L('최소화', 'Minimize') }, { role: 'zoom', label: L('확대/축소', 'Zoom') }, { label: L('전체 화면', 'Full Screen'), accelerator: 'Control+Command+F', click: () => { if (win) win.setFullScreen(!win.isFullScreen()); } }] },
  ]));
}

/* ---------- 재생 중에 실수로 닫는 것 막기 ---------- */
async function askQuit() {
  if (asking) return;
  asking = true;
  let playing = 0;
  try {
    playing = await Promise.race([
      win.webContents.executeJavaScript("document.querySelectorAll('#active .run').length"),
      new Promise((r) => setTimeout(() => r(0), 1500))]);
  } catch { /* 화면이 답하지 않으면 그냥 닫는다 */ }
  if (playing) {
    const { response } = await dialog.showMessageBox(win, {
      type: 'warning', buttons: [L('계속 재생', 'Keep playing'), L('종료', 'Quit')], defaultId: 0, cancelId: 0,
      message: L('재생 중인 큐가 있습니다.', 'Cues are still playing.'),
      detail: L('지금 종료하면 소리가 바로 멈춥니다.', 'If you quit now, the sound stops immediately.') });
    if (response !== 1) { asking = false; return; }
  }
  asking = false; quitting = true; app.quit();
}

function createWindow() {
  win = new BrowserWindow({
    title: `GoPause ${app.getVersion()}`, width: 1280, height: 800, minWidth: 900, minHeight: 560, center: true, show: false, backgroundColor: '#15181b',
    webPreferences: { preload: path.join(__dirname, 'preload.js'), contextIsolation: true, sandbox: true, nodeIntegration: false,
      autoplayPolicy: 'no-user-gesture-required', backgroundThrottling: false, spellcheck: false, devTools: !app.isPackaged },
  });
  win.on('page-title-updated', (e) => e.preventDefault());
  win.once('ready-to-show', () => win.show());
  win.on('close', (e) => { if (!quitting) { e.preventDefault(); askQuit(); } });
  if (MAC) win.on('minimize', () => app.hide()); // 창을 접은 채 맨 앞 앱으로 남으면 보낸 키가 사라지므로 앞자리를 내준다
  win.on('closed', () => { win = null; });
  const wc = win.webContents;
  wc.setWindowOpenHandler(() => ({ action: 'deny' }));
  wc.on('will-navigate', (e, url) => { if (!url.startsWith(HOME)) e.preventDefault(); });
  wc.on('render-process-gone', () => { if (!quitting && win) win.reload(); });
  win.loadURL(HOME);
}

app.on('before-quit', (e) => { if (!quitting && win) { e.preventDefault(); askQuit(); } });
app.on('will-quit', () => { quitting = true; clearTimeout(startServer.t); if (server) server.kill(); });
// 믹서 앱처럼 다른 프로그램이 앞으로 불러 키를 보낼 때, 접혀 있던 창도 펴서 바로 받는다
const front = () => { if (!win) return; if (win.isMinimized()) win.restore(); if (!win.isVisible()) win.show(); win.focus(); win.webContents.focus(); };
if (MAC) { app.on('did-become-active', front); app.on('activate', front); }
app.on('window-all-closed', () => app.quit());

app.whenReady().then(async () => {
  ko = /^ko/i.test((MAC ? app.getPreferredSystemLanguages()[0] : app.getLocale()) || '');
  if (MAC) {
    systemPreferences.setUserDefault('NSAppSleepDisabled', 'boolean', true); // 다른 창에 가려도 타이머가 늦어지지 않게
    systemPreferences.subscribeNotification('AppleInterfaceThemeChangedNotification', () => setTimeout(() => { if (win) win.webContents.send('theme', sysTheme()); }, 200));
  }
  nativeTheme.themeSource = 'dark';
  app.setAboutPanelOptions({ applicationName: 'GoPause', applicationVersion: app.getVersion(), version: '', copyright: '© 2026 issuuta · MIT License', credits: 'github.com/issuuta/gopause' });
  buildMenu();
  // 출력 장치 이름은 보여 준다. 마이크(소리만)는 화면이 트리거를 들으려고 요청할 때만 허용하고, 그때 맥이 한 번 더 묻는다.
  const own = (u) => typeof u === 'string' && u.startsWith(`http://${HOST}:${PORT}`);
  session.defaultSession.setPermissionCheckHandler((_wc, perm, origin) => own(origin) && ['media', 'speaker-selection', 'screen-wake-lock'].includes(perm));
  session.defaultSession.setPermissionRequestHandler((_wc, perm, cb, d) => cb(['speaker-selection', 'screen-wake-lock'].includes(perm) || (perm === 'media' && own(d.requestingUrl) && (d.mediaTypes || []).every((t) => t === 'audio') && (d.mediaTypes || []).length > 0)));
  if (!(await waitServer())) {
    dialog.showErrorBox('GoPause', L('곡 폴더를 다루는 기능을 켜지 못했습니다. 다른 프로그램이 같은 자리(47831)를 쓰고 있을 수 있습니다. 맥을 다시 시작한 뒤 열어 주세요.', 'GoPause could not start its library service. Another program may be using port 47831. Restart your Mac and try again.'));
    quitting = true; app.quit(); return;
  }
  createWindow();
});
