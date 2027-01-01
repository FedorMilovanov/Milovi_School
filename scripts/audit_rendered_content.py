#!/usr/bin/env python3
"""Fail the release when the generated article HTML shows source artefacts.

Content/source gates read the TypeScript corpus; SEO/site gates read metadata.
Neither of them proves that a reader actually sees clean prose. This gate reads
the *rendered* article documents after `astro build` and rejects the exact
regressions found in the 2026-10-26 audit: raw ASCII separators, raw markdown
headings, machine ISO-8601 durations in the visible recipe card, headings that
swallowed a paragraph, duplicated title-as-alt, and missing AI provenance for
generated editorial covers.

Also enforces (2026-10-27) FAQPage schema-to-visible-text 1:1 parity and WCAG
AA contrast tokens. The educational-boundary disclaimer is verified in the
shared Footer source plus the /about/ and /methodology/ pages, which are the
surfaces that describe the project; 404 and search-engine verification files
intentionally have no footer.
"""
from __future__ import annotations

import html as html_lib
import json
import re
import sys
from pathlib import Path

from bs4 import BeautifulSoup

ROOT = Path(__file__).resolve().parents[1]
DIST = ROOT / "dist" / "articles"
DIGITAL_SOURCE_TYPE = "http://cv.iptc.org/newscodes/digitalsourcetype/trainedAlgorithmicMedia"
AI_NOTE = "Генеративная редакционная иллюстрация (AI)"

RAW_EQUALS = re.compile(r"(?m)^\s*={6,}\s*$")
RAW_MD_HEADING = re.compile(r"(?m)^\s*#{2,3}\s+\S")
MACHINE_DURATION = re.compile(r"\bPT\d+[HM]\b")
MAX_HEADING_CHARS = 110
WS_RE = re.compile(r"\s+")


def collapse_ws(value: str) -> str:
    return WS_RE.sub(" ", html_lib.unescape(value)).strip()


errors: list[str] = []
pages = sorted(DIST.glob("*/index.html"))
if not pages:
    sys.exit("Rendered-content gate: no built article pages found — run npm run build first")

stats = {"checklists": 0, "pages": len(pages), "rawSeparators": 0, "rawMarkdown": 0,
         "machineDurations": 0, "giantHeadings": 0, "missingProvenance": 0,
         "titleAsAlt": 0, "generatedBodyFigures": 0, "missingBodyProvenance": 0,
         "faqPages": 0, "faqQuestions": 0, "faqParityFailures": 0}

# The syllabus and its per-article navigation must work in server HTML.
home = BeautifulSoup((DIST.parent / "index.html").read_text(encoding="utf-8"), "html.parser")
paths = home.select("#study section")
lessons: dict[str, list[str]] = {}
for path in paths:
    urls = [link["href"] for link in path.select("ol a[href]")]
    if len(urls) != 4 or len(set(urls)) != 4 or any(url in lessons for url in urls):
        errors.append(f"Study path has missing or repeated lessons: {urls}")
    for url in urls:
        lessons[url] = urls
if not paths or not set(lessons) <= {f"/articles/{p.parent.name}/" for p in pages}:
    errors.append("Study paths must point to built articles")

practice_lessons = {"tech-ganache-types": "ganache", "tech-entremets-assembly": "insert"}
source_checks = {
    "escoffier-biography": ("musee-escoffier.com/auguste-escoffier", "1903.djvu/1169", "1934.djvu/634",
                           "Le_guide_culinaire/Avant-Propos", "Le_guide_culinaire/Annexe"),
    "cuisine-sauces-history": ("b21525687_0003", "Le_guide_culinaire/Sauces", "how-to-make-the-five-mother-sauces"),
    "cuisine-sauces": ("Le_guide_culinaire/Sauces", "how-to-make-the-five-mother-sauces", "daughter-sauces-built"),
    "tech-glossary-cap": ("Lexique_termes_cuisine_V1_7", "Glossaire_Patisserie_Francais_Allemand"),
    "recipe-palmiers": ("SM2020_DIVE_51/prussiens", "kingarthurbaking.com/recipes/palmiers-recipe"),
    "tech-ganache-types": ("297064aace766d15", "bonbon-cadre-inaya", "sapa-guanaja", "4632", "shelf-life-setting-goals"),
    "tech-entremets-assembly": ("bahibe-lactee-entremets", "prali-intensia-entremets", "atacama-paques",
                                "citricchoc-entremets", "entremets-fraise-pistache"),
    "tech-choux": ("italiangourmet.it/", "CreamPuffsandEclair_May_2024.pdf"),
    "tech-creme-pat": ("valrhona.com/", "kingarthurbaking.com/", "anses.fr/", "fda.gov/"),
    "recipe-eclairs-adam": ("eclair-sandwich-vanille-pecan", "eclair-cafe-mascarpone", "choux-a-la-creme-chantilly-au-fromage-et-fruits-rouges"),
    "recipe-profiteroles": ("profiteroles-chocolat.html", "swissmilk.ch/", "1903.djvu/165"),
    "cuisine-brigade": ("Le_guide_culinaire/Annexe", "guides.loc.gov/"),
    "recipe-mousse-au-chocolat": ("valrhona.com/", "swissmilk.ch/", "fda.gov/"),
    "tech-mousse-stability": ("2209/mousse-a-base-ganache", "2207/mousse-a-base-de-creme-anglaise"),
    "perret-softness-volume": ("dam-media-prd.ritzparis.com/", "palacescope.com/"),
}
missing_sources = set(source_checks) - {p.parent.name for p in pages}
if missing_sources:
    errors.append(f"Missing sourced articles: {missing_sources}")
