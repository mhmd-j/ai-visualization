# AI Visualizations

Interactive, blog-style explainers for modern ML concepts — built with React + Vite, deployed on GitHub Pages.

🌐 **Live site:** `https://mhmd-j.github.io/ai-visualization/`

---

## Project Structure

```
ai-visualizations/
├── index.html                  # HTML entry point
├── vite.config.js              # Vite config (sets base path for GitHub Pages)
├── package.json
├── .gitignore
└── src/
    ├── main.jsx                # React root
    ├── Gallery.jsx             # Blog gallery shell
    └── visualizations/
        ├── ViTVisualizer.jsx   # Vision Transformer explainer
        └── ...                 # Add more here
```

---

## Local Development

```bash
# 1. Install dependencies
npm install

# 2. Start dev server
npm run dev
# → Opens at http://localhost:5173/ai-visualizations/
```

---

## Deploy to GitHub Pages

### First-time setup

```bash
# 1. Create a new repo on GitHub named: ai-visualizations
#    (or any name — just update vite.config.js base to match)

# 2. Initialize git in this folder
git init
git add .
git commit -m "Initial commit"

# 3. Connect to your GitHub repo
git remote add origin https://github.com/mhmd-j/ai-visualizations.git
git branch -M main
git push -u origin main

# 4. Deploy to GitHub Pages
npm run deploy
# This builds the app and pushes the dist/ folder to a gh-pages branch
```

### After first deploy

```bash
# In your GitHub repo → Settings → Pages
# Set source to: Deploy from branch → gh-pages → / (root)
# Your site will be live at:
# https://<your-username>.github.io/ai-visualizations/
```

### Subsequent deployments

```bash
# After making changes:
git add .
git commit -m "Add new visualization"
git push

npm run deploy   # Re-deploys to GitHub Pages
```

---

## Adding a New Visualization

### Step 1 — Create your component

Create `src/visualizations/MyNewViz.jsx`:

```jsx
export default function MyNewViz() {
  return (
    <div>
      {/* Your interactive visualization here */}
    </div>
  );
}
```

### Step 2 — Register it in Gallery.jsx

Open `src/Gallery.jsx` and add an entry to the `VISUALIZATIONS` array:

```js
import MyNewViz from './visualizations/MyNewViz.jsx';

const VISUALIZATIONS = [
  // ... existing entries ...
  {
    id: "my-new-viz",
    title: "My New Visualization",
    subtitle: "A one-line description",
    tags: ["Tag1", "Tag2"],
    difficulty: "Beginner",        // Beginner | Intermediate | Advanced
    readTime: "5 min",
    published: "2025",
    description: "A longer paragraph explaining what this covers...",
    keyInsights: [
      "First key concept",
      "Second key concept",
      "Third key concept",
      "Fourth key concept",
    ],
    component: MyNewViz,
    accentColor: "#6af7c8",        // Pick any hex color
  },
];
```

That's it — the gallery card and full post layout are generated automatically.

---

## Tech Stack


| Tool         | Purpose                    |
| ------------ | -------------------------- |
| React 18     | UI components              |
| Vite 5       | Build tool & dev server    |
| gh-pages     | GitHub Pages deployment    |
| Google Fonts | Playfair Display + DM Mono |


No CSS frameworks, no external UI libraries — just React + inline styles for full portability.