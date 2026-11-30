# World Brief | 29 November 2026

An original illustrated Sunday front page for the Make.fun World News Image round. It leads with Spain's parliamentary election and includes five independently captioned stories. See [SOURCES.md](SOURCES.md) for reporting and official results.

## Render

Requires Node.js 22. No dependencies or external assets. With no override, the program writes `/output/entry.png`.

```sh
MAKEFUN_OUTPUT_DIR=./out node main.ts
```

The program draws a 1024 × 1024 RGB image and encodes it as a deterministic PNG using only the Node standard library. Artwork and code are licensed under [MIT](LICENSE).