incoming: set[str] = set()

for page in pages:
    article_id = page.parent.name
    html = page.read_text(encoding="utf-8")
    soup = BeautifulSoup(html, "html.parser")

    # Island props contain the raw corpus text verbatim. Only visible DOM text
    # can prove what a reader sees, so drop executable/inert payloads first.
    for node in soup(["script", "style", "noscript", "template"]):
        node.decompose()
    visible = soup.get_text("\n")

    url = f"/articles/{article_id}/"
    progress = soup.select('nav[aria-label="Учебный маршрут"]')
    if len(progress) != int(url in lessons):
        errors.append(f"{article_id}: incorrect study navigation")
    elif progress:
        step = progress[0]
        if (len(step.select('[aria-current="step"]')) != 1
                or [link["href"] for link in step.select("ol a[href]")] != [x for x in lessons[url] if x != url]
                or not step.select_one('a[href="/#study"]')):
            errors.append(f"{article_id}: incomplete study navigation")
    cards = soup.select('article section[aria-label="Что изучить дальше"] a[href]')
    if len(cards) != 3 or any(not el.select_one("img[src][srcset][sizes]") for el in cards):
        errors.append(f"{article_id}: expected three responsive recommendations")
    incoming.update(el["href"] for el in cards)
    brand_links = [el["href"] for el in soup.select('article a[href^="https://milovicake.ru/"]')]
    if brand_links != ["https://milovicake.ru/gallery/"] or "не являются коммерческим меню" not in visible:
        errors.append(f"{article_id}: keep the single bakery gallery link separate from the lesson")
    if article_id in source_checks:
        links = [a["href"] for a in soup.select(".article-body a[href]")]
        for part in source_checks[article_id]:
            if not any(part in href for href in links):
                errors.append(f"{article_id}: missing visible citation {part}")
        for phrase in ("мусс о шокола", "муссе о шокола", "бригада де кухни", "придуманная эскоффером",
                       "кухня — это армия", "скромность плюс техника"):
            if phrase in html.casefold():
                errors.append(f"{article_id}: obsolete wording: {phrase}")

    if RAW_EQUALS.search(visible):
        stats["rawSeparators"] += 1
        errors.append(f"{article_id}: raw '====' separator visible in article text")
    if RAW_MD_HEADING.search(visible):
        stats["rawMarkdown"] += 1
        errors.append(f"{article_id}: raw '##' markdown heading visible in article text")
    if MACHINE_DURATION.search(visible):
        stats["machineDurations"] += 1
        errors.append(f"{article_id}: unformatted ISO-8601 duration visible (PT..M / PT..H)")

    for heading in soup.find_all(["h1", "h2", "h3", "h4"]):
        text = heading.get_text(" ", strip=True)
        if len(text) > MAX_HEADING_CHARS:
            stats["giantHeadings"] += 1
            errors.append(f"{article_id}: heading of {len(text)} chars swallowed prose: {text[:80]}…")
            break

    hero = soup.select_one("article figure img[itemprop='image']")
    h1 = soup.find("h1")
    if hero and h1:
        alt = (hero.get("alt") or "").strip()
        title = h1.get_text(" ", strip=True)
        if alt and alt == title:
            stats["titleAsAlt"] += 1
            errors.append(f"{article_id}: hero alt duplicates the H1 instead of describing the image")

    # FAQPage structured data must be a 1:1 match with visible Q&A text
    # (Google rich-results requirement). Read the JSON-LD from the RAW html
    # because the DOM copy was decomposed above, and compare against the text
    # of the visible <details> FAQ blocks only — not island props or nav.
    raw_ld = re.findall(
        r'<script[^>]+type="application/ld\+json"[^>]*>(.*?)</script>',
        html, flags=re.S,
    )
    # Recipe data must describe the same ingredients the cook can check off.
    recipe_nodes = [json.loads(block) for block in raw_ld]
    recipes = [n for n in recipe_nodes if isinstance(n, dict) and n.get("@type") == "Recipe"]
    checklists = soup.select('article form[aria-label="Ингредиенты"]')
    if recipes or checklists:
        if len(recipes) != 1 or len(checklists) != 1:
            errors.append(f"{article_id}: expected one recipe and one preparation checklist")
        else:
            checklist = checklists[0]
            labels = checklist.select("label")
            shown = [collapse_ws(label.get_text(" ", strip=True)) for label in labels]
            declared = [collapse_ws(x) for x in recipes[0].get("recipeIngredient", [])]
            if not shown or shown != declared or not all(shown):
                errors.append(f"{article_id}: ingredient list differs from Recipe")
            if not checklist.select_one('button[type="reset"]') or any(
                len(label.select('input[type="checkbox"]')) != 1 for label in labels
            ):
                errors.append(f"{article_id}: checklist missing native controls")
            stats["checklists"] += 1

    tools = soup.select("details[data-practice]")
    practice = practice_lessons.get(article_id)
    if [node["data-practice"] for node in tools] != ([practice] if practice else []):
        errors.append(f"{article_id}: practice panel missing or on wrong page")
    elif practice:
        tool = tools[0]
        if recipes or not tool.summary or not tool.select_one("form[aria-label] fieldset[disabled]"):
            errors.append(f"{article_id}: technique must provide an accessible example without Recipe markup")
        if not soup.select_one(".article-body table"):
            errors.append(f"{article_id}: missing source comparison table")
        # React splits each numeric text node from the unit with an HTML comment.
        if practice == "ganache" and [d.get_text().strip() for d in tool.select("dd")] != [
            "72 г", "90 г", "10 г", "10 г", "182 г"
        ]:
            errors.append(f"{article_id}: verify one fifth of the Guanaja whipped ganache batch")
        if practice == "insert" and "10 мм с каждой стороны" not in collapse_ws(tool.get_text(" ", strip=True)):
            errors.append(f"{article_id}: verify radial clearance for the 16 cm ring and 14 cm insert")

    if article_id == "recipe-palmiers":
        recipe = recipes[0] if len(recipes) == 1 else {}
        steps = recipe.get("recipeInstructions", [])
        body = collapse_ws(soup.select_one(".article-body").get_text(" ", strip=True))
        items = recipe.get("recipeIngredient", [])
        if (len(items) != 2 or not all(item in body for item in items)
                or not all(item.endswith(qty) for item, qty in zip(items, ("320 г", "50 г")))):
            errors.append(f"{article_id}: expected the two visible ingredients and amounts")
        if len(steps) != 8 or any(
            step.get("@type") != "HowToStep" or not step.get("text")
            or f"{i}. {collapse_ws(step['text'])}" not in body
            for i, step in enumerate(steps, 1)
        ):
            errors.append(f"{article_id}: keep all eight instructions in reading order")
        if (recipe.get("prepTime"), recipe.get("cookTime"), recipe.get("recipeYield")) != (
            "PT45M", "PT15M", "Около 20 штук"
        ):
            errors.append(f"{article_id}: preparation, baking time or yield drift")

    choux_steps = {"recipe-eclairs-adam": ([4, 3, 7], 14), "recipe-profiteroles": ([6, 3], 9)}
    if article_id == "recipe-eclairs-adam" and not all(
        fragment in visible for fragment in ("Thuriès Gastronomie Magazine", "№ 319", "с. 95")
    ):
        errors.append(f"{article_id}: print source for craquelin must be identifiable")
    if article_id in choux_steps:
        sizes, count = choux_steps[article_id]
        if len(recipes) != 1 or len(checklists) != 1:
            errors.append(f"{article_id}: missing complete choux recipe")
        else:
            groups = checklists[0].select("fieldset")
            if [len(g.select("label")) for g in groups] != sizes or not all(
                g.find("legend") and g.legend.get_text(strip=True) for g in groups
            ):
                errors.append(f"{article_id}: ingredients assigned to wrong preparation")
            body = collapse_ws(soup.select_one(".article-body").get_text(" ", strip=True))
            steps = recipes[0].get("recipeInstructions", [])
            if len(steps) != count or any(
                step.get("@type") != "HowToStep" or not step.get("text")
                or f"{i}. {collapse_ws(step['text'])}" not in body
                for i, step in enumerate(steps, 1)
            ):
                errors.append(f"{article_id}: missing or reordered recipe instructions")

    if article_id == "recipe-mousse-au-chocolat":
        recipes = [n for n in map(json.loads, raw_ld) if isinstance(n, dict) and n.get("@type") == "Recipe"]
        if len(recipes) != 1 or len(recipes[0].get("recipeInstructions", [])) != 7:
            errors.append(f"{article_id}: Recipe must preserve all seven steps")
        elif not any("пастеризован" in ing.lower() for ing in recipes[0]["recipeIngredient"]):
            errors.append(f"{article_id}: missing pasteurised eggs in Recipe")
        if "пастеризован" not in visible.casefold():
            errors.append(f"{article_id}: missing visible egg guidance")

    faq_entries: list[tuple[str, str]] = []
    for block in raw_ld:
        try:
            node = json.loads(block)
        except json.JSONDecodeError:
            continue
        if isinstance(node, dict) and node.get("@type") == "FAQPage":
            for q in node.get("mainEntity", []):
                if isinstance(q, dict):
                    faq_entries.append((
                        str(q.get("name", "")),
                        str((q.get("acceptedAnswer") or {}).get("text", "")),
                    ))
    if faq_entries:
        stats["faqPages"] += 1
        stats["faqQuestions"] += len(faq_entries)
        details = soup.select("article details")
        visible_faq = " ".join(d.get_text(" ", strip=True) for d in details)
        visible_faq = collapse_ws(visible_faq).casefold()
        for question, answer in faq_entries:
            q_ok = collapse_ws(question).casefold() in visible_faq
            a_ok = collapse_ws(answer).casefold() in visible_faq
            if not (q_ok and a_ok):
                stats["faqParityFailures"] += 1
                errors.append(
                    f"{article_id}: FAQPage Q/A not 1:1 with visible text "
                    f"(question={q_ok}, answer={a_ok}): {question[:70]!r}"
                )

    # Recipe data for the corrected croissant guide must match the actual
    # published instructions and ingredients, not just exist in JSON-LD.
    if article_id == "recipe-croissant-poilane":
        recipe_nodes = [json.loads(block) for block in raw_ld]
        recipes = [node for node in recipe_nodes if isinstance(node, dict) and node.get("@type") == "Recipe"]
        body_node = soup.select_one(".article-body")
        if len(recipes) != 1 or body_node is None:
            errors.append(f"{article_id}: expected one Recipe and visible article body")
        else:
            recipe = recipes[0]
            body_text = collapse_ws(body_node.get_text(" ", strip=True))
            ingredients = recipe.get("recipeIngredient", [])
            instructions = recipe.get("recipeInstructions", [])
            if len(ingredients) != 9 or len(set(ingredients)) != 9 or any(
                collapse_ws(ingredient) not in body_text for ingredient in ingredients
            ):
                errors.append(f"{article_id}: Recipe ingredients must match nine visible formula items")
            if len(instructions) != 10 or any(
                not step.get("text") or collapse_ws(step["text"]) not in body_text for step in instructions
            ):
                errors.append(f"{article_id}: Recipe must contain all ten visible cooking steps")
            if recipe.get("prepTime") != "PT17H" or recipe.get("cookTime") != "PT20M" or recipe.get("recipeYield") != "Около 14 круассанов":
                errors.append(f"{article_id}: Recipe timing/yield does not match corrected formula")

    # Local editorial illustrations are AI-generated; every inline body figure
    # must carry the same visible AI note used by the hero credit. Restricted to
    # body- files: hero- files are article covers whose provenance is asserted
    # separately via the ImageObject digitalSourceType check above.
    for fig in soup.select("article figure"):
        img = fig.find("img")
        src = (img.get("src") or "") if img else ""
        if not src.startswith("/images/articles/body-"):
            continue
        stats["generatedBodyFigures"] += 1
        if AI_NOTE not in fig.get_text(" ", strip=True):
            stats["missingBodyProvenance"] += 1
            errors.append(f"{article_id}: generated body illustration lacks visible AI provenance note: {src}")

    # JSON-LD is still needed (we decomposed the DOM copy, not the raw text).
    has_provenance = False
    for raw in re.findall(
        r'<script[^>]+type="application/ld\+json"[^>]*>(.*?)</script>',
        html,
        flags=re.S,
    ):
        try:
            node = json.loads(raw)
        except json.JSONDecodeError:
            continue
        if node.get("@type") == "Article":
            image = node.get("image")
            if isinstance(image, dict) and image.get("digitalSourceType") == DIGITAL_SOURCE_TYPE:
                has_provenance = True
    if not has_provenance:
        stats["missingProvenance"] += 1
        errors.append(f"{article_id}: Article ImageObject lacks trainedAlgorithmicMedia provenance")

