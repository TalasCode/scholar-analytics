import re
from collections import Counter
from statistics import mean, median

from app.models import Author
from app.schemas.profile import Analytics, CountItem


def _venue_name(venue: str) -> str:
    """Strip volume, issue and page numbers: 'Sensors 21 (4), 112-130' -> 'Sensors'."""
    return re.split(r"\s+\d+\s*(?:\(|,|$)|,\s*\d", venue, maxsplit=1)[0].strip(" ,")


def _coauthors(author: Author) -> list[CountItem]:
    # Drop "(nickname)" and ", PhD" style suffixes before taking the surname.
    base_name = re.sub(r"\([^)]*\)", "", author.name).split(",")[0].split()
    own_surname = base_name[-1].casefold() if base_name else ""
    counts: Counter[str] = Counter()
    for publication in author.publications:
        for name in publication.authors.split(","):
            name = name.strip()
            if name and name != "..." and name.split()[-1].casefold() != own_surname:
                counts[name] += 1
    return [CountItem(label=label, count=count) for label, count in counts.most_common(10)]


def build_analytics(author: Author) -> Analytics:
    publications = author.publications
    cites = sorted((p.citations for p in publications), reverse=True)
    years = Counter(p.year for p in publications if p.year)
    venues = Counter(name for p in publications if (name := _venue_name(p.venue)))
    span = range(min(years), max(years) + 1) if years else range(0)
    return Analytics(
        publication_count=len(publications),
        listed_citations=sum(cites),
        mean_citations=round(mean(cites), 1) if cites else 0,
        median_citations=median(cites) if cites else 0,
        uncited_count=cites.count(0),
        computed_h_index=sum(1 for rank, c in enumerate(cites, 1) if c >= rank),
        computed_i10_index=sum(1 for c in cites if c >= 10),
        publications_per_year=[CountItem(label=str(y), count=years[y]) for y in span],
        citations_per_year=[
            CountItem(label=y, count=c) for y, c in sorted(author.citations_per_year.items())
        ],
        top_venues=[CountItem(label=v, count=c) for v, c in venues.most_common(10)],
        top_coauthors=_coauthors(author),
    )
