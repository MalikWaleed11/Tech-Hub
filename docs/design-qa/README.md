# Design QA

Every key screen, captured at phone width (390 px) and laptop width (1366 px), in light and dark, in
English and Arabic. Each round was reviewed screen by screen, the problems were fixed, and the next round
was captured from a fresh production build.

- `round-1/` is **before** (the full set).
- `round-2/` holds only the three screens round 2 was about.
- `round-3/` is **after** that first loop (the full set), and **before** the redesign below.
- `round-4/` is the **redesign**, in the look of the reference template (the full set).

To capture a new round yourself, start the app (`pnpm build && pnpm start`), then run:

```bash
node scripts/design-qa.mjs docs/design-qa/round-4
```

File names are `<screen>-<width>-<theme>.jpg`. The screens are: home, home in Arabic, the four order steps
(website, extras, your details, extras in Arabic), the client status page and the privacy page.

> In full-page captures on phones, the "Start your order" bar appears part-way down the hero. That is how
> the capture tool handles fixed elements. On a real phone the bar stays hidden until you scroll past the
> hero (checked with a script on a normal 390 × 844 screen).

## Round 1 → round 2

| Screen                      | Problem                                                                                                                                           | Fix                                                                                                                     |
| --------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------- |
| Home, work cards            | The "Restaurant" and "Concept" labels shared a row with the title, so titles broke badly ("Ember / & Salt") and "Clinic" collided with its badge. | The labels get their own row above a full-width title.                                                                  |
| Home, free mockup (desktop) | The heading ran to four lines in a narrow column and overpowered the form.                                                                        | One size smaller, with a width that breaks into balanced lines.                                                         |
| Home, FAQ (desktop)         | The left column was empty below the heading.                                                                                                      | A short "can't find your question?" line with the reply time and a "Message me on Discord" button.                      |
| Prices in Arabic            | Prices read "$US 400": in right-to-left text the "$" drifted away from "US".                                                                      | Money formatting keeps "US$" in one piece in Arabic (a unit test covers it).                                            |
| Arabic copy                 | Day counts used one form for every number ("خلال 2 يوم", "10 يومًا").                                                                               | Proper Arabic plurals: يومين, 10 أيام, 14 يومًا.                                                                         |
| Copy (voice)                | "If you like it, we talk price" and the process step "We talk" broke the first-person voice.                                                      | "If you like it, I'll give you a fixed price." The step is now "A quick chat".                                          |
| Status page (phone)         | The six-step tracker wrapped into two rows of three, and the connecting line ran off the edge.                                                    | One row of numbered steps, with "Step 1 of 6: Received" underneath. All six names are still read out to screen readers. |

## Round 2 → round 3

| Screen                 | Problem                                                                                                                     | Fix                                                                           |
| ---------------------- | --------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------- |
| Home, prices (desktop) | A three-line description ("Website redesign") pushed its price lower than the cards next to it.                             | Descriptions reserve three lines on wide screens, so the prices line up.      |
| Home hero in Arabic    | The sample-site scene was mirrored, so the phone covered the sample's headline and cut words in half.                       | The scene keeps its English layout in Arabic (the sample site is in English). |
| Home hero (phone)      | The "Concept" label at the end of the browser bar sat under the phone, so on phones nothing showed the scene was a concept. | The label sits beside the window dots, where it is always visible.            |

## Looked at and left as they are

- **Status message box (phone):** the text stops short of the right edge. That is the browser's
  "pretty" line breaking, which avoids leaving one word on the last line. It reads better as it is.
- **Price tabs (phone):** "Start small 3" wraps onto two lines inside each tab. Every tab still lines up,
  and shortening the names would make them less clear.
- **Featured price card:** its "Most businesses" badge puts its price slightly lower than the others.
  This is intentional, since it is the card meant to stand out.

## Round 4: redesign in the reference template's look

The whole product was restyled using the supplied template (`drminasamuel-main`) as the design reference,
taking its look rather than its content.

| Area                                                | Before                                                        | After                                                                                                                                                                                                                                   |
| --------------------------------------------------- | ------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Palette                                             | White page, dark header, hero and process bands, blue buttons | Warm paper page, white cards with hairline borders, ink (near-black) pill buttons; the Tech-Hub Launch blue stays for links and highlights                                                                                              |
| Type                                                | Archivo bold headings, Inter text                             | IBM Plex Sans Light headings, Inter Tight text, IBM Plex Mono labels and numbers; IBM Plex Sans Arabic for Arabic, so both languages share one family                                                                                   |
| Header                                              | Solid dark bar                                                | See-through at the top, frosted with a hairline and a thin flowing gradient line once you scroll; numbered nav links that roll on hover                                                                                                 |
| Hero                                                | Dark band, bold headline                                      | Two-line light headline whose words blur into focus; figures from the site's own settings (lowest price, mockup turnaround, reply time); the concept scene over a slowly turning colour field                                           |
| New                                                 |                                                               | Two-row strip of business types and features; About with "how every project runs" and "at a glance" cards; a "Why Tech-Hub Launch" grid with one ink feature card; a closing call to action on a hairline grid; a large footer wordmark |
| Cards                                               | Square-ish cards with shadows                                 | 16 px radius, hairline borders, a soft light that follows the pointer; numbered mono labels                                                                                                                                             |
| Prices                                              | Bold prices, check-mark lists                                 | Light prices, dot lists, small uppercase tracked buttons                                                                                                                                                                                |
| Order flow, status page, admin, emails, share image | Old palette and bold headings                                 | Same new tokens and light headings throughout                                                                                                                                                                                           |
| Copy                                                |                                                               | Rewritten in English and Arabic: sharper, still first person, every claim backed by what the system does                                                                                                                                |

Problems found while checking the redesign, all fixed before these screenshots:

- The hero headline wrapped onto four lines: it now spans the full width on two.
- The hero figures overlapped in Arabic: each figure now stays on one line and the row wraps.
- The phone mock-up had a very thick bezel: its sizes were measured against the screen instead of the phone.
- The "Most businesses" badge overlapped the card title: it now has its own row.
- Section titles faded up from 15% opacity, which failed contrast checks before they scrolled in: they now only blur into focus.
- Two greys and the success green were just under 4.5:1 contrast in places: all are now at least 5:1.
- On a slow machine a headline word could become visible late while still blurred, and Chrome measured it with
  its blur halo as the page's largest paint, so Lighthouse put the Arabic home page at 4–8 s. The words now start
  faint and soft rather than invisible, so they count at the first paint.
- The "Menu" label sat against the top edge of the full-screen phone menu: it is now centred in its row.

Left out on purpose: the template's smooth-scroll library, custom cursor and hidden scrollbar (they cost speed
and accessibility), and its floating form labels (labels stay above fields, as the original brief asked).
