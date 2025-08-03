<div align="center">
  <img src="./src/assets/git-pulse.svg" alt="GitPulse Logo" width="40" height="40" />
  <br/>
  <b>GitPulse</b>
</div>

---

**GitPulse** is a React-based web app that visualizes GitHub user contributions in an interactive heatmap style similar to GitHub’s contribution graph. It fetches real contribution data by username, displays yearly calendars, and allows users to:

- View contribution counts per day
- Select any day to see detailed info
- Download contribution data as JSON
- Export the entire heatmap as a PNG image

---

## Features

- **Username input:** Fetch and display contributions of any GitHub user.
- **Year-wise heatmaps:** Displays contributions separated by year.
- **Interactive cells:** Click on individual days to view exact contribution counts.
- **Download options:** Export raw data as JSON or download the heatmap as a PNG image.
- **Responsive UI:** Built with Tailwind CSS for a clean, responsive, and accessible interface.

---

## Installation

1. Clone the repo.

```bash
git clone https://github.com/PrashDev425/git-pulse.git
```

2. Install dependencies:

```bash
npm install 
```

3. Run your React app as usual.

```bash
npm run dev
```

---

## Usage

- Enter a GitHub username in the input field and click **Fetch**.
- Contributions for that user will load and display in year-separated heatmaps.
- Click any day to see the number of contributions made on that date.
- Use the **Download JSON** button to save raw contribution data.
- Use the **Download PNG** button to save a snapshot image of the heatmap.

---

## Notes

- Data is fetched from [https://github-contributions-api.jogruber.de](https://github-contributions-api.jogruber.de).
- Large heatmaps may take a moment to render and export.
- Ensure your browser supports `html-to-image` for the PNG export to work.

---