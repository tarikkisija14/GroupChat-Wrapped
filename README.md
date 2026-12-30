# Group Chat Wrapped 2026

**Your group chat. One year. Absolutely no mercy.**

Group Chat Wrapped is a data-driven, Spotify Wrapped-inspired project that turns a year of Facebook Messenger group chat history into an entertaining, brutally honest presentation.

It analyzes the group's conversations, activity, personalities, arguments, sports opinions and questionable decisions — then turns the findings into statistics, rankings, awards, roasts and visual stories.

## Features

### Message & Activity Analytics
- Total messages sent by each member.
- Individual activity rankings and contribution percentages.
- Monthly activity trends and busiest periods.
- Most active days, weekdays and hours.
- Activity consistency, streaks and participation patterns.
- Comparison between message volume and meaningful participation.

### Language & Communication Analysis
- Profanity frequency and individual rankings.
- Bosnian, Croatian, Serbian and English profanity detection.
- Religious profanity analysis, including references to God and Allah.
- Communication habits, recurring expressions and distinctive writing styles.
- Conversation starters, topic hijackers, one-word replies and other communication patterns.

### Group Dynamics & Personalities
- Individual communication profiles.
- Group relationships, recurring interactions and rivalries.
- Influence on conversations and topic development.
- Contradictions, questionable claims and memorable arguments.
- Evidence-based personality awards and humorous classifications.

### Sports & Predictions
- Football and other sports discussions.
- Club loyalty, bias and recurring fan behaviour.
- Predictions, opinions and arguments.
- Predictions compared with actual outcomes where verification is possible.
- Sports-related awards and memorable moments.

### Awards & Roasts
- Individual awards based on actual chat behaviour.
- Most memorable quotes and conversation moments.
- Unusual statistics and entertaining comparisons.
- Brutally honest rankings and humorous descriptions.

### Military Unit Hierarchy
The group is also transformed into a fictional military organisation:
- Custom unit identity and hierarchy.
- Military ranks assigned to individual members.
- Command structure and organisational chart.
- Individual personnel profiles and performance assessments.

## Tech Stack

- **HTML5** — presentation structure.
- **CSS3** — styling and visual design.
- **JavaScript** — frontend interactions and functionality.
- **Node.js** — Messenger chat parsing and data processing.

## Project Structure

```text
GroupChat-Wrapped/
│
├── wrapped_2026.html
├── style.css
├── script.js
│
├── parser/
│   ├── index.js
│   ├── loader.js
│   ├── message-parser.js
│   ├── normalization.js
│   └── statistics.js
│
└── README.md
```

*The structure above represents the intended separation of the frontend and parser modules.*

## Data Source

The project uses exported Facebook Messenger conversation data in HTML format.

The analysis is based on the selected group conversation and its available message history. Private conversations are not part of the intended analysis.

## Design

The presentation takes inspiration from Spotify Wrapped and modern sports broadcast graphics.

Key visual elements include:
- Dark backgrounds and vibrant accent colours.
- Large typography and bold statistics.
- Dynamic charts and activity visualisations.
- Individual award cards and rankings.
- Sports-inspired graphics and fictional military dashboards.

The goal is to make the results feel like an interactive annual event rather than a conventional data report.

## Privacy & Data Integrity

The project is designed around evidence-based analysis.

- Statistics should be calculated from actual message data.
- Quotes must come from the original conversation.
- Claims and awards must be supported by identifiable evidence.
- No fabricated messages, statistics, predictions or events.
- Analysis should be limited to the selected group chat.

## Project Philosophy

**NO DATA, NO CLAIM.**

**NO EVIDENCE, NO AWARD.**

**NO MERCY.**