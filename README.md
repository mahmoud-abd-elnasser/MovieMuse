# MovieMuse - https://movie-muse-16j9.vercel.app/

MovieMuse is a responsive movie discovery interface built with React and Vite. It loads popular movies from The Movie Database (TMDB), supports debounced movie search, and tracks successful searches with Appwrite so that popular searches can be shown as trending movies.

## Features

- Discover popular movies in a responsive card grid
- Search movies by title with a 1-second debounce
- View movie ratings, release years, languages, and posters
- Show the five most-searched movies as trending
- Display loading, API error, and empty-result states
- Use Appwrite Database to persist search counts

## Tech Stack

- React 19
- Vite 8
- Tailwind CSS 4
- react-use
- TMDB REST API
- Appwrite Database
- ESLint

## Project Structure

```text
MovieMuse/
├── public/
│   ├── hero-bg.png
│   ├── hero.png
│   ├── logo.png
│   ├── no-movie.png
│   ├── search.svg
│   └── star.svg
├── src/
│   ├── assets/
│   ├── components/
│   │   ├── MovieCard.jsx
│   │   ├── Search.jsx
│   │   └── Spinner.jsx
│   ├── App.jsx
│   ├── appwrite.js
│   ├── index.css
│   └── main.jsx
├── index.html
├── package.json
└── vite.config.js
```

## Prerequisites

- Node.js 20 or newer
- npm
- A TMDB account and API read access token
- An Appwrite project and database collection

## Environment Variables

Create a `.env.local` file in the project root:

```env
VITE_TMDB_API_URL=https://api.themoviedb.org/3
VITE_TMDB_API_KEY=your_tmdb_api_read_access_token

VITE_APPWRITE_API_ENDPOINT=https://cloud.appwrite.io/v1
VITE_APPWRITE_PROJECT_ID=your_appwrite_project_id
VITE_APPWRITE_DATABASE_ID=your_appwrite_database_id
VITE_APPWRITE_COLLECTION_ID=your_appwrite_collection_id
```

All variables exposed to browser code must use the `VITE_` prefix. Do not commit real API keys or credentials.

## Appwrite Setup

Create an Appwrite database and collection, then add a document for each searched movie.

The collection used by `src/appwrite.js` requires these attributes:

| Attribute | Type | Purpose |
| --- | --- | --- |
| `searchTerm` | String | The text submitted by the user |
| `count` | Integer | Number of times the movie appeared as a search result |
| `movie_id` | Integer | TMDB movie ID |
| `poster_url` | String or URL | Full TMDB poster URL |

Configure collection permissions so the application can:

- Create documents
- Read documents
- Update documents

For a public demo, Appwrite permissions can be granted to `Any`; for production, use authentication and stricter document permissions.

## Installation

```powershell
npm install
npm run dev
```

Vite prints the local development URL in the terminal, typically `http://localhost:5173`.

## Available Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Start the Vite development server |
| `npm run build` | Create an optimized production build in `dist/` |
| `npm run preview` | Preview the production build locally |
| `npm run lint` | Run ESLint across the project |

## Application Flow

1. `src/main.jsx` mounts `App` into the HTML root element.
2. `App.jsx` loads popular movies from TMDB when the debounced search term is empty.
3. Typing in `Search` updates `searchTerm`; `react-use` waits 1 second before applying the debounced term.
4. A debounced search calls the TMDB `/search/movie` endpoint.
5. When a search returns results, `updateSearchCount` creates or increments an Appwrite document for the first result.
6. `getTrendingMovies` retrieves up to five documents ordered by descending `count`.
7. `MovieCard` renders the poster, title, rating, language, and release year.

## API Requests

Popular movies:

```text
GET /discover/movie?sort_by=popularity.desc
```

Movie search:

```text
GET /search/movie?query=<search-term>
```

Both TMDB requests use a Bearer token from `VITE_TMDB_API_KEY`.

## Development Notes

- Tailwind CSS is integrated through `@tailwindcss/vite`.
- Most styles are declared in `src/index.css` using Tailwind layers and custom utilities.
- Static images and icons used directly by browser paths are stored in `public/`.
- Missing movie posters fall back to `/no-movie.png`.
- Search and network failures are displayed in the All Movies section.

