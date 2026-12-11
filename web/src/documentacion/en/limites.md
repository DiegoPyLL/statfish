# Privacy and limits

## What happens to your code

- **Claude Code reads it,** just as in any other task of your session, under the terms of your account.
- **The engine runs on your machine,** in Python and without network. It sends no telemetry.
- **The renderer opens the address you give it** with a local browser. If you point it at a public server, that server will see the visits.
- **The check does not leave your machine.** It accepts only local addresses and blocks the submissions that the script does not simulate, so as not to send real forms.
- **It may consult public sources,** such as StatCounter or the INE, when a figure is missing. It keeps a copy in the run.

## What it writes and what it does not

- It writes only in the run folder, `statfish/<fecha>-<nombre>/`. It does not touch your product’s code.
- It does not create issues, commits or pull requests without your confirmation. Nor does it install Playwright or start a server without asking.
- The run keeps excerpts of your code and, with rendering, screenshots of your product. Keep that in mind before sharing it.

## Personal data

The simulated people are invented, and their names come from a list. Statfish needs no data about your users, and calibration accepts only aggregate counts.

## What Statfish does not do

- **It does not forecast.** Without data, the absolute levels depend on assumptions. It serves to rank frictions and compare fixes.
- **Word of mouth is a simple model.** With `[contagio]`, each person can tell their experience to those who arrive later, and the report says how much that changes. It does not simulate real conversations or networks, and how much is told and how much it convinces are assumptions with a range.
- **It runs your product only if you allow it.** The renderer opens screens and the check replays the flows of a script. An error that only appears under other conditions may be left out.
- **It does not replace talking to people.** It tells you where to look first.
- **It does not find everything.** The code is read by a language model, which can miss a rule. A search with fixed rules marks where to look, but it does not reach everything either. What it does report carries its citation, so that you can check it.
