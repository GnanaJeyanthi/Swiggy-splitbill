# SplitBite — Call the Table

> **Swiggy Food for Thought 2.0** | Turning hostel floors into shared **Tables** with circular budget rings, fair splitting, Exam Week mode, and Swiggy MCP integration.

## Quick Start

```bash
npm install
npm run dev
```

- Frontend (Vite + React + Tailwind): `http://localhost:5173`
- Backend (Express + MCP Bridge + AI Proxy): `http://localhost:3001`

## Environment Variables

Copy `.env.example` to `.env` (optional — the app runs out-of-the-box with smart fallbacks):

- `SWIGGY_MCP_URL` & `SWIGGY_MCP_TOKEN`: Connects `/api/restaurants`, `/api/menu`, `/api/cart`, and `/api/order` to a live Swiggy MCP server. When unset or unreachable, the app automatically falls back to mock data and displays a **Mock data** badge.
- `GEMINI_API_KEY` or `ANTHROPIC_API_KEY`: Powers the **Ask SplitBite** AI cart builder. Falls back to a deterministic parser if unset.
