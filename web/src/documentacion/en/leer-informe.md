# Read the report

The examples in this section come from Taller Brisa, a test site. The figures are illustrative and do not come from a real case.

## Where to start

1. **Reading.** Answers your question in prose, with the main point first.
2. **Goals.** How many people achieve what they came to do, in total and by profile.
3. **Findings and rules.** Which friction in the code weighs the most, with its citation.
4. **What changes if it is fixed.** The effect of each fix on the same population.
5. **Which assumption is worth measuring.** The piece of data that would move the result the most if you had it.

The rest of the report shows where everything came from: the profiles, the screens, the coherence, the coverage and the evidence. The coherence section says whether three reviewers read the people and how many flags they left. If it says “without a coherence review”, nobody checked whether the combinations of people make sense.

## The four ways to end

Each person is classified by their own goal, not by whether they clicked something.

| Category | What it means | In the example, out of 100 |
|---|---|---|
| Reaches their goal | Got there by the path the product intended | 47.2 (from 29.8 to 67.8) |
| Reaches it by another path | Got there another way, such as WhatsApp instead of the form | 12.8 (from 4.8 to 21.7) |
| Ends up at another goal | Asked for something other than what they were after | 3.2 (from 0.7 to 6.2) |
| Achieves nothing | Left, because of the code or by their own choice | 36.7 (from 24.8 to 51.1) |

## What an interval says

Each figure carries the range it falls in when all the assumptions are drawn at once. In the report it goes from the 5th to the 95th percentile: in 9 out of every 10 draws, the result landed inside it.

- **A wide interval** says that the figure depends on assumptions the code cannot confirm. Do not use it as a level.
- **Two overlapping intervals** do not prove a difference. To know which friction weighs the most, look at the robustness of the order.

## Frictions and loss

A friction is a rule in your code that can make someone leave or slow down. The report says how many people are lost to each one, out of every 1,000 who arrive. The loss on a path is assigned to the last friction it had.

**The robustness of the order** says in what share of the draws each friction comes first. In the example, two compete for first place with 52% and 46%: it is best to treat them as a tie. If one comes first in 95% of them, the order is firm.

## What changes if it is fixed

Each hypothesis changes a single thing in the model and measures it on the same population, so the difference is due to the fix alone.

Look at two columns: how much the loss drops and how much success rises. They do not always match. Some people stop running into a friction and still leave, for reasons that are not in the code.

## Which assumption is worth measuring

The sensitivity analysis (Morris method) sweeps each assumption from one end of its range to the other. The `μ*` column says how many points it moves the result. The first on the list is the real piece of data most worth getting, and [calibrating](calibrar.md) brings it in.

## Opinion and contagion

It appears only if the run declares `[contagio]`. It compares each metric without word of mouth and after several rounds, with its interval. If the interval of the difference crosses zero, the model does not know whether word of mouth helps or hurts.

The table “What people tell against it” ranks the frictions by how many people they turn against the product, and says how often each one comes first in the draws. At the end, a line compares the formula with a simulation of people one by one. If it goes past 3 standard errors, do not use those figures.

## The profiles

A profile groups people who experience the product in a similar way. Its card shows the most representative combination of gender, age, socioeconomic status, technology level, location, goal, need, device and screen. It is always a person who exists in the simulated population, not an average.

The mass of a profile is the share of the population it represents. A profile with bad luck and little mass can matter less than an average one with a lot.

## The spreadsheets and the drafts

- `salida/perfiles.csv` has one profile per row and `salida/usuarios.csv`, one person per row. They open in any spreadsheet.
- In `usuarios.csv`, the rows of type `cobertura` are deliberately unusual people, to test uncommon combinations. Do not average them with the rest without using their `peso` column.
- `salida/issues/` has one draft per finding, ready to become an issue. Next to them, `issues.json` gives the labels each issue is created with. Nothing is published without your confirmation.

Each column and each marker are in [Report and markers](../../../plugins/statfish/referencias/informe.md).