print("Rendered article content gate")
print(f"- article pages: {stats['pages']}")
print(f"- generatedBodyFigures: {stats['generatedBodyFigures']}")
for key in ("checklists", "rawSeparators", "rawMarkdown", "machineDurations", "giantHeadings",
            "titleAsAlt", "missingProvenance", "missingBodyProvenance",
            "faqPages", "faqQuestions", "faqParityFailures"):
    print(f"- {key}: {stats[key]}")


def relative_luminance(hex_color: str) -> float:
    channels = [int(hex_color[i:i + 2], 16) / 255 for i in (1, 3, 5)]

    def linear(value: float) -> float:
        return value / 12.92 if value <= 0.03928 else ((value + 0.055) / 1.055) ** 2.4

    r, g, b = (linear(channel) for channel in channels)
    return 0.2126 * r + 0.7152 * g + 0.0722 * b


def contrast_ratio(foreground: str, background: str) -> float:
    first, second = sorted(
        (relative_luminance(foreground), relative_luminance(background)),
        reverse=True,
    )
    return (first + 0.05) / (second + 0.05)


# A11y 2026-10-27: axe-core found 430 `color-contrast` (serious) violations
# across 8 routes x 2 themes. They were fixed by the semantic tokens in
# global.css / canon.css. This static ratchet keeps those tokens from drifting
# back below WCAG AA (4.5:1) without needing a browser in CI; the browser
# proof stays the authoritative measurement.
CSS_PATH = ROOT / "src" / "styles" / "global.css"
css_text = CSS_PATH.read_text(encoding="utf-8")
token_contract = (
    # (token declaration to find, backgrounds it must satisfy, min ratio)
    ("--color-stone-400: #645e58", ("#fcfaf8", "#f4efe6", "#fefefd"), 4.5),
    ("--color-stone-500: #5f5953", ("#fcfaf8", "#f4efe6", "#fefefd"), 4.5),
    ("--color-stone-400: #a8a097", ("#0c0a09", "#10100f", "#161412"), 4.5),
    ("--color-stone-500: #b0a89f", ("#0c0a09", "#10100f", "#161412"), 4.5),
    ("--text-accent-strong: #6b4c06", ("#f4efe6",), 4.5),
)
contrast_checked = 0
for declaration, backgrounds, minimum in token_contract:
    if declaration not in css_text:
        errors.append(f"A11y token missing from global.css: {declaration!r}")
        continue
    color = declaration.split(":", 1)[1].strip()
    for background in backgrounds:
        contrast_checked += 1
        ratio = contrast_ratio(color, background)
        if ratio < minimum:
            errors.append(
                f"A11y token {declaration!r} is {ratio:.2f}:1 on {background} "
                f"(needs >= {minimum}:1)"
            )
