# Northstar Service Desk Lab

A browser-based IT service desk simulator for teaching data, evidence and fault investigation. It was written for the Pearson T Level in Digital Support and Security (the app refers to specification section 3.1), and it works well with other Level 2 and Level 3 digital courses.

Students play a technician at the fictional **Northstar Campus**. Users are reporting intermittent Wi-Fi problems. Students triage tickets, compare them with network authentication logs, judge the quality of several evidence sources and make a recommendation they can defend.

All people, locations, devices and records are invented. There is no login, server or database. Everything is saved in the student's own browser.

## Contents

- [Quick start](#quick-start)
- [What is in the application](#what-is-in-the-application)
- [Saving, exporting and resetting](#saving-exporting-and-resetting)
- [Teaching notes](#teaching-notes)
- [Background for teachers](#background-for-teachers)
- [90 minute lesson plan](#90-minute-lesson-plan)
- [Teacher answers](#teacher-answers)
- [Troubleshooting](#troubleshooting)
- [Technical reference](#technical-reference)
- [Licence](#licence)

## Quick start

You need [Node.js](https://nodejs.org/) version 20.19 or later (or 22.12 or later).

```bash
git clone https://github.com/SimonRundell/servicedesk.git
cd servicedesk
npm install
npm run dev
```

Open the address shown in the terminal, usually `http://localhost:5173`.

PHP, MySQL and Laragon are **not** needed for this project.

To publish it for a class, run `npm run build` and copy the contents of the `dist/` folder to any static web host. The build expects to sit at the root of a site. If you host it in a subfolder, set `base` in [vite.config.js](vite.config.js) first, for example `base: '/servicedesk/'`. Opening `dist/index.html` directly from a folder will not work.

## What is in the application

| Screen | What students do there |
| --- | --- |
| **Dashboard** | See the number of open, active, closed and high-priority tickets, the top of the queue and a count of tickets by category. |
| **Ticket queue** | Search and filter by status and category. Raise a new incident. Open a ticket. |
| **Network logs** | Read a sample of 36 Wi-Fi authentication events. Search them and filter by location. The data cannot be edited. |
| **Evidence library** | Compare six data sources by quantity, timeframe, origin and limitations. |
| **Data tools** | Download CSV files, back up and restore progress, read the activity cards and reset the scenario. |

Opening a ticket shows a side panel where a student can:

- change the status (Open, In Progress, Pending, Resolved, Closed) and priority (Low, Medium, High, Critical)
- assign the ticket to themselves
- add an investigation note
- record resolution evidence, which is required before a ticket can be marked Resolved or Closed
- run **Review sampled network data**, which summarises the log events for the ticket's location
- read the ticket's activity history

The starting scenario contains 24 tickets and 36 log events dated 02 to 05 November 2026.

## Saving, exporting and resetting

- **Progress is saved automatically** in the browser's local storage. It stays on that computer, in that browser profile. Students who move to another machine need a backup file.
- **Backup** (Data tools) downloads `northstar_progress_backup.json`. **Restore** loads it again and replaces whatever is in the browser. Files over 2 MB are rejected.
- **CSV downloads** are available for tickets, logs and evidence. They open in Excel.
- **Reset** (Data tools) returns the original scenario. The student must type `RESET NORTHSTAR` exactly.

> **Collecting work for marking:** the ticket CSV does not include technician notes, assignees or resolution text. Ask students to hand in the JSON backup, screenshots of their ticket panels, or a written handover.
>
> **Shared computers:** the next student will see the previous student's work. Start each session with a reset, after anyone who needs their work has taken a backup. Private browsing windows lose everything when closed.

## Teaching notes

### Learning outcomes

By the end of the session students should be able to:

1. Triage a support incident and record it clearly and factually.
2. Explain the difference between data, information and knowledge, with an example from the scenario.
3. Compare data sources by quantity, timeframe, origin and veracity.
4. Draw a conclusion that the evidence supports, and state what it does not prove.
5. Identify privacy issues and the risk of feedback loops in AI-generated summaries.

The Evidence library screen cites Pearson 3.1.2 and 3.1.3. Check these references against the current version of the specification before quoting them in a scheme of work.

### Before the lesson

Allow about 30 minutes to prepare.

1. Run the app and reset the scenario.
2. Read the [background notes](#background-for-teachers).
3. Work through ticket T001 yourself.
4. Try the Library and East Wing filters on the Network logs screen and check your figures against the [teacher answers](#teacher-answers).
5. Decide how students will hand in their work.

### The one message to get across

**A lot of complaints show that something is wrong. They do not show what is wrong.** Students will want to say "the access point is broken". Keep asking "How do you know?" and "What else could cause that?"

## Background for teachers

This section assumes no service desk or networking experience.

### How a service desk works

A **service desk** is the single point of contact for people with IT problems. Each problem or request is logged as a **ticket**, which holds who reported it, where, what happened, how urgent it is and what has been done.

A ticket usually moves through these stages:

| Status | Meaning |
| --- | --- |
| Open | Logged but nobody is working on it yet |
| In Progress | A technician is investigating |
| Pending | Waiting for something, such as a reply from the user or a replacement part |
| Resolved | A fix or answer has been provided |
| Closed | Confirmed as finished |

**Triage** means deciding what to deal with first. Priority normally reflects **impact** (how many people are affected) and **urgency** (how quickly it matters).

An **incident** is something that has stopped working or is working badly. A **service request** is someone asking for something, such as a password reset. A **problem** is the underlying cause of one or more incidents. Nine Library Wi-Fi tickets may be nine incidents caused by one problem.

### How campus Wi-Fi sign-in works

1. A laptop or phone connects by radio to a nearby **access point** (AP), a box usually on a wall or ceiling. In this scenario they have names such as `AP-LIB-02`.
2. The network asks the user to prove who they are. This is **authentication**.
3. The AP passes the sign-in details to a central **authentication server**, often using a system called RADIUS.
4. The server accepts or rejects the attempt, and the result is written to a **log**.

A failed sign-in has many possible causes:

- wrong or expired password, or a locked account
- out of date settings or certificate on the device
- weak signal, interference or a device moving between access points
- too many devices for one access point
- a faulty or wrongly configured access point
- a problem with the authentication server or the cabling behind the access point

This list is the heart of the lesson. The logs record **that** a sign-in failed, not **why**.

**Latency** is delay, measured in milliseconds (ms). In these logs, failed events show 0 ms because there was no successful connection to time. It does not mean the failure was fast or that the network was performing well.

### Data, information, knowledge

| Level | Meaning | Example from the scenario |
| --- | --- | --- |
| Data | Raw facts with little context | `L001, 09:05, AP-LIB-02, Failed` |
| Information | Data organised so it means something | 12 of 18 sampled Library sign-ins failed |
| Knowledge | Information applied with understanding to guide action | Library failures are higher than East Wing, so check AP-LIB-02 and the affected devices first, without yet assuming the AP is faulty |

### Judging evidence

| Question | What to ask |
| --- | --- |
| Quantity | Is there enough of it? Is it a sample or everything? |
| Timeframe | Does it cover the period of the complaints? |
| Origin | Who or what produced it? Was it changed on the way? |
| Veracity | How far can we trust that it is accurate? |
| Relevance | Does it help answer this question at all? |

**Human-generated** data (support forms) describes impact well but can be vague, duplicated or emotional. **Machine-generated** data (logs, sensors, smart counters) is consistent but only records what it was designed to record, and equipment can be badly calibrated.

### AI summaries and feedback loops

Source S5 is a set of chatbot summaries made from other summaries. Each round of summarising can drop detail or add errors. One complaint repeated in several summaries starts to look like several complaints. If people then act on the summary and record their actions, the next summary may treat that as further proof. This is a **feedback loop**. The cure is to check against the original records.

### Privacy

Source S6 is café loyalty card purchases. It contains personal data and has nothing to do with Wi-Fi. Under UK GDPR, organisations should collect and use only the data needed for a stated purpose (**data minimisation** and **purpose limitation**). Linking purchase records to network records could also let someone track an individual's movements.

### Common misconceptions

| Students often say | Try asking or explaining |
| --- | --- |
| "There are nine tickets, so nine people are affected." | Could one person have submitted twice? Could many affected people have not reported it? |
| "The logs show AP-LIB-02 is broken." | They show more failures there. More sampled events also came from that AP. |
| "67% of Library Wi-Fi fails." | 67% of **these sampled events** failed. That says nothing certain about all connections. |
| "East Wing has no problem." | It has three failed events and three Wi-Fi tickets. Lower is not the same as none. |
| "More data is always better." | 180 café purchases are less useful than 36 authentication events. |
| "I fixed it, so I closed it." | What did you check? Has the user confirmed it works? |

### What makes a good technician note

Weak: *"Wifi broken. Probably the router."*

Better: *"User cannot connect in the Library. 12 of 18 sampled Library authentication events failed. Cause not yet known. Next: ask user for device type and error message, then check AP-LIB-02 status."*

A good note says what was reported, what was checked, what was found, what is still unknown and what happens next.

## 90 minute lesson plan

| Time | Stage | What happens |
| --- | --- | --- |
| 0 to 10 | Starter | Ask: "Your Wi-Fi will not connect. List five possible reasons." Collect answers and keep them visible. |
| 10 to 20 | Introduce | Explain tickets, access points and authentication. Show the Dashboard. State that everything is fictional. |
| 20 to 35 | Activity 1: Triage | Open T001, read it, assign it, set In Progress, add a factual note. Share two or three notes and improve one together. |
| 35 to 55 | Activity 2: Investigate | In pairs, compare Wi-Fi ticket counts and log failures for Library and East Wing. Record the figures and what is missing. |
| 55 to 72 | Activity 3: Evaluate | Rank the six evidence sources from most to least useful and justify the top and bottom choices. Discuss privacy and AI feedback loops. |
| 72 to 85 | Written recommendation | Each student writes a short handover: finding, evidence, limits and next action. |
| 85 to 90 | Plenary | "What can we say for certain? What do we only suspect?" |

Activity cards for students are on the Data tools screen.

**Ask students to investigate before raising new tickets**, or their counts will no longer match each other's.

### Supporting students

Give a partly completed table:

| Location | Wi-Fi tickets | Log events | Failed events |
| --- | --- | --- | --- |
| Library | | | |
| East Wing | | | |

Offer sentence starters:

- "The evidence shows..."
- "This suggests... but it does not prove..."
- "Before deciding, I would need to know..."
- "My next step is... because..."

### Stretching students

- Raise a new incident, then explain which structured fields are useful for spotting patterns and which details get lost in free text.
- Compare the failure rates of AP-LIB-01 and AP-LIB-02 and explain why the small numbers matter.
- Look for weaknesses in the data and in the simulator itself, for example closed tickets with no resolution notes.
- Design one extra field or log item that would make diagnosis easier, and weigh it against privacy.

### Assessment questions

1. Give one example each of human-generated and machine-generated data from the scenario.
2. Explain why 36 sampled events may not represent the whole campus.
3. Why is the temperature data of limited use?
4. Describe one risk of relying on AI-generated summaries.
5. A manager wants to replace AP-LIB-02 today. Advise them, using evidence.

## Teacher answers

> **Do not share this section with students.** The figures apply to a freshly reset scenario.

### Ticket figures

| Measure | Value |
| --- | --- |
| Total tickets | 24 |
| Open / In Progress / Closed | 7 / 8 / 9 |
| Active High or Critical priority | 7 |
| By category | Wi-Fi 12, Printing 6, Account 4, Device 2 |
| Wi-Fi tickets in the Library | 9 (7 Open, 2 In Progress; 7 High, 2 Medium) |
| Wi-Fi tickets in East Wing | 3 (2 In Progress, 1 Closed) |

To get the location counts, filter the Ticket queue by category **Wi-Fi**, then search `Library` or `East Wing`.

### Log figures

| Location | Access point | Events | Failed | Failure rate |
| --- | --- | --- | --- | --- |
| Library | AP-LIB-02 | 13 | 10 | 77% |
| Library | AP-LIB-01 | 5 | 2 | 40% |
| **Library total** | | **18** | **12** | **67%** |
| **East Wing total** | AP-EAST-01 | **18** | **3** | **17%** |
| **All** | | **36** | **15** | **42%** |

To count failures, choose a location on the Network logs screen and search `Failed`.

### Model recommendation

> Library users have raised more Wi-Fi tickets than East Wing users (9 against 3), and the sampled logs show a higher failure rate there (12 of 18 against 3 of 18). Two separate sources point the same way, so the Library should be investigated first, starting with AP-LIB-02. This does not show the cause. The logs are a small sample, contain no user or device details and give no reason for each failure. Next I would ask affected users for their device type and error message, check the status and load of AP-LIB-02 and AP-LIB-01, check the authentication server's failure reasons and confirm whether anything changed around 02 November.

Credit any answer that reaches a cautious, evidence-based next step. There is no proven root cause in this scenario, so an answer that names one with certainty has gone too far.

### Evidence sources

| Source | Usefulness | Reasoning |
| --- | --- | --- |
| S2 Authentication events | High | Directly measures connection outcomes, but only a sample |
| S1 Support forms | High | Shows impact and location, but subjective and may contain repeats |
| S4 Occupancy counter | Some | Could indicate demand; daily totals are coarse and cannot show a fault |
| S3 Temperature probe | Low to some | One day only and calibration not confirmed; relevant only if overheating is suspected |
| S5 AI summaries | Low | Summaries of summaries; duplicates and feedback-loop risk |
| S6 Café purchases | None | Not relevant, contains personal data and should not be linked |

S1 and S2 in either order is acceptable if justified. Sources S3 to S6 are descriptions only; the app does not contain their underlying records.

### Assessment question pointers

1. Support form tickets (human); authentication logs, temperature probe or occupancy counter (machine).
2. It is a selection, over four days, with no information about how it was chosen.
3. Eight readings, one day, unconfirmed calibration, and it does not cover the whole complaint period.
4. Repetition mistaken for frequency, lost detail, invented content or a feedback loop. Verify against originals.
5. Do not replace yet. The failure rate justifies investigation, but devices, accounts, settings, capacity and the server have not been ruled out, and East Wing also has some failures.

### A point that sharp students may spot

The log data is artificial. The same times appear for both locations and all events fall between 09:00 and 13:00, while tickets arrive until after 16:00. L001 matches the time and location of T001, but the logs hold no user identifier, so the two cannot be reliably linked. Both observations are good discussion material about veracity and missing data.

## Troubleshooting

| Problem | What to do |
| --- | --- |
| Counts do not match the answers | Reset the scenario on the Data tools screen. |
| "Add resolution notes before resolving or closing a ticket" | Fill in **Resolution / closure evidence**, then save again. |
| "Could not save in this browser" | Check that local storage is allowed and the browser is not full. |
| Restore fails | Use an unedited JSON backup from this app, under 2 MB. CSV files cannot be restored. |
| Work has disappeared | Check it is the same computer, browser, profile and web address. Restore a backup if there is one. |
| Older notes or history are missing from a ticket | The screen reads only the 60 most recent activity entries across all tickets, and shows up to 15 per ticket. Older entries are still included in the JSON backup. |
| Page returns to the Dashboard on refresh | This is expected. Saved data is kept. |

## Technical reference

**Stack:** React 19, Vite 8, JavaScript and plain CSS. No backend.

```text
index.html               Page shell
public/                  Favicon
src/
  main.jsx               Entry point
  App.jsx                Application state, navigation, drawer, modal and messages
  styles.css             Application styles
  cmFloatAd.jsx          Self-contained floating college banner
  components/            Sidebar, top bar, tables, ticket drawer, new ticket form
  pages/                 Dashboard, Tickets, Logs, Evidence, Lab (Data tools)
  data/seedData.js       Starting tickets, logs, evidence and activity
  lib/localDb.js         Storage, validation, CSV export, backup and restore
  lib/helpers.js         Formatting and log counting
```

| Command | Purpose |
| --- | --- |
| `npm run dev` | Start the development server |
| `npm run build` | Build for publishing into `dist/` |
| `npm run preview` | Preview the built version |
| `npm run lint` | Run Oxlint |
| `npm run doctor` | Run react-doctor checks |

### Data storage

The workspace is held in local storage under the key `northstar-service-desk-v1`. If the saved data is missing or unreadable, the app loads the original scenario. Cells in CSV exports that could be read as spreadsheet formulas are prefixed with an apostrophe.

### Changing the scenario

Edit [src/data/seedData.js](src/data/seedData.js). Browsers that already hold saved data keep it until the scenario is reset. If you change the data, also update:

- the wording that quotes 24 tickets, 36 records or the date range (in [src/pages/Lab.jsx](src/pages/Lab.jsx), [src/pages/Logs.jsx](src/pages/Logs.jsx), [src/components/Topbar.jsx](src/components/Topbar.jsx), [src/lib/localDb.js](src/lib/localDb.js) and the evidence entries in the seed data)
- the [teacher answers](#teacher-answers) in this file

Allowed categories, locations, statuses and priorities are defined at the top of [src/lib/localDb.js](src/lib/localDb.js).

## Licence

Released under [Creative Commons Attribution-NonCommercial-ShareAlike 4.0 International (CC BY-NC-SA 4.0)](https://creativecommons.org/licenses/by-nc-sa/4.0/).

In brief: you may use, share and adapt this work if you give credit, do not use it commercially and release any adaptations under the same licence.
