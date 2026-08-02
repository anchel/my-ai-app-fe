# AGENTS.md (General Instructions & Context)

## Environment Variables

Whenever you modify a `.env` file (e.g., adding, removing, or changing configuration keys), you MUST synchronously update the corresponding `.env.example` file to reflect these structural changes.

- Do not include sensitive production secrets in `.env.example`.
- Use descriptive placeholder values instead.
