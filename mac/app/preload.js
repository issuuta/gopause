// 제목줄을 늘 어둡게 하려고 앱 전체를 어두운 모양으로 두되, 편집 화면은 맥 설정(라이트/다크)을 따르게 한다.
const { ipcRenderer } = require('electron');
let theme = ipcRenderer.sendSync('theme');
const apply = () => { const r = document.documentElement; if (r) r.dataset.theme = theme; return !!r; };
if (!apply()) { const o = new MutationObserver(() => { if (apply()) o.disconnect(); }); o.observe(document, { childList: true }); }
ipcRenderer.on('theme', (_e, t) => { theme = t; apply(); });
