import httpx
import pytest

from app.scraper.fetcher import ScholarBlockedError, fetch_profile


def test_fetches_from_a_mocked_scholar(sample_html: str) -> None:
    transport = httpx.MockTransport(lambda request: httpx.Response(200, text=sample_html))

    profile, truncated = fetch_profile("AbCd_123-xYz", transport=transport)

    assert len(profile.publications) == 9
    assert truncated is False


@pytest.mark.parametrize(
    "response",
    [httpx.Response(429), httpx.Response(302, headers={"Location": "https://www.google.com/sorry"}),
     httpx.Response(200, text='<div id="gs_captcha_ccl"></div>')],
)
def test_reports_blocks(response: httpx.Response) -> None:
    with pytest.raises(ScholarBlockedError):
        fetch_profile("AbCd_123-xYz", transport=httpx.MockTransport(lambda request: response))
