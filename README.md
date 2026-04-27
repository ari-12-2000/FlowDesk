# FlowDesk MVP - Team Operations Board

## Why this product

Small teams do not fail because they lack tools; they fail because work context is fragmented.
When tasks live in one place, client requests in another, and delivery status in memory, work gets dropped and priorities drift.

This prototype focuses on one core problem first:

**Give a 3-5 person team one operational screen for client work: what we promised, what we are doing now, and what is blocked.**

## Product concept

FlowDesk is a lightweight hybrid of:

- a client CRM (very basic: who the work is for),
- a project tracker (what initiative the work belongs to),
- and a task board (what needs to be done next).

It is designed for Monday-morning clarity, not enterprise complexity.

## MVP scope (in)

This prototype includes:

1. **Client + Project context**
   - Create projects with client name and priority.
   - See active projects in one list.

2. **Operational task board**
   - Create tasks linked to a project.
   - Track status across `Backlog`, `In Progress`, `Blocked`, and `Done`.
   - Move tasks between columns quickly.

3. **Immediate usefulness for small teams**
   - Dashboard counters for workload health.
   - Urgency highlight for overdue tasks.
   - Local persistence with `localStorage` so data survives refreshes.

## Deliberately out of scope (for this prototype)

- Authentication and user management
- Notifications and automations
- Time tracking and invoicing
- File attachments and comments
- Advanced reports
- Multi-tenant backend and database

These are intentionally excluded to keep the MVP fast and shippable.

## Build decisions

- **Next.js App Router:** keeps the project easy to deploy while supporting future scale (API routes, auth, teams).
- **Single-page workflow:** everything important visible without navigation.
- **Data model optimized for action:** tasks always reference a project; projects include client context.
- **Client-side persistence:** uses browser `localStorage` for this prototype (no backend required).

## How to run locally

Install dependencies:

```bash
npm install
```

Run development server:

```bash
npm run dev
```

Then visit `http://localhost:3000`.

Create production build:

```bash
npm run build
npm run start
```

## Suggested next iteration

If this prototype resonates, next improvements should be:

1. task ownership (assignee),
2. due-date reminders,
3. project timeline view,
4. lightweight activity log.
5. backend for team collaboration
