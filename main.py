"""Write the Sunday World news graphic for the Make.fun program runner."""

from os import environ
from pathlib import Path
from shutil import copyfile


def main() -> None:
    artwork = Path(__file__).resolve().with_name("entry.png")
    output_dir = Path(environ.get("MAKEFUN_OUTPUT_DIR", "/output"))
    output_dir.mkdir(parents=True, exist_ok=True)
    copyfile(artwork, output_dir / "entry.png")


if __name__ == "__main__":
    main()
