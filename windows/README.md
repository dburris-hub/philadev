# 30,826 windows

An interactive view of Philadelphia's new housing. See the whole city on one screen, or walk one neighborhood at a time. Each building is a project of 50 or more homes, and each window is one home. It covers January 2024 through December 2026.

## Put it on GitHub Pages

1. Create a repository and upload `index.html` and this file to its top level.
2. Open **Settings**, then **Pages**.
3. Under **Build and deployment**, choose **Deploy from a branch**, then pick `main` and `/ (root)`. Save.
4. After a minute or two the site is at `https://YOUR-USERNAME.github.io/REPOSITORY-NAME/`.

There is nothing to install or build. The page, its data and its fonts are all in `index.html`.

## Update the data

The data is in `index.html`, inside `<script type="application/json" id="data">`, with one project per line. Totals, charts and the scale are worked out from it when the page loads. If the overall total changes, also update "30,826" in the page title, the link preview and this file. If the data date changes, update the "Data as of" line near the end of the page.

| Key | Meaning |
|---|---|
| `n`, `u`, `s` | Name, number of homes, status |
| `f` | Flag, if the project may change or not go ahead |
| `h`, `h2` | Main neighborhood, second neighborhood for border projects |
| `y` | Year finished, for completed projects |
| `w`, `d`, `t`, `b`, `a` | Completion, developer, type, bedrooms, affordable homes |
| `c`, `q`, `p`, `src` | Confidence, what still needs checking, permit activity, sources |
| `g` | Kinds used by the filter |

Every project needs a neighborhood. If you add a new neighborhood, also place it in the `WIDE` and `SLIM` lists in the script, which set where neighborhoods sit in the whole-city view. Until then it appears in the bottom row.

`null` means the detail was not found. The page shows "Not found" and never estimates.

## Link to one project

Open a project and copy the address. It ends in something like `#p-the-wanamaker-622`.

## Credits

Data compiled from City of Philadelphia permit files, news coverage, developers and public filings, as of December 22, 2026. The fonts, Holtwood One SC and Libre Franklin, are under the SIL Open Font License.
