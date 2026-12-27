import os, unicodedata
app = defines['app']; readme = defines['readme']
format = 'ULMO'; filesystem = 'HFS+'; size = None
files = [app, readme]; symlinks = {'Applications': '/Applications'}
icon = 'mac/icon/gopause.icns'; background = 'mac/icon/dmg.png'
window_rect = ((200, 160), (660, 482)); default_view = 'icon-view'; show_icon_preview = False
icon_size = 96; text_size = 13
icon_locations = {os.path.basename(app): (180, 214), 'Applications': (480, 214), unicodedata.normalize('NFD', os.path.basename(readme)): (330, 336)}
