"""Create light WebP copies of the saved YouTube thumbnails for cards (needs Pillow).

Long videos: 640x360. Shorts: the centre 9:16 strip at 405x720.
small.json records the source hash, so replaced artwork is regenerated and the
site falls back to the full JPEG whenever a light copy is missing or outdated."""
import hashlib, json, pathlib
from PIL import Image

root = pathlib.Path(__file__).resolve().parents[1]
source = root / 'dist/assets/thumbnails'
target = source / 'small'
target.mkdir(exist_ok=True)
index = target / 'small.json'
known = json.loads(index.read_text()) if index.exists() else {}
videos = json.loads((root / 'data/publication.json').read_text(encoding='utf8'))['videos']
result = {}
for video in sorted(videos, key=lambda v: v['id']):
    original = source / (video['id'] + '.jpg')
    if not original.exists():
        continue
    short = video['format'] == 'short'
    digest = hashlib.sha256(original.read_bytes()).hexdigest() + ('-short' if short else '')
    small = target / (video['id'] + '.webp')
    if known.get(video['id'], {}).get('source') == digest and small.exists():
        result[video['id']] = known[video['id']]
        continue
    image = Image.open(original).convert('RGB')
    if short:
        width = round(image.height * 9 / 16)
        left = (image.width - width) // 2
        image = image.crop((left, 0, left + width, image.height))
        image.thumbnail((405, 720), Image.Resampling.LANCZOS)
    else:
        image.thumbnail((640, 640), Image.Resampling.LANCZOS)
    image.save(small, 'WEBP', quality=76, method=6)
    result[video['id']] = {'source': digest, 'width': image.width, 'height': image.height}
index.write_text(json.dumps(result, indent=1, sort_keys=True) + '\n')
print(f'{len(result)} light thumbnails ready')
