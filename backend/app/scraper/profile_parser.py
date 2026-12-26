"""Parse the HTML of a Google Scholar author profile page. No network access here."""

import re
from urllib.parse import parse_qs, urljoin, urlparse

from bs4 import BeautifulSoup, Tag

from app.schemas.profile import ProfileData, PublicationData

BASE_URL = "https://scholar.google.com"


class ProfileParseError(ValueError):
    """The HTML is not a readable Scholar profile."""


def _text(node: Tag | None) -> str:
    return node.get_text(" ", strip=True) if node else ""


def _number(value: str) -> int | None:
    digits = re.sub(r"\D", "", value)
    return int(digits) if digits else None


def _web_url(href: str | None) -> str | None:
    """Resolve a link, dropping anything that is not http(s)."""
    if not href:
        return None
    url = urljoin(BASE_URL, href)
    return url if urlparse(url).scheme in ("http", "https") else None


def _find_scholar_id(soup: BeautifulSoup) -> str | None:
    for selector, attribute in (("link[rel=canonical]", "href"), ("meta[property='og:url']", "content")):
        node = soup.select_one(selector)
        if node:
            user = parse_qs(urlparse(node.get(attribute, "")).query).get("user")
            if user:
                return user[0]
    return None


def _citations_per_year(soup: BeautifulSoup) -> dict[str, int]:
    years = [_text(node) for node in soup.select(".gsc_g_t")]
    result = {year: 0 for year in years}
    for position, bar in enumerate(soup.select(".gsc_g_a")):
        # Years with no citations have no bar. z-index counts from the newest year (1).
        match = re.search(r"z-index\s*:\s*(\d+)", bar.get("style", ""))
        index = len(years) - int(match.group(1)) if match else position
        if 0 <= index < len(years):
            result[years[index]] = _number(_text(bar.select_one(".gsc_g_al"))) or 0
    return result


def _publication(row: Tag) -> PublicationData | None:
    link = row.select_one("a.gsc_a_at")
    if not link:
        return None
    details = row.select("div.gs_gray")
    year = _number(_text(row.select_one(".gsc_a_y span")))
    venue = ""
    if len(details) > 1:
        # The year is repeated in a hidden-style span at the end of the venue line.
        venue = "".join(details[1].find_all(string=True, recursive=False)).strip(" ,")
    return PublicationData(
        title=_text(link),
        authors=_text(details[0]) if details else "",
        venue=venue,
        year=year,
        citations=_number(_text(row.select_one("a.gsc_a_ac"))) or 0,
        url=_web_url(link.get("href") or link.get("data-href")),
    )


def parse_profile_html(html: str) -> ProfileData:
    soup = BeautifulSoup(html, "html.parser")
    name = _text(soup.select_one("#gsc_prf_in"))
    if not name:
        raise ProfileParseError(
            "No author profile found in this page. It may be a CAPTCHA, sign-in or error page."
        )

    affiliation = soup.select_one("#gsc_prf_i .gsc_prf_il")
    if affiliation and affiliation.get("id") in ("gsc_prf_ivh", "gsc_prf_int"):
        affiliation = None
    email = re.search(r"Verified email at\s+([\w.-]+)", _text(soup.select_one("#gsc_prf_ivh")))
    photo = soup.select_one("#gsc_prf_pup-img")

    # Table cells: citations, h-index, i10-index, each as (all time, recent).
    stats = [_number(_text(cell)) for cell in soup.select("#gsc_rsb_st td.gsc_rsb_std")]
    stats += [None] * (6 - len(stats))

    return ProfileData(
        name=name,
        scholar_id=_find_scholar_id(soup),
        affiliation=_text(affiliation) or None,
        email_domain=email.group(1) if email else None,
        photo_url=_web_url(photo.get("src")) if photo else None,
        interests=[_text(a) for a in soup.select("#gsc_prf_int a")],
        citations=stats[0],
        citations_recent=stats[1],
        h_index=stats[2],
        h_index_recent=stats[3],
        i10_index=stats[4],
        i10_index_recent=stats[5],
        citations_per_year=_citations_per_year(soup),
        publications=[p for row in soup.select("tr.gsc_a_tr") if (p := _publication(row))],
    )
