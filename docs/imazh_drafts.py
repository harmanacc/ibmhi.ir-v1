# /// script
# requires-python = ">=3.11"
# dependencies = ["mcp>=1.12,<2", "httpx>=0.28,<1"]
# ///
"""Optional local MCP server for the Imazh draft-only API. See OPERATIONS.md."""
import os
from pathlib import Path
from typing import Literal
from urllib.parse import urlsplit

import httpx
from mcp.server.fastmcp import FastMCP

origin = os.environ["SITE_ORIGIN"].rstrip("/")
url = urlsplit(origin)
if not url.hostname or url.username or url.password or url.path or url.query or url.fragment:
    raise ValueError("SITE_ORIGIN must be a bare origin")
if url.scheme != "https" and not (
    url.scheme == "http" and url.hostname in {"localhost", "127.0.0.1", "::1"}
):
    raise ValueError("Use HTTPS outside localhost")
token = os.environ["INGEST_TOKEN"]
if len(token) < 32:
    raise ValueError("Invalid INGEST_TOKEN")
server = FastMCP("Imazh drafts")


def send(**payload) -> dict:
    with httpx.Client(timeout=45, follow_redirects=False, trust_env=False) as client:
        response = client.post(
            origin + "/api/ingest/",
            headers={"Authorization": "Bearer " + token},
            **payload,
        )
    if not response.is_success:
        raise ValueError(f"Imazh returned HTTP {response.status_code}. Check OPERATIONS.md.")
    return response.json()


@server.tool()
def imazh_create_draft(
    title: str,
    slug: str,
    body: str,
    category: Literal["news", "event", "course"] = "news",
    images: list[str] | None = None,
    alt: str = "",
) -> dict:
    """Create a new unpublished draft. Use plain text and Imazh image paths only."""
    return send(json=dict(title=title, slug=slug, body=body, category=category,
                          images=images or [], alt=alt))


@server.tool()
def imazh_upload_image(filename: str) -> dict:
    """Upload one approved image from the outbox. It becomes public by URL immediately."""
    folder = Path(os.environ["IMAZH_OUTBOX"]).resolve(strict=True)
    image = folder / filename
    if (image.name != filename or image.is_symlink() or not image.is_file()
            or image.suffix.lower() not in {".jpg", ".jpeg", ".png", ".webp", ".avif"}):
        raise ValueError("Use an image filename directly inside IMAZH_OUTBOX")
    if image.stat().st_size > 10 * 1024 * 1024:
        raise ValueError("Image exceeds 10 MiB")
    return send(files={"file": (filename, image.read_bytes())})


if __name__ == "__main__":
    server.run(transport="stdio")
