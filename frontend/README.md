# HireIQ frontend

React 19 + Vite, React Router v7, Zustand, Axios + React Query, Tailwind CSS v4, react-markdown.
Aligned with the HireIQ backend routes (`/api/auth`, `/api/jobs`, `/api/users`, `/api/company`, `/api/ai`).

## Run

```bash
npm install
cp .env.example .env     # VITE_API_URL=http://localhost:5001
npm run dev              # http://localhost:5173 (already allowed by the backend CORS list)
```

## Backend contract this frontend uses

| Area | Calls |
| --- | --- |
| Session | `POST /auth/register` and `/auth/login` set the cookie, then `GET /users/profile` loads the full user (`_id`, skills, resumeUrl, savedJobs) |
| Jobs | `GET /jobs`, `GET /jobs/:id` (applicants populated), `POST/PUT/DELETE /jobs`, `POST /jobs/:id/apply`, `PATCH /jobs/:id/applications/:appId` |
| Saved jobs | `POST /users/saved/:jobId` to save, `DELETE` to unsave |
| Applications | `GET /users/applications` (jobseeker) |
| Profile | `PUT /users/profile` (multipart: `name`, `skills` as JSON string; jobseekers only), `POST /users/resume` (field `resume`) |
| Company | `GET /company` (filtered to the recruiter's own), `POST /company { name, about }`, `GET /company/:id` |
| AI | `GET /ai/recommendations`, `POST /ai/summarize/:id`, `POST /ai/chat { messages, jobId }`, `GET /ai/skill-gap/:id` |

Streaming: the backend writes raw tokens as `data: <token>\n\n` and tokens can contain newlines, so `src/api/stream.js`
treats `\n\ndata:` as the event boundary instead of using a standard SSE parser. `data: [DONE]` ends the stream and
`data: Error: ...` is shown as an error.

## Notes

- Only jobseekers can edit their profile (backend `authorize("jobseeker")`), so recruiters see a read-only profile.
- Recommendations only return jobs with similarity ≥ 0.70, so a short or empty list is normal.
- Recruiters need a company before posting (jobs require `company`).
