"""Build the same illustrated walkthrough for the book and projected slides."""
from pathlib import Path
from html import escape
import json

base = Path(__file__).parent
SCENES = json.loads((base / 'scenes.json').read_text(encoding='utf-8-sig'))
assert [x['n'] for x in SCENES] == list(range(1,21))

def motion(n):
    item = SCENES[n - 1]
    rows = ''.join('<li><b>'+escape(key)+'</b><span>'+escape(sentence)+'</span></li>'
                   for key, sentence, _ in item['frames'])
    config = {k:v for k,v in item.items() if k not in ('title','frames')}
    config['steps'] = [v for _,_,v in item['frames']]
    data = escape(json.dumps(config, ensure_ascii=False, separators=(',', ':')))
    return f'''<figure class="motion" id="motion-{n}" data-scene="{data}" aria-label="{escape(item['title'])}">
<div class="stage3d" aria-hidden="true"><img alt="" loading="lazy" width="900" height="660" src="assets/steps/{n}.webp"><canvas width="900" height="660"></canvas></div>
<ol class="trace">{rows}</ol></figure>'''
