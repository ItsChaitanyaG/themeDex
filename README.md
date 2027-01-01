# ThemeDex

> Beginner-friendly installation guides for Linux customization projects, generated from the repository itself.

Paste a public GitHub URL for dotfiles, themes, icons, cursors or shell configs. ThemeDex reads the README and setup scripts, then writes a guide covering requirements, installation steps and common issues.

## How it works

1. The backend checks MongoDB for a guide generated in the last 7 days.
2. If there is none, it fetches the README and file tree from GitHub.
3. It fetches up to 5 shell scripts named in the README. If none are found, it looks for `install*.sh`, `setup*.sh` or `bootstrap*.sh`.
4. The README and scripts are sent to an LLM (`openai/gpt-oss-120b` on Groq).
5. The guide is saved and shown to the user.

## Tech stack

- **Frontend:** React, Vite, Tailwind CSS, React Markdown
- **Backend:** Node.js, Express, MongoDB (Mongoose), Groq API, GitHub REST API

## Getting started

You need Node.js 20.19 or later (22.12 or later on Node 22), a MongoDB database, a [Groq API key](https://console.groq.com) and a GitHub token with read-only access to public repositories.

```bash
git clone https://github.com/ItsChaitanyaG/themeDex.git
cd themeDex
```

### Backend

Create `backend/.env`:

```env
PORT=5000
MONGODB_URI=your_mongodb_connection_string
CORS_ORIGIN=http://localhost:5173
GROQ_API_KEY=your_groq_api_key
GITHUB_TOKEN=your_github_token
```

`MONGODB_URI` must not end with `/` or include a query string, because the database name is appended to it.

```bash
cd backend
npm install
npm run dev
```

### Frontend

Create `frontend/.env`:

```env
VITE_BACKEND_API_URL=http://localhost:5000/api/v1
```

In a second terminal, from the project root:

```bash
cd frontend
npm install
npm run dev
```

Open http://localhost:5173.

## API

`POST /api/v1/themes/generateGuide`

```json
{ "githubUrl": "https://github.com/user/repository" }
```

The guide is returned as Markdown in the `data` field. Each IP is limited to 25 requests per 15 minutes.

## Project structure

```text
themeDex/
├── backend/         Express API
├── frontend/        React app
└── repo-analyzer/   Python prototype, not used by the backend
```

## Limitations

- Only public GitHub repositories are supported.
- Only `.sh` installers are analyzed.
- Very large READMEs or scripts may exceed the model's limits.
- Cached guides can be up to 7 days behind the repository.

## Disclaimer

Guides are AI-generated and may be wrong. Warnings about harmful commands are not a security check. Review any script before running it.
