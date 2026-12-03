"""Front-end structure checks (stdlib only, no browser, no node): python3 -I -m unittest discover -s tests

The page's modules (web/js) have no test of their own: these checks catch, before the page is opened, what a
refactor breaks — an import of a file or a name that does not exist — and hold the structure where it is now:
the late-bound names of js/hub.js and the imports from the tool's modules into the game's can only go down.
When one goes down, lower its baseline here (the test says to): that locks the gain in.
"""

from __future__ import annotations

import re
import unittest
from collections import Counter
from pathlib import Path

JS = Path(__file__).resolve().parent.parent / "web" / "js"

# the ratchet: today's numbers, lowered as the dependencies are turned around (web/js/README.md)
HUB_NAMES_BASELINE = 348    # distinct names read or written through hub
HUB_REFS_BASELINE = 984     # hub.<name> occurrences in the code
TOOL_TO_GAME_BASELINE = 91   # imports from the tool's folders into the game's
CTX_BASELINE = 279            # direct ctx.<…> calls in items/ and svg/ (art should draw through px/text/ART, not the raw canvas)

TOOL = ("core", "agents", "apps", "ui")
GAME = ("sims", "social", "world", "items", "rooms", "games", "activities", "incidents", "happenings")
# modules any other may import, however early it loads: they import nothing of the scene, the game or the agents
LEAVES = {"core/html.js": set(), "gfx/debug.js": set(), "gfx/atlas.js": {"vendor/pixi.min.js", "gfx/debug.js"}, "gfx/raster.js": set(), "gfx/trace.js": set(), "gfx/depth.js": {"gfx/debug.js"}, "ui/prefs.js": {"save/flag.js", "save/slot.js"}, "world/catalog.js": {"save/slot.js"},
          "ui/feedback.js": {"hub.js", "save/flag.js", "save/slot.js", "core/html.js"}}

IMPORT_RE = re.compile(r'^import\s+(?:(\{[^}]*\})|\*\s+as\s+\w+|\w+)?\s*(?:from\s+)?"([^"]+)";', re.M)
REEXPORT_RE = re.compile(r'^export\s+(\{[^}]*\}|\*)\s+from\s+"([^"]+)";', re.M)
DECL_RE = re.compile(r"^export\s+(?:default\s+)?(?:async\s+)?(?:function\*?|class)\s+([\w$]+)", re.M)
VARS_RE = re.compile(r"^export\s+(?:const|let|var)\s+", re.M)
LIST_RE = re.compile(r"^export\s+(\{[^}]*\})\s*;", re.M)
REGEX_BEFORE = set("(,=:[!&|?{};+-*%<>~^") | {""}


def modules() -> dict[str, str]:
    return {p.relative_to(JS).as_posix(): p.read_text(encoding="utf-8") for p in sorted(JS.rglob("*.js")) if "vendor" not in p.parts}


def strip_comments(src: str) -> str:
    """The source with its comments blanked (strings, templates and regex literals kept), lines unchanged."""
    out, i, n, prev = [], 0, len(src), ""
    while i < n:
        c = src[i]
        if src.startswith("//", i):
            j = src.find("\n", i)
            j = n if j < 0 else j
            out.append(" " * (j - i)); i = j; continue
        if src.startswith("/*", i):
            j = src.find("*/", i + 2)
            j = n if j < 0 else j + 2
            out.append(re.sub(r"[^\n]", " ", src[i:j])); i = j; continue
        if c in "'\"`" or (c == "/" and prev in REGEX_BEFORE):
            j = skip_literal(src, i)
            out.append(src[i:j]); prev = "x"; i = j; continue
        out.append(c)
        if not c.isspace():
            prev = c if not (c.isalnum() or c in "_$") else "x"
            if prev == "x" and re.match(r"(?<![\w$])(?:return|typeof|case|in|of)$", "".join(out[-8:])):
                prev = ""
        i += 1
    return "".join(out)


