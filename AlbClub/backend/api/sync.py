import requests
from django.conf import settings


SYNC_PROFILE_FIELDS = [
    "first_name",
    "last_name",
    "birth_date",
    "gender",
    "city",
    "country",
    "phone",
    "email",
    "telegram_id",
    "username",
    "photo_url",
    "is_premium",
    "platform_user_id",
    "profile_visible",
    "show_activity",
    "private_profile",
    "push_notifications",
    "email_notifications",
    "likes_notifications",
    "events_notifications",
]

SYNC_ECONOMY_FIELDS = [
    "points",
    "awards_count",
    "rewards",
    "activity_streak",
    "completed_courses",
    "completed_challenges",
    "messages_count",
]


def _pick_fields(source, fields):
    result = {}
    if not isinstance(source, dict):
        return result
    for field in fields:
        if field in source:
            result[field] = source[field]
    return result


def build_sync_payload(user):
    profile = {field: getattr(user, field) for field in SYNC_PROFILE_FIELDS if hasattr(user, field)}
    economy = {field: getattr(user, field) for field in SYNC_ECONOMY_FIELDS if hasattr(user, field)}
    return {
        "source": "albclub",
        "platform_user_id": user.platform_user_id,
        "albclub_user_id": user.id,
        "telegram_id": user.telegram_id,
        "email": user.email,
        "profile": profile,
        "economy": economy,
    }


def push_user_to_platform(user):
    url = getattr(settings, "PLATFORM_SYNC_URL", "")
    token = getattr(settings, "PLATFORM_SYNC_TOKEN", "")
    if not url or not token:
        return False
    payload = build_sync_payload(user)
    headers = {"Authorization": f"Bearer {token}"}
    try:
        response = requests.post(url, json=payload, headers=headers, timeout=5)
        if response.ok:
            data = response.json() if response.content else {}
            platform_user_id = data.get("platform_user_id")
            if platform_user_id and not user.platform_user_id:
                type(user).objects.filter(id=user.id).update(platform_user_id=platform_user_id)
        return True
    except requests.RequestException:
        return False
