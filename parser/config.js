const path = require('path');

const PROJECT_ROOT = path.join(__dirname, '..');
const DATA_DIR = path.join(PROJECT_ROOT, 'your_facebook_activity/messages/inbox/thanksgivingunited_2077082465665252');
const OUTPUT_DIR = PROJECT_ROOT;
const ANALYSIS_START = new Date('2025-12-28T00:00:00+01:00').getTime();
const ANALYSIS_END = new Date('2026-12-29T00:00:00+01:00').getTime();

module.exports = { PROJECT_ROOT, DATA_DIR, OUTPUT_DIR, ANALYSIS_START, ANALYSIS_END };
