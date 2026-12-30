Give every module a collapsible panel just below the title, in the same place as the history panel in Blood Notebook. Leave the question visible when the panel is closed. Opening it reveals a short situation, what someone stands to lose, and a first move the learner can make without knowing Blood. The learner can skip it or reopen it after solving the puzzle.

The following eight panels are proposed learner-facing text. The scenarios are illustrative.

<details>
<summary><strong>1. Digits in a mirror</strong> · Where did the zero on my ticket go?</summary>

A fair gives a prize to anyone whose ticket reads the same forwards and backwards. A visitor presents `0110`. The program converts the ticket to the number `110`, reverses it to `11` and refuses the prize.

The arithmetic works. The ticket checker has lost a digit before it even begins the puzzle. The same thing can happen when a spreadsheet reads a column of product codes as numbers.

**Try it on paper.** Write `0110` and `110` on separate slips. Which ticket wins? What should the program keep when it reads each one?

</details>

<details>
<summary><strong>2. The return trip</strong> · Did the station lift break down once or twice?</summary>

A lift reports its status once a minute. Yesterday’s log reads `working, broken, broken, working, broken`. The maintenance report lists two states, working and broken. The technician needs to know how many times the lift broke down.

A summary can contain every distinct word in the log and still hide a second breakdown.

**Try it on paper.** Underline the reports that should start a new repair ticket. Then decide what else to keep if the technician asks how long the lift was out of service.

</details>

<details>
<summary><strong>3. Two sixes</strong> · Can a sorted report still lose a sale?</summary>

Two checkout counters send the café their sales, sorted by amount. Each counter sold one six-dollar lunch. The merged report looks perfectly sorted, yet the till holds six dollars more than the report says.

The owner needs every sale to balance the books. The person printing the menu needs a list of distinct prices. The same two rows can serve both people.

**Try it on paper.** Give each lunch a receipt number. What should each person see when the two prices tie?

</details>

<details>
<summary><strong>4. The tree with two answers</strong> · Which settings file did I just change?</summary>

A project has two files called `settings.json`. One sits under `practice/` and the other under `live/`. A search tool says “Found it” and opens the first match. Reordering the folders changes which file opens.

Sometimes a search owes you a location. Sometimes it owes you a warning that more than one answer exists.

**Try it on paper.** Draw the two branches. Swap their order. What should the tool display before it lets you edit a file?

</details>

<details>
<summary><strong>5. The same question twice</strong> · Why does a small committee create so much work?</summary>

A club wants to know how many ten-person committees it can form from 20 volunteers. A program considers two possibilities for each person, include them or leave them out. Along different paths it keeps asking exactly the same smaller questions.

The recursive program makes 369,511 calls to count 184,756 committees. If it remembers each answer, it needs to compute just 120 distinct cases, including the stopping cases. Both versions count the same committees.

**Try it on paper.** Choose two people from five. Compare “include Ana, skip Bo” with “skip Ana, include Bo.” How many people are left to choose from, and how many seats are still open?

</details>

<details>
<summary><strong>6. The vanishing maximum</strong> · Is the website still slow?</summary>

A support dashboard shows the slowest of the last three page loads. The latest four took `9, 1, 2, 3` seconds. The dashboard still says nine seconds, so a colleague keeps investigating an incident that may have passed.

Remembering the biggest value ever seen works for a record book. A live display also needs to know when a value has expired.

**Try it on paper.** Cover the oldest reading. Which number should the support team see now? Which number belongs in the all-day report?

</details>

<details>
<summary><strong>7. A grid with no last column</strong> · How can a million tests miss a tiny bug?</summary>

A test generator tries pairs of text lengths. It starts with an empty first field and tries a second field of length 0, 1, 2, and so on. Imagine the program fails when both fields contain a single character.

If the generator has no upper limit on the second length, it can run all night without ever trying that tiny example. The order of the tests determines which bugs have a chance to appear.

**Try it on paper.** Put a dot at `(1, 1)`. Starting at `(0, 0)`, draw a route that reaches the dot early and still makes room for arbitrarily large pairs.

</details>

<details>
<summary><strong>8. The last seat</strong> · How did two passengers get seat 12A?</summary>

Two booking clerks see one seat available. Each checks the seat, issues a confirmation and marks it taken. The final screen says “Sold,” exactly as expected. Two passengers arrive with valid-looking tickets.

A check of the final seat count can miss what happened along the way. A booking system also has to keep the promises it has already made if the service restarts.

**Try it on paper.** Give each clerk three cards labelled Check, Confirm and Mark taken. Keep each clerk’s cards in order. Can you arrange all six cards so both clerks see a free seat?

</details>