print(f"- a11y contrast tokens checked: {contrast_checked}")

# Educational boundary (2026-10-27): the library must state, in the shared
# footer and on the pages that describe the project, that its materials are
# not a commercial menu. This is a truth/positioning contract, not SEO copy.
# Even older lessons must be discoverable via contextual links.
unlinked = {f"/articles/{page.parent.name}/" for page in pages} - incoming
if unlinked:
    errors.append(f"Articles without incoming recommendations: {sorted(unlinked)}")
print(f"- learning paths: {len(paths)}, lessons: {len(lessons)}, recommended URLs: {len(incoming)}")

DISCLAIMER = "не являются меню"
footer_src = (ROOT / "src" / "components" / "Footer.tsx").read_text(encoding="utf-8")
if DISCLAIMER not in footer_src:
    errors.append("Footer.tsx lost the educational-boundary disclaimer")
for page_name in ("about", "methodology"):
    page_file = ROOT / "dist" / page_name / "index.html"
    if not page_file.exists():
        errors.append(f"/{page_name}/ page missing (disclaimer cannot be verified)")
    elif DISCLAIMER not in page_file.read_text(encoding="utf-8"):
        errors.append(f"/{page_name}/ page lacks the educational-boundary disclaimer")
print("- educational disclaimer sources checked: 3")

if errors:
    print(f"\nFAILED: {len(errors)} rendered-content defects", file=sys.stderr)
    for error in errors[:40]:
        print(f"  - {error}", file=sys.stderr)
    if len(errors) > 40:
        print(f"  … and {len(errors) - 40} more", file=sys.stderr)
    sys.exit(1)
print("All generated article documents render clean editorial prose.")
