"""Builds 3d/library.json: name, equipment kind and body region for each TalktoFit clip.
Run from the repo root after updating 3d/: python3 tools/library3d.py"""
import json, struct, re
cat = json.load(open('3d/catalog.json'))
REGION = {'Quads':'Legs','Glutes':'Legs','Hamstrings':'Legs','Calves':'Legs','Adductors':'Legs','Abductors':'Legs','Hip Flexors':'Legs','Tibialis':'Legs',
  'Chest':'Chest','Lats':'Back','Upper Back':'Back','Traps':'Back','Lower Back':'Back','Front Delts':'Shoulders','Side Delts':'Shoulders','Rear Delts':'Shoulders',
  'Biceps':'Arms','Triceps':'Arms','Forearms':'Arms','Core':'Core','Obliques':'Core','Neck':'Other'}
CARDIO = r'(^|-)(run|running|cycling|swim|rowing|treadmill|elliptical|stair-climber|arc-trainer|assault-bike|ski-erg|versaclimber|hiking|steady-state-ride|steady-state-rowing-machine|jump-rope|shadow-boxing|battle-ropes|sled-pull|sled-push-pull|trail-run|tempo-run|long-run|incline-treadmill-walk|indoor-cycling-spin-bike)(-|$)'
MOBILITY = r'(stretch|mobilization|-test$|range-of-motion|thoracic-rotation|open-book|circles|shoulder-rolls|pelvic-tilt|cat-camel|leg-swings|pass-throughs|dislocates|chin-tuck|flexion-hold|pilates|frog-rock|hip-flexor-rock|foam-roller|worlds-greatest|90-90|internal-rotation-endurance)'
def hdr(p):
    b = open(p, 'rb').read(); off = struct.unpack('<I', b[4:8])[0]; return json.loads(b[8:off].decode().strip())
FIX = {'meadows-row':'Barbell','chest-supported-t-bar-row':'Barbell','wrist-roller':'Other weights','plate-front-raise':'Other weights',
  'wall-ball':'Other weights','medicine-ball-throw':'Other weights','weighted-pull-ups':'Other weights','weighted-parallel-bar-straight-leg-raise':'Other weights',
  'pallof-press':'Cables','hill-climb-repeats':'Cardio','lunge-sprint':'Cardio'}
def kind(c, h):
    i = c['id']; prop = h.get('prop') or ''
    if i in FIX: return FIX[i]
    pieces = [p[0] for p in h.get('pieces', [])]
    if re.search(CARDIO, i): return 'Cardio'
    if re.search(MOBILITY, i): return 'Mobility'
    if 'suspension' in i: return 'Suspension'
    if re.search(r'(^|-)(band|banded)(-|$)', i): return 'Bands'
    if re.search(r'belt-squat|hack-squat', i): return 'Machines'
    if any('smith' in p for p in pieces) or any(p.startswith('gym-') and not re.match(r'gym-(bench|ab-bench|olympic|military-bench|cable-column|preacher-curl-bench)', p) for p in pieces) or 'machine' in i or 'lever' in i or 'hammer-strength' in i: return 'Machines'
    if 'kettlebell' in prop or 'kettlebell' in i: return 'Kettlebell'
    if 'dumbbell' in prop: return 'Dumbbells'
    if prop in ('bar', 'bar-heavy', 'bar-light', 'bar-empty', 'ez', 'trapbar', 'cambered') or 'landmine' in i: return 'Barbell'
    if any(p.startswith('gym-cable-column') for p in pieces): return 'Cables'
    if 'dumbbell' in i: return 'Dumbbells'
    if 'barbell' in i: return 'Barbell'
    if re.search(r'belt-squat|hack-squat', i): return 'Machines'
    if prop: return 'Other weights'
    return 'Bodyweight'
out = []
for c in cat:
    h = hdr(f"3d/clips/{c['id']}-male.bin")
    out.append({'id': c['id'], 'name': c['name'], 'kind': kind(c, h),
                'region': REGION.get((c.get('muscles') or [{}])[0].get('name'), 'Other'),
                'muscles': [m['name'] for m in c.get('muscles', [])]})
json.dump(out, open('3d/library.json', 'w'), separators=(',', ':'))
import collections
print(len(out), collections.Counter(x['kind'] for x in out), collections.Counter(x['region'] for x in out))
