from datetime import datetime, timezone, timedelta
import calendar


def to_sarajevo(ts_ms):
    d = datetime.fromtimestamp(ts_ms / 1000, tz=timezone.utc)
    year = d.year

    march_last_day = 31
    march_last = datetime(year, 3, march_last_day, tzinfo=timezone.utc)
    march_sunday = march_last_day - march_last.weekday() % 7
    if march_last.weekday() != 6:
        march_sunday = march_last_day - ((march_last.weekday() + 1) % 7)
    dst_start_ms = int(datetime(year, 3, march_sunday, 1, 0, 0, tzinfo=timezone.utc).timestamp() * 1000)

    oct_last_day = 31
    oct_last = datetime(year, 10, oct_last_day, tzinfo=timezone.utc)
    oct_sunday = oct_last_day - ((oct_last.weekday() + 1) % 7)
    if oct_last.weekday() == 6:
        oct_sunday = oct_last_day
    dst_end_ms = int(datetime(year, 10, oct_sunday, 1, 0, 0, tzinfo=timezone.utc).timestamp() * 1000)

    is_dst = dst_start_ms <= ts_ms < dst_end_ms
    offset_hours = 2 if is_dst else 1

    local = datetime.fromtimestamp((ts_ms + offset_hours * 3600000) / 1000, tz=timezone.utc)
    return {
        "date": local,
        "year": local.year,
        "month": local.month - 1,
        "day": local.day,
        "hour": local.hour,
        "minute": local.minute,
        "dayOfWeek": (local.weekday() + 1) % 7,
        "dateStr": f"{local.year}-{local.month:02d}-{local.day:02d}",
        "monthStr": f"{local.year}-{local.month:02d}",
    }
