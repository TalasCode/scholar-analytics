import re
from urllib.parse import parse_qs, urlparse

_ID = re.compile(r"[A-Za-z0-9_-]{12}")


def extract_scholar_id(value: str) -> str:
    """Accept a bare user id or a scholar.google.* profile URL.

    Only the id is kept: request URLs are always rebuilt by us, so user input
    can never point the server at another host.
    """
    value = value.strip()
    if _ID.fullmatch(value):
        return value
    parsed = urlparse(value if "//" in value else f"https://{value}")
    host = parsed.hostname or ""
    if re.fullmatch(r"scholar\.google\.[a-z]{2,3}(\.[a-z]{2})?", host):
        user = parse_qs(parsed.query).get("user", [""])[0]
        if _ID.fullmatch(user):
            return user
    raise ValueError("Enter a Google Scholar profile URL or its 12-character user id.")
