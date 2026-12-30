import os
from datetime import datetime, timezone, timedelta

PROJECT_ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DATA_DIR = os.path.join(PROJECT_ROOT, 'your_facebook_activity', 'messages', 'inbox', 'thanksgivingunited_2077082465665252')
OUTPUT_DIR = PROJECT_ROOT
ANALYSIS_START = int(datetime(2025, 12, 28, 0, 0, 0, tzinfo=timezone(timedelta(hours=1))).timestamp() * 1000)
ANALYSIS_END = int(datetime(2026, 12, 29, 0, 0, 0, tzinfo=timezone(timedelta(hours=1))).timestamp() * 1000)
