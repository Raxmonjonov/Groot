import re

from .models import Hashtag

HASHTAG_RE = re.compile(r"#?(\w+)")


def get_or_create_hashtags(raw_tags):
    """Accepts a list of tag strings (with or without '#') and returns Hashtag instances."""
    tags = []
    for raw in raw_tags or []:
        match = HASHTAG_RE.match(raw.strip())
        if not match:
            continue
        name = match.group(1).lower()
        tag, _ = Hashtag.objects.get_or_create(name=name)
        tags.append(tag)
    return tags
