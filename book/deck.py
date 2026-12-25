"""Insert the book's walkthroughs between the 40 authored presentation slides."""
from pathlib import Path
import re
from html import escape

from figures import SCENES, motion


DECK = Path(__file__).resolve().parent.parent / 'docs' / 'present.html'
# Only numbered slides are editable source. Generated visual-N sections are
# dropped when rebuilding. The source sections never contain nested sections.
ORIGINAL = re.compile(
    r'<section [^>]*data-index="(\d+)"[^>]*>\s*'
    r'<header>(.*?)<em>[^<]*</em></header>\s*(.*?)\s*</section>',
    re.S,
)


def build():
    source = DECK.read_text(encoding='utf-8')
    start = source.index('>', source.index('<main ')) + 1
    end = source.index('</main>', start)
    body = source[start:end]
    slides = ORIGINAL.findall(body)
    if [int(number) for number, _, _ in slides] != list(range(1, 41)):
        raise ValueError('Expected 40 authored slides numbered 1 through 40')
    if body.count('<section ') != len(slides) + body.count('data-index="visual-'):
        raise ValueError('Unrecognized section in #stage')
    output = []
    total = len(slides) + len(SCENES)

    def append(identifier, period, header, content, style='screen'):
        order = len(output) + 1
        output.append(
            f'<section aria-label="수업 화면 {order}" class="{style}" '
            f'data-index="{identifier}" data-slide="{order}" data-period="{period}">\n'
            f'<header>{header}<em>{order:02d} / {total}</em></header>\n'
            f'{content}\n</section>'
        )

    for number, header, content in slides:
        period = (int(number) + 1) // 2
        append(number, period, header, content)
        if int(number) % 2:
            title = escape(SCENES[period - 1]['title'])
            walkthrough = f'<div class="content"><h1>{title}</h1>\n{motion(period)}\n</div>'
            append(f'visual-{period}', period, header, walkthrough, 'screen visual')

    result = source[:start] + '\n' + '\n'.join(output) + '\n' + source[end:]
    if result != source:
        DECK.write_text(result, encoding='utf-8')


if __name__ == '__main__':
    build()
