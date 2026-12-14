# Reservljud för Beacon Beat 1.0 (BESLUT.md 2026-12-14): musik och effekter som vår lokala AI redan gjort till andra
# 8bitcat-spel, så att spelet kan skickas in medan de egna sjömansvisorna väntar i grafikkortets kö (gpu:30).
# Spelets egna ljud (ai-ljud/bb_kedja.sh + bb_valj.py) skriver över de här filerna och släpps som självuppdatering.
#
#   D:/GamesProjects/ai-ljud/venv-ace/Scripts/python.exe tools/reservljud.py
#   → audio/music/<id>.m4a, audio/sfx/<namn>.m4a, data/kartor/<id>.json (beatkartor via ai-ljud/bb_beat.py)
import os, shutil, subprocess, sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
G = r'D:\GamesProjects'
AI = os.path.join(G, 'ai-ljud')
FFMPEG = shutil.which('ffmpeg') or (r'C:\Users\palss\AppData\Local\Microsoft\WinGet\Packages\Gyan.FFmpeg_Microsoft'
                                    r'.Winget.Source_8wekyb3d8bbwe\ffmpeg-9.0.1-full_build\bin\ffmpeg.exe')

# låt-id → (källa i ai-ljud, promptens bpm). Lätt → svårt inom varje ö, som i js/data.js.
MUSIK = {
    's1_lugna':   ('ut-sea/musik/meny_1.wav', 92),
    's1_sill':    ('ut-sea/musik/dag_1.wav', 108),
    's1_nordan':  ('ut-st/musik/dag_1.wav', 112),
    's1_vals':    ('ut-cafe/musik/dag_1.wav', 104),
    's2_dimljus': ('ut-dg/musik/sommar_1.wav', 110),
    's2_mistlur': ('ut-burger/musik/dag_1.wav', 120),
    's2_kompass': ('ut-eab/musik/game_1.wav', 124),
    's2_lotsen':  ('ut-cst/musik/e80_meny_1.wav', 132),
    's3_blixt':   ('ut-cst/musik/e90_meny_1.wav', 118),
    's3_svarta':  ('ut-musik/jarnhanden.wav', 95),
    's3_ogat':    ('ut-cst/musik/e00_butik_1.wav', 92),
    's3_klippan': ('ut-musik/varldsherravaldet.wav', 110),
    's3_aska':    ('ut-santa/musik/race_1.wav', 150),
    's3_gryning': ('ut-musik/uppgangen.wav', 90),
    # 1.1 Valfjärden
    's4_valsang':   ('ut-dg/musik/grotta_1.wav', 88),
    's4_norrsken':  ('ut-cst/musik/e10_meny_1.wav', 96),
    's4_isflak':    ('ut-pizza/musik/dag_2.wav', 112),
    's4_djupet':    ('ut-musik/kronan.wav', 105),
    's4_fjordkung': ('ut-musik/marschen.wav', 100),
}
# --bara s4_valsang,s4_isflak … gör bara de låtarna (inga effekter, ingen menymusik). Kartorna s2_dimljus och s2_lotsen
# är halverade för hand (BESLUT.md), så kör inte hela skriptet igen utan att halvera dem på nytt.
BARA = sys.argv[sys.argv.index('--bara') + 1].split(',') if '--bara' in sys.argv else None
MENY = 'ut-sea/musik/meny_2_slinga.wav'

SFX = {
    'klick': 'quillmoor-cases/klick', 'oppna': 'quillmoor-cases/oppna', 'stang': 'quillmoor-cases/stang',
    'fel': 'quillmoor-cases/fel', 'miss': 'quillmoor-cases/miss', 'mistlur': 'quillmoor-cases/dimtuta',
    'kop': 'quillmoor-cases/kop', 'gava': 'quillmoor-cases/gava', 'streak': 'quillmoor-cases/streak',
    'amb_hav': 'quillmoor-cases/amb_hamn', 'amb_storm': 'santa-surfer/wind',
    'slag1': 'kilnhollow-pottery/klink', 'slag2': 'mobilfabriken/pip', 'slag3': 'mobilfabriken/prick',
    'perfekt': 'kilnhollow-pottery/perfekt', 'skepp_raddat': 'santa-surfer/chime',
    'aska': 'kurvkungen/boom', 'skepp_kras': 'kurvkungen/crash',
    'stjarna': 'greenhouse-grid-logic/stjarna', 'vinst': 'mobilfabriken/fanfar', 'forlust': 'greenhouse-grid-logic/lost',
    'ny_o': 'mobilfabriken/jubel', 'bygga': 'toy-tycoon/bygg', 'last': 'pizzeria/kartong', 'kista': 'eldvakt/chest',
}


def ff(args):
    r = subprocess.run([FFMPEG, '-y', '-hide_banner', '-loglevel', 'error'] + args, capture_output=True, text=True)
    if r.returncode: sys.exit(f'ffmpeg: {r.stderr[-400:]}')


def langd(fil):
    r = subprocess.run([FFMPEG, '-hide_banner', '-i', fil], capture_output=True, text=True)
    for rad in r.stderr.splitlines():
        if 'Duration:' in rad:
            h, m, s = rad.split('Duration:')[1].split(',')[0].strip().split(':')
            return int(h) * 3600 + int(m) * 60 + float(s)
    return 0


def koda_musik(src, dst, slinga=False):
    d = langd(src)
    af = 'loudnorm=I=-15:TP=-1.5:LRA=11'
    if not slinga and d > 6: af += f',afade=t=in:d=0.05,afade=t=out:st={d - 2.5:.2f}:d=2.5'
    ff(['-i', src, '-af', af, '-ar', '44100', '-ac', '2', '-c:a', 'aac', '-b:a', '112k', '-movflags', '+faststart', dst])


mus = os.path.join(ROOT, 'audio', 'music'); sfx = os.path.join(ROOT, 'audio', 'sfx')
os.makedirs(mus, exist_ok=True); os.makedirs(sfx, exist_ok=True)

for namn, kalla in ({} if BARA else SFX).items():
    spel, fil = kalla.split('/')
    shutil.copyfile(os.path.join(G, spel, 'audio', 'sfx', fil + '.m4a'), os.path.join(sfx, namn + '.m4a'))
print(f'✓ {len(SFX)} effekter')

if not BARA: koda_musik(os.path.join(AI, MENY), os.path.join(mus, 'meny.m4a'), slinga=True)
for lid, (kalla, bpm) in MUSIK.items():
    if BARA and lid not in BARA: continue
    dst = os.path.join(mus, lid + '.m4a')
    koda_musik(os.path.join(AI, kalla), dst)
    r = subprocess.run([os.path.join(AI, 'venv-ace', 'Scripts', 'python.exe'), os.path.join(AI, 'bb_beat.py'), dst, lid,
                        '--meter', '4', '--bpm', str(bpm), '--ut', os.path.join(ROOT, 'data', 'kartor')],
                       capture_output=True, text=True, encoding='utf-8', errors='replace')
    print((r.stdout.strip().splitlines() or ['?'])[-1] if r.returncode == 0 else f'✗ {lid}: {r.stderr[-300:]}', flush=True)
print('✓ musik och beatkartor klara')
