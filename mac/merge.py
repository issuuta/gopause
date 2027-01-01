"""애플 실리콘용과 인텔용 앱 묶음을 하나(유니버설)로 합치고, 쓰지 않는 언어와 설명 항목을 뺀다."""
import filecmp, os, pathlib, plistlib, shutil, subprocess, sys
A, X, OUT, LIPO = pathlib.Path(sys.argv[1]), pathlib.Path(sys.argv[2]), pathlib.Path(sys.argv[3]), sys.argv[4]
a, x = A / 'GoPause.app', X / 'GoPause.app'
MAGIC = (b'\xcf\xfa\xed\xfe', b'\xca\xfe\xba\xbe')
def files(r): return {str(p.relative_to(r)) for p in r.rglob('*') if p.is_file() and not p.is_symlink()}
fa, fx = files(a), files(x)
shutil.copytree(a, OUT, symlinks=True)
for f in sorted(fx - fa): (OUT / f).parent.mkdir(parents=True, exist_ok=True); shutil.copy2(x / f, OUT / f); print('인텔용 파일 더함', f)
print('애플 실리콘용에만 있는 파일', sorted(fa - fx))
for f in sorted(fa & fx):
    if filecmp.cmp(a / f, x / f, shallow=False): continue
    if open(a / f, 'rb').read(4) in MAGIC:
        subprocess.run([LIPO, '-create', a / f, x / f, '-output', OUT / f], check=True); os.chmod(OUT / f, 0o755)
    else: print('두 쪽이 다른 파일(애플 실리콘 쪽 사용)', f)
keep = {'ko.lproj', 'en.lproj'}
for d in list(OUT.rglob('*.lproj')):
    if d.name not in keep and d.is_dir() and not d.is_symlink(): shutil.rmtree(d)
info = OUT / 'Contents/Info.plist'; p = plistlib.load(open(info, 'rb'))
for k in ('NSCameraUsageDescription', 'NSBluetoothAlwaysUsageDescription', 'NSBluetoothPeripheralUsageDescription', 'NSAudioCaptureUsageDescription', 'ElectronTeamID'): p.pop(k, None)
assert p.get('NSMicrophoneUsageDescription')  # 오토큐와 트리거가 마이크를 쓰는 까닭(package.sh)
p['CFBundleLocalizations'] = ['ko', 'en']; p['CFBundleDevelopmentRegion'] = 'en'
p['NSHumanReadableCopyright'] = '© 2026 issuuta · MIT License'
p['NSAppTransportSecurity'] = {'NSAllowsLocalNetworking': True}
plistlib.dump(p, open(info, 'wb'))
print('필요한 macOS', p.get('LSMinimumSystemVersion'), {k: v for k, v in p.items() if 'Usage' in k or 'Version' in k})
R = OUT / 'Contents/Resources'
for n in ('LICENSE', 'LICENSES.chromium.html'):
    if (A / n).exists(): shutil.copy2(A / n, R / ('Electron-' + n if n == 'LICENSE' else n))
root = pathlib.Path(__file__).resolve().parent.parent
shutil.copy2(root / 'LICENSE', R / 'LICENSE.txt'); shutil.copy2(root / 'mac/THIRD-PARTY-NOTICES-MAC.txt', R / 'THIRD-PARTY-NOTICES.txt')
