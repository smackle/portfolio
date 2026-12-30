# Subham Kumar, portfolio

A static site with no build step. Open `index.html` in a browser.

- `index.html`: the main page and the projects page; copy an `<article class="project">` block to add a project
- `projects.html`: only forwards old links to the projects page; safe to delete
- `css/style.css`: colours are at the top
- `js/main.js`: opens sections and slides the bars left; runs the drop-down menus and copies the email address
- `assets/`: photos, icon and the Inter font (SIL Open Font License)

The address bar stays the same whatever is open. To link someone to one part, use
`index.html#projects`, `#experience`, `#skills`, `#certifications` or `#education`.

To host it, push this folder to a GitHub repository and turn on Pages.
Then change `og:image` in `index.html` to the photo's full URL.