def skip_literal(src: str, i: int) -> int:
    """The index just after the string, template (with its ${…}) or regex literal starting at i."""
    q, j, n = src[i], i + 1, len(src)
    in_class = False
    while j < n:
        c = src[j]
        if c == "\\":
            j += 2; continue
        if q == "/":
            if c == "[": in_class = True
            elif c == "]": in_class = False
            elif c == "/" and not in_class:
                j += 1
                while j < n and (src[j].isalpha()): j += 1
                return j
            elif c == "\n": return j
        elif c == q:
            return j + 1
        elif q == "`" and src.startswith("${", j):
            depth, j = 1, j + 2
            while j < n and depth:
                if src[j] in "'\"`": j = skip_literal(src, j); continue
                depth += {"{": 1, "}": -1}.get(src[j], 0); j += 1
            continue
        elif q != "`" and c == "\n":
            return j
        j += 1
    return j


def declared_vars(src: str, start: int) -> list[str]:
    """The names of an `export const|let|var a = …, b = …;` statement starting at start (top-level commas only)."""
    names, i, n, depth = [], start, len(src), 0
    m = re.match(r"([\w$]+)", src[i:])
    if m: names.append(m.group(1))
    prev = ""
    while i < n:
        c = src[i]
        if c in "'\"`" or (c == "/" and prev in REGEX_BEFORE and not src.startswith("//", i)):
            i = skip_literal(src, i); prev = "x"; continue
        if c in "([{": depth += 1
        elif c in ")]}": depth -= 1
        elif depth == 0 and c == ";": break
        elif depth == 0 and c == "\n" and not re.match(r"\s*[,.?:+\-*/&|=]", src[i:]) and prev not in set(",=+-*/&|?:("):
            break
        elif depth == 0 and c == ",":
            m = re.match(r"\s*([\w$]+)\s*=", src[i + 1:])
            if m: names.append(m.group(1))
        if not c.isspace(): prev = c if not (c.isalnum() or c in "_$") else "x"
        i += 1
    return names


def names_of(braces: str) -> list[tuple[str, str]]:
    """{ a, b as c } → [(a, a), (b, c)]: (name in the source module, name here)."""
    out = []
    for part in braces.strip("{} \n").split(","):
        part = part.strip()
        if part:
            a, _, b = part.partition(" as ")
            out.append((a.strip(), (b or a).strip()))
    return out


def resolve(frm: str, spec: str) -> str:
    return (Path(frm).parent / spec).as_posix() if spec.startswith(".") else spec


def norm(path: str) -> str:
    parts: list[str] = []
    for p in path.split("/"):
        if p == "..": parts.pop()
        elif p not in (".", ""): parts.append(p)
    return "/".join(parts)


class Graph:
    def __init__(self) -> None:
        self.src = modules()
        self.code = {k: strip_comments(v) for k, v in self.src.items()}
        self._exports: dict[str, set[str]] = {}

    def imports(self, mod: str) -> list[tuple[str | None, str]]:
        return [(m.group(1), norm(resolve(mod, m.group(2)))) for m in IMPORT_RE.finditer(self.code[mod])]

    def exports(self, mod: str, seen: frozenset[str] = frozenset()) -> set[str]:
        if mod in self._exports: return self._exports[mod]
        code, out = self.code[mod], set()
        out.update(DECL_RE.findall(code))
        for m in VARS_RE.finditer(code): out.update(declared_vars(code, m.end()))
        for m in LIST_RE.finditer(code): out.update(b for _, b in names_of(m.group(1)))
        for m in REEXPORT_RE.finditer(code):
            target = norm(resolve(mod, m.group(2)))
            if m.group(1) == "*":
                if target in self.code and target not in seen: out |= self.exports(target, seen | {mod})
            else:
                out.update(b for _, b in names_of(m.group(1)))
        self._exports[mod] = out
        return out


class FrontEndStructureTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls) -> None:
        cls.g = Graph()

    def test_every_import_resolves(self) -> None:
        missing = []
        for mod in self.g.code:
            for braces, target in self.g.imports(mod):
                if target.startswith("vendor/"): continue
                if target not in self.g.code:
                    missing.append(f"{mod} → {target} (no such file)"); continue
                for name, _ in names_of(braces or ""):
                    if name not in self.g.exports(target):
                        missing.append(f"{mod} → {target}: {name} is not exported")
        self.assertEqual(missing, [], "\n".join(missing))

    def test_no_name_imported_twice(self) -> None:
        dup = []
        for mod in self.g.code:
            seen = Counter(local for braces, _ in self.g.imports(mod) for _, local in names_of(braces or ""))
            dup += [f"{mod}: {n}" for n, c in seen.items() if c > 1]
        self.assertEqual(dup, [], "\n".join(dup))

    def test_index_loads_every_module(self) -> None:
        loaded = {norm(resolve("index.js", m.group(2))) for m in IMPORT_RE.finditer(self.g.code["index.js"])}
        orphans = sorted(m for m in self.g.code if m not in loaded and m not in ("index.js", "hub.js")
                         and not any(m == t for o in self.g.code for _, t in self.g.imports(o)))
        self.assertEqual(orphans, [], f"never loaded: {orphans}")

    def test_leaves_stay_leaves(self) -> None:
        for leaf, allowed in LEAVES.items():
            got = {t for _, t in self.g.imports(leaf)}
            self.assertLessEqual(got, allowed, f"{leaf} must stay importable by any module: it imports {sorted(got - allowed)}")

    def ratchet(self, what: str, now: int, baseline: int, fix: str = "Import the name instead of going through hub (or move it to a module loaded earlier).") -> None:
        self.assertLessEqual(now, baseline, f"{what}: {now} > {baseline}. {fix}")
        self.assertEqual(now, baseline, f"{what} went down to {now}: lower its baseline in tests/test_frontend.py to lock the gain in.")

    def test_hub_ratchet(self) -> None:
        refs = Counter(n for mod, code in self.g.code.items() if mod != "hub.js"
                       for n in re.findall(r"(?<![\w$.])hub\.([\w$]+)", IMPORT_RE.sub("", code)))
        self.ratchet("names through hub", len(refs), HUB_NAMES_BASELINE)
        self.ratchet("hub references", sum(refs.values()), HUB_REFS_BASELINE)

    def test_ctx_ratchet(self) -> None:
        n = sum(len(re.findall(r"(?<![\w$.])ctx\.", code)) for mod, code in self.g.code.items() if mod.split("/")[0] in ("items", "svg"))
        self.ratchet("direct ctx. calls in items/ and svg/", n, CTX_BASELINE, "Draw with px()/text()/ART (gfx/ will take them over), not the raw canvas.")

    def test_tool_to_game_ratchet(self) -> None:
        n = sum(1 for mod in self.g.code if mod.split("/")[0] in TOOL
                for _, t in self.g.imports(mod) if t.split("/")[0] in GAME)
        self.ratchet("imports from the tool (core, agents, apps, ui) into the game", n, TOOL_TO_GAME_BASELINE)


class ParserTests(unittest.TestCase):
    """The small JS reading above, on the shapes the modules use."""

    def test_exports(self) -> None:
        g = Graph.__new__(Graph)
        g._exports = {}
        g.code = {"a.js": strip_comments('export const A = 1, B = { x: [1, 2] }, C = "a,b";\nexport let re = /[,;]/g, D = 2;\n'
                                         'export function f() {}\nexport async function g() {}\nexport class K {}\n'
                                         'const h = 1;\nexport { h, h as i };\nexport { j } from "./b.js";\nexport const t = `${1, 2}`, u = 3;\n'
                                         '// export const nope = 1;\nexport const multi = 1,\n  next = 2;\n')}
        self.assertEqual(g.exports("a.js"), {"A", "B", "C", "re", "D", "f", "g", "K", "h", "i", "j", "t", "u", "multi", "next"})

    def test_names_of(self) -> None:
        self.assertEqual(names_of("{ a, b as c,\n d }"), [("a", "a"), ("b", "c"), ("d", "d")])


if __name__ == "__main__":
    unittest.main()
