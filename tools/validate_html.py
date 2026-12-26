#!/usr/bin/env python3
"""
HTML Structure & Tag-Balance Validator for Fiqh Interactive Platform.
Prevents stray closing tags (e.g., from regex stripping) from breaking DOM hierarchy.
"""
from html.parser import HTMLParser
import pathlib
import sys
from bs4 import BeautifulSoup

VOID_TAGS = {
    "area", "base", "br", "col", "embed", "hr", "img",
    "input", "link", "meta", "param", "source", "track", "wbr"
}

class StrictTagChecker(HTMLParser):
    def __init__(self):
        super().__init__(convert_charrefs=False)
        self.stack = []
        self.errors = []
        self.in_raw = None

    def handle_starttag(self, tag, attrs):
        tag = tag.lower()
        if self.in_raw:
            return
        if tag in ("script", "style"):
            self.in_raw = tag
        if tag not in VOID_TAGS:
            self.stack.append((tag, self.getpos()[0]))

    def handle_startendtag(self, tag, attrs):
        # Self-closing SVG/HTML tags like <path .../> or <circle .../>
        pass

    def handle_endtag(self, tag):
        tag = tag.lower()
        if self.in_raw:
            if tag == self.in_raw:
                self.in_raw = None
                if self.stack and self.stack[-1][0] == tag:
                    self.stack.pop()
            return
        if tag in VOID_TAGS:
            return
        if not self.stack:
            self.errors.append(f"Line {self.getpos()[0]}: stray </{tag}> (empty stack)")
            return
        if self.stack[-1][0] == tag:
            self.stack.pop()
        else:
            names = [t for t, _ in self.stack]
            if tag in names:
                while self.stack and self.stack[-1][0] != tag:
                    unclosed, ln = self.stack.pop()
                    self.errors.append(
                        f"Line {self.getpos()[0]}: </{tag}> implicitly closed <{unclosed}> opened at line {ln}"
                    )
                if self.stack:
                    self.stack.pop()
            else:
                self.errors.append(
                    f"Line {self.getpos()[0]}: stray </{tag}> (top of stack is <{self.stack[-1][0]}> from line {self.stack[-1][1]})"
                )


def validate_file(path: pathlib.Path) -> list[str]:
    text = path.read_text(encoding="utf-8")
    checker = StrictTagChecker()
    checker.feed(text)
    issues = list(checker.errors)
    for unclosed, ln in checker.stack:
        issues.append(f"EOF: unclosed <{unclosed}> opened at line {ln}")

    if path.name == "presenter.html":
        soup = BeautifulSoup(text, "lxml")
        main = soup.find("main", id="main")
        if not main:
            issues.append("Missing <main id='main'> container in presenter.html")
        else:
            direct_secs = main.find_all("section", recursive=False)
            all_secs = soup.find_all("section")
            if len(direct_secs) != len(all_secs) or len(direct_secs) == 0:
                issues.append(
                    f"<main id='main'> has {len(direct_secs)} direct <section> children out of {len(all_secs)} total <section> elements"
                )
    return issues


def main():
    repo_root = pathlib.Path(__file__).resolve().parent.parent
    if len(sys.argv) > 1:
        targets = [pathlib.Path(a) for a in sys.argv[1:]]
    else:
        targets = (
            sorted(repo_root.glob("*.html"))
            + sorted(repo_root.glob("app/*.html"))
            + sorted(repo_root.glob("courses/**/styles/*/*.html"))
        )
    failed = False
    for path in targets:
        rel = path.resolve().relative_to(repo_root) if path.resolve().is_relative_to(repo_root) else path.name
        issues = validate_file(path)
        if issues:
            failed = True
            print(f"FAIL: {rel} ({len(issues)} issue(s))")
            for msg in issues:
                print(f"  - {msg}")
        else:
            extra = ""
            if path.name == "presenter.html":
                soup = BeautifulSoup(path.read_text(encoding="utf-8"), "lxml")
                cnt = len(soup.find("main", id="main").find_all("section", recursive=False))
                extra = f" — all {cnt} <section> direct children of <main id='main'>"
            print(f"PASS: {rel} (0 tag errors{extra})")
    sys.exit(1 if failed else 0)


if __name__ == "__main__":
    main()
