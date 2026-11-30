# Sunday World

[![make.fun · news-image-20261129](https://make.fun/badge/news-image-20261129.svg)](https://make.fun/bounty/news-image-20261129)

An English-language news graphic for Sunday, 29 November 2026 UTC. Spain's snap election leads with a dot for each of the 350 seats in Congress. The front page also covers Ukraine's ceasefire position, OPEC+ production policy, China's response to Taiwan's local elections, the Karachi rescue operation, and the Qatar Grand Prix.

## Run it

```sh
MAKEFUN_OUTPUT_DIR=out python3 main.py
```

With Python 3.13, the Make.fun runner can invoke `python3 main.py` from the project root. The program writes `/output/entry.png` by default. It uses the Python standard library and the included artwork. It has no network dependency.

## Artwork and reporting

- [Full-size graphic](entry.png)
- [Sources and date checks](SOURCES.md)
- [Editable graphic renderer](design/render.py)

The artwork renderer uses Pillow 13.0.0 and the Noto Serif Display Bold, Open Sans Regular and Bold, and DejaVu Sans Mono Bold fonts at the paths in `design/render.py`. Run `python3 design/render.py` to regenerate the image in an environment with those fonts. The contest entry point uses the included PNG directly.

The code and original graphic are licensed under [MIT](LICENSE).
