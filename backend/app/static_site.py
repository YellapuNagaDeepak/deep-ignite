import mimetypes
from pathlib import Path

from fastapi import HTTPException
from starlette.staticfiles import StaticFiles

FRONTEND_DIR = Path(__file__).resolve().parents[2] / "frontend" / "out"

# Python 3.12 does not know this type by default
mimetypes.add_type("image/webp", ".webp")


class StaticSite(StaticFiles):
    """Serves the Next.js export, where the page /workouts is workouts.html."""

    def lookup_path(self, path: str):
        # First, because the export also has a workouts/ folder of page data
        full_path, stat_result = super().lookup_path(f"{path}.html")
        if stat_result:
            return full_path, stat_result
        return super().lookup_path(path)

    async def get_response(self, path: str, scope):
        # Unknown API routes get a JSON 404, not the website's 404 page
        if scope["path"].startswith("/api/"):
            raise HTTPException(status_code=404)
        return await super().get_response(path, scope)
