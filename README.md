# Medical Study Atlas

A lecture library for medical students at **Al-Warith** (default) and **Al-Ameed** (2nd and 3rd stage) colleges of medicine. Each lecture has its original PDF plus study material: an Exam Night Review summary, an English/Arabic bilingual PDF, flashcards and a multiple-choice exam. It also includes a 3D body explorer.

Live site: [medical-study-atlas.vercel.app](https://medical-study-atlas.vercel.app)

## Tech Stack

- **Framework:** Next.js 15 (App Router), React 19, TypeScript
- **Styling:** Tailwind CSS
- **3D:** three.js with React Three Fiber and drei
- **Backend:** Supabase (Auth, Postgres, private Storage bucket)
- **Markdown:** marked (summaries are rendered at build time)
- **Deployment:** Vercel (with Vercel Analytics and Speed Insights)

## Getting Started

Requires Node.js 20 or later and pnpm (a `pnpm-lock.yaml` is committed).

```bash
git clone https://github.com/hakery56-lgtm/-medical-study-atlas.git
cd -medical-study-atlas
pnpm install
cp .env.example .env.local   # then fill in the values
pnpm dev
```

Open [http://localhost:3000](http://localhost:3000).

### Scripts

- `pnpm dev` starts the development server
- `pnpm build` builds for production
- `pnpm start` runs the production build
- `pnpm lint` runs ESLint

### Environment Variables

```env
NEXT_PUBLIC_SUPABASE_URL=your_supabase_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
SUPABASE_SERVICE_ROLE_KEY=your_service_role_key   # server only: signs file URLs and redeems access codes
```

## Project Structure

```
├── app/                 # Next.js App Router pages and API routes
│   ├── api/file/        # hands out short-lived signed URLs for files in the private bucket
│   ├── summary/[id]/    # renders content/summaries/<id>.md
│   ├── anatomy/         # 3D body explorer
│   └── login, signup, redeem, terms, cookies, view
├── components/          # UI (lecture list and detail, PDF viewer, quiz and flashcard modals, …)
├── content/summaries/   # one Markdown Exam Night Review per lecture
├── data/
│   ├── subjects.ts      # every unit and lecture (title, topic, file, bilingual and summary links)
│   ├── flashcards.ts    # flashcard decks keyed by lecture topic
│   └── quizzes.ts       # exam questions keyed by lecture topic
├── lib/                 # Supabase clients, free-access switch and helpers
├── public/
│   ├── lectures/        # lecture PDFs committed to the repo
│   └── bilingual/       # EN/AR bilingual PDFs
├── scripts/             # anatomy model tooling
├── supabase/migrations/ # database schema
└── middleware.ts        # login and access-code gate
```

## Adding Lectures

Content is added in numbered batches (one `feat/batchNN` branch and pull request each). For each lecture:

1. Upload the original PDF to the private `resources` bucket (link it with `storageUrl()`), or commit it to `public/lectures/` (link it with `lectureUrl()`).
2. Add an entry to `data/subjects.ts` with a unique `topic`.
3. Add the summary as `content/summaries/<slug>.md` and set `summary_url: "/summary/<slug>"`.
4. Add the bilingual PDF to `public/bilingual/` and set `bilingual_url`.
5. Add a flashcard deck to `data/flashcards.ts` and exam questions to `data/quizzes.ts` under the same `topic` key.

## Access

Students create an account and redeem a one-time access code for 30 days of access; see [AUTH_DOCS.md](AUTH_DOCS.md). Login is switched off for everyone until 1 January 2027, midnight Baghdad time (`lib/free-access.ts`), after which the gate turns back on by itself.

## License

This project is licensed under the MIT License.
