# AI Development Prompts

This document outlines the AI-assisted development process for the `cf_ai_webperf_assistant`. The project was built iteratively, starting from core infrastructure and moving towards UI polish and advanced features.

## Phase 1: Infrastructure & Core Logic
**Objective:** Establish the Cloudflare Workers environment with Durable Objects and AI bindings.

> "Create a Cloudflare Workers project using TypeScript. It needs to:
> 1. Accept a URL via POST /api/analyze.
> 2. Fetch the URL and extract basic metrics (status, size, script count).
> 3. Use Workers AI (Llama 3.3) to generate a performance summary.
> 4. Store the history in a Durable Object so users can see their recent analyses.
> 5. Serve a simple HTML frontend to interact with the API."

## Phase 2: Interactive Features (Chat & Memory)
**Objective:** Enable follow-up conversations using the context stored in Durable Objects.

> "Extend the Analysis Results panel with a small chat UI that lets the user ask follow-up questions about the last analysis. Add a `/api/followup` endpoint that reuses the stored snapshot and AI summary from the Durable Object as context for Workers AI to answer those questions."

## Phase 3: UI/UX Refinement
**Objective:** Improve the visual layout and fix usability issues.

**Layout & Styling:**
> "Redesign the layout to be cleaner. Remove the purple gradient background and the card container. Make the content width larger (1600px) and place it directly on a white background for a more professional tool look."

**Responsive Design:**
> "The chat box height is stretching the page infinitely. Please use a `ResizeObserver` in the frontend code to sync the chat card's height with the results column so they are always aligned."

**Data Presentation:**
> "The history list shows raw Markdown (asterisks and links). Please write a robust Regex function in the frontend to strip all Markdown syntax from the preview text, ensuring it looks clean and readable."

**Interactivity:**
> "Make the 'Recent History' items clickable so that clicking an item reloads that specific analysis into the main result view."

## Phase 4: Documentation & Compliance
**Objective:** Ensure the project meets assignment requirements.

> "Provide a concise README with quick start, API shape, and extension ideas. Ensure the repository name is prefixed with `cf_ai_` and include a PROMPTS.md file documenting these steps."
