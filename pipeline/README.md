# Philadelphia Housing Pipeline

An interactive site about Philadelphia housing projects of 50 or more units since January 2024, built for investors. It has an overview and three views.

| Link | View | Question |
| --- | --- | --- |
| `#overview` | Overview | What does the data show? |
| `#mint` | The Mint | How much of this supply would you bank on? |
| `#board` | The Big Board | What is arriving, and when? |
| `#flip` | Flip City | Where is the growth going? |

Some links open a view on one answer, such as `#mint-underway`, `#mint-strict`, `#board-2028`, `#board-gone` and `#flip-proposed`.

## Put it on GitHub Pages

1. Create a repository and upload everything in this folder, keeping the folders as they are.
2. In the repository, open Settings, then Pages.
3. Under "Build and deployment", choose "Deploy from a branch", then your main branch and "/ (root)". Save.

There is nothing to build. You can also open `index.html` directly on a computer.

## Update the data

The site holds a copy of the master list, so changes to the Sheet do not reach it on their own.

1. Download the Sheet as an .xlsx file.
2. Run `pip install openpyxl`, then `python3 tools/build_data.py path/to/sheet.xlsx`.
3. Upload the new `js/data.js`.

The script stops if its totals do not match the Totals tab. It keeps source links in `tools/links.json`, so add links there for new projects. A new project also needs a position in `js/geo.js` (`[project id, x, y]`, in miles) before it stands on the Flip City model. Ids follow the row order of the Sheet, so add new rows at the bottom, or update `geo.js` to match.

Change the date in `tools/build_data.py` (`asOf`) when you update.

## What the site adds to the Sheet

Four readings of the Sheet's own notes, all in `tools/build_data.py`:

- the year each project finished, or is expected to
- whether a building permit is on file for "Permitted or financed" projects
- whether the unit count is still in question
- the neighborhood of each stalled plan, placed by its address

## Credits

Neighborhood shapes from OpenDataPhilly's philadelphia-neighborhoods file. Three.js 0.147.0 (MIT). Archivo, Jost and Marcellus (SIL Open Font License).
