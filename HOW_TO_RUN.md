# How to Run Truizo

This guide shows you two ways to run Truizo locally:

1. **VS Code way** — using the built-in terminal and GUI helpers
2. **Normal / Command-line way** — using plain terminal commands

Both produce the same result. Pick whichever you're more comfortable with.

---

## Table of Contents

- [Prerequisites](#prerequisites)
- [Way 1 — VS Code](#way-1--run-in-visual-studio-code)
- [Way 2 — Normal / Command Line](#way-2--run-from-command-line)
- [First-time setup checklist](#first-time-setup-checklist)
- [Common commands](#common-commands)
- [Troubleshooting](#troubleshooting)

---

## Prerequisites

You need **three things** installed before running Truizo:

### 1. Node.js 18 or newer
Download from https://nodejs.org and install the **LTS** version.

Verify it works:
```bash
node --version    # should show v18.x or higher
npm --version     # should show 9.x or higher
```

### 2. A Supabase project (free tier works)
1. Go to https://supabase.com and create a free account
2. Click **New project**
3. Name it anything (e.g. `truizo-dev`)
4. Set a strong database password (save it!)
5. Choose the **Mumbai (ap-south-1)** region for best latency in India
6. Wait ~2 minutes for provisioning

### 3. A Razorpay account (test mode is free)
1. Go to https://dashboard.razorpay.com and sign up
2. You'll start in **Test Mode** by default — that's perfect
3. Go to **Settings → API Keys → Generate Test Key**

---

## Way 1 — Run in Visual Studio Code

This is the most beginner-friendly way. VS Code gives you syntax highlighting, autocomplete, integrated terminal, and a built-in debugger.

### Step 1 — Open the project

1. Launch **VS Code**
2. `File → Open Folder…`
3. Select the `fashion-ecommerce` folder
4. VS Code will detect it's a Node project and may prompt you to install recommended extensions — **click "Install All"** when prompted

**Recommended extensions** (auto-suggested):
- ESLint
- Tailwind CSS IntelliSense
- Prettier
- TypeScript Vue Plugin (or "JavaScript and TypeScript Nightly")

### Step 2 — Open the integrated terminal

Open a terminal in VS Code using any of these:
- Menu: `Terminal → New Terminal`
- Keyboard shortcut: `` Ctrl + ` `` (backtick)
- Right-click in the file explorer → "Open in Integrated Terminal"

The terminal opens at the bottom of the editor, already inside the project folder.

### Step 3 — Install dependencies

In the VS Code terminal, run:
```bash
npm install
```

This downloads all packages from `package.json` into `node_modules/`. Takes 30–90 seconds the first time.

You'll see a progress bar and a summary when it finishes.

### Step 4 — Create your `.env.local` file

1. In VS Code's file explorer (left sidebar), find `.env.example`
2. Right-click it → **Copy**
3. Right-click in the same folder → **Paste** — rename the copy to `.env.local`
4. Click on `.env.local` to open it
5. Fill in the three required values (see below)

**`.env.local` template:**
```env
# Supabase (from Supabase Dashboard → Settings → API)
NEXT_PUBLIC_SUPABASE_URL=https://your-project-ref.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key-here
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key-here

# Razorpay test keys (from Razorpay Dashboard → Settings → API Keys)
NEXT_PUBLIC_RAZORPAY_KEY_ID=rzp_test_xxxxxxxxxxxx
RAZORPAY_KEY_SECRET=your-test-secret-here

# App URL
NEXT_PUBLIC_APP_URL=http://localhost:3000

# WhatsApp (optional, for the floating button)
NEXT_PUBLIC_WHATSAPP_NUMBER=919876543210
```

> ⚠️ The `.env.local` file is gitignored — your secrets stay private.

### Step 5 — Set up the database

In your browser:
1. Open **Supabase Dashboard** → your project → **SQL Editor** (left sidebar)
2. Click **New query**
3. Open `supabase/complete_schema.sql` from this project in VS Code, select all (`Ctrl+A`), copy, paste into Supabase, click **Run**
4. Wait for "Success" (~5 seconds)
5. Click **New query** again, open `supabase/seed.sql`, paste, click **Run**
6. Wait for "Success"

You should now have 23 tables, sample products, categories, collections, FAQs, and AI knowledge base entries.

### Step 6 — Create Storage buckets

In Supabase Dashboard:
1. Click **Storage** in the left sidebar
2. Click **New bucket** → name: `products` → toggle **Public bucket** ON → Create
3. Click **New bucket** again → name: `media` → toggle **Public bucket** ON → Create

### Step 7 — Promote yourself to admin

You'll need to register a user first:
1. In VS Code's terminal, start the dev server (next step)
2. Open http://localhost:3000/register in your browser
3. Sign up with your real email

Then go back to **Supabase SQL Editor** and run:
```sql
UPDATE public.users SET role = 'admin' WHERE email = 'you@example.com';

INSERT INTO public.admins (user_id, role, is_active)
SELECT id, 'super_admin', true FROM public.users WHERE email = 'you@example.com'
ON CONFLICT (user_id) DO NOTHING;
```

### Step 8 — Start the dev server

In the VS Code terminal:
```bash
npm run dev
```

You'll see:
```
  ▲ Next.js 14.2.15
  - Local:        http://localhost:3000
  - Ready in 3.2s
```

VS Code may pop up a notification asking to open the browser — click **Open**.

### Step 9 — Use it!

| URL | What |
|-----|------|
| http://localhost:3000 | Storefront homepage |
| http://localhost:3000/shop | Product listing |
| http://localhost:3000/products/midnight-wool-overcoat | Sample product page |
| http://localhost:3000/admin/login | Admin panel |
| http://localhost:3000/account/login | Customer login |

### Useful VS Code tips while developing

- **Auto-save**: `File → Auto Save` (or `Ctrl+Shift+P` → "Toggle Auto Save")
- **Format on save**: Settings → search "format on save" → enable
- **Quick file open**: `Ctrl+P` → type filename
- **Find across project**: `Ctrl+Shift+F`
- **Go to definition**: `F12` over a function
- **Integrated Git**: click the branch icon in the left sidebar to commit & push
- **Debugging**: press `F5` with a `.vscode/launch.json` (see below) to debug the Next.js server

To enable VS Code debugging, create `.vscode/launch.json`:
```json
{
  "version": "0.2.0",
  "configurations": [
    {
      "name": "Next.js: dev server",
      "type": "node",
      "request": "launch",
      "program": "${workspaceFolder}/node_modules/next/dist/bin/next",
      "args": ["dev"],
      "skipFiles": ["<node_internals>/**"],
      "console": "integratedTerminal"
    }
  ]
}
```

### Stopping the dev server

Press `Ctrl+C` in the VS Code terminal.

---

## Way 2 — Run from Command Line

This is the standard developer workflow using only a terminal. Works on Windows (PowerShell or Git Bash), macOS, and Linux.

### Step 1 — Open a terminal

| OS | How |
|----|-----|
| Windows | Press `Win+R`, type `cmd` or `powershell`, press Enter — or use Git Bash |
| macOS | Press `Cmd+Space`, type "Terminal", press Enter |
| Linux | Open your terminal app (usually `Ctrl+Alt+T`) |

Navigate to the project:
```bash
cd path/to/fashion-ecommerce
# Example Windows:   cd C:\Users\YourName\fashion-ecommerce
# Example macOS/Linux: cd ~/projects/fashion-ecommerce
```

### Step 2 — Install dependencies

```bash
npm install
```

Same as VS Code — downloads packages into `node_modules/`.

**If you use yarn or pnpm instead:**
```bash
yarn install        # if you prefer yarn
pnpm install        # if you prefer pnpm
```

### Step 3 — Create `.env.local`

On macOS / Linux:
```bash
cp .env.example .env.local
```

On Windows (Command Prompt):
```cmd
copy .env.example .env.local
```

On Windows (PowerShell):
```powershell
Copy-Item .env.example .env.local
```

Then open `.env.local` in any text editor (Notepad, VS Code, Sublime, nano, vim…) and fill in your values.

### Step 4 — Set up database and storage

Same as VS Code way:
- Run `supabase/complete_schema.sql` in Supabase SQL Editor
- Run `supabase/seed.sql`
- Create two public Storage buckets: `products` and `media`

### Step 5 — Promote yourself to admin

Same SQL as above.

### Step 6 — Start the dev server

```bash
npm run dev
```

Output:
```
  ▲ Next.js 14.2.15
  - Local:        http://localhost:3000
  - Ready in 3.2s
```

Open http://localhost:3000 in your browser.

### Step 7 — Stop the server

Press `Ctrl+C` in the terminal.

### Useful command-line workflows

**Run on a different port** (if 3000 is busy):
```bash
npm run dev -- -p 4000
```

**Production build locally:**
```bash
npm run build
npm start
```

**Type-check only:**
```bash
npm run type-check
```

**Lint code:**
```bash
npm run lint
```

**Clean install** (if something breaks):
```bash
rm -rf node_modules .next
npm install
```

---

## First-time setup checklist

Print this out and tick each step:

- [ ] Node.js 18+ installed (`node --version`)
- [ ] Supabase project created
- [ ] `complete_schema.sql` ran successfully
- [ ] `seed.sql` ran successfully
- [ ] Two Storage buckets created (`products`, `media`)
- [ ] Razorpay test keys copied
- [ ] `.env.local` created with all required values
- [ ] Dependencies installed (`npm install`)
- [ ] User registered via `/register`
- [ ] SQL promotion to admin ran successfully
- [ ] `npm run dev` shows "Ready"
- [ ] http://localhost:3000 loads the homepage
- [ ] http://localhost:3000/admin/login accepts the admin credentials

If all boxes are ticked, you're ready to go.

---

## Common commands

| Task | Command |
|------|---------|
| Install everything | `npm install` |
| Start dev server (hot-reload) | `npm run dev` |
| Start on custom port | `npm run dev -- -p 4000` |
| Build for production | `npm run build` |
| Start production build | `npm start` |
| Run TypeScript check | `npm run type-check` |
| Run ESLint | `npm run lint` |
| Clear cache + rebuild | `rm -rf .next && npm run dev` |
| Reset all dependencies | `rm -rf node_modules package-lock.json && npm install` |

---

## Troubleshooting

### "Port 3000 is already in use"

Another process is using port 3000. Either:
- Find and stop the process, **or**
- Run on a different port: `npm run dev -- -p 3001`

**Windows (find process on port 3000):**
```powershell
netstat -ano | findstr :3000
taskkill /PID <pid-number> /F
```

**macOS / Linux:**
```bash
lsof -ti:3000 | xargs kill -9
```

### "Cannot find module '@/...'" (import errors)

The `@/*` path alias isn't resolving:
```bash
# Make sure tsconfig.json has the paths config (it does by default)
# Then clear the build cache:
rm -rf .next node_modules
npm install
npm run dev
```

### "supabaseUrl is required"

Your `.env.local` is missing values, or wasn't loaded:
1. Verify `.env.local` exists in the project root (not inside `src/`)
2. Restart the dev server — env vars only load on startup
3. Check there are no typos in variable names (must match exactly)

### "Invalid API key" from Supabase

The keys in `.env.local` don't match the project:
1. Supabase Dashboard → Settings → API
2. Copy **Project URL** → `NEXT_PUBLIC_SUPABASE_URL`
3. Copy **anon public** key → `NEXT_PUBLIC_SUPABASE_ANON_KEY`
4. Copy **service_role** key (click "reveal" first) → `SUPABASE_SERVICE_ROLE_KEY`

### "new row violates row-level security policy"

The Supabase user doesn't have permission to write. Causes:
- Anonymous user trying to insert (need to sign in first)
- Service-role operations done via the public client (use server API route instead)

### Razorpay popup doesn't open

- Verify `NEXT_PUBLIC_RAZORPAY_KEY_ID` starts with `rzp_test_` (test mode)
- Check browser console for errors
- Make sure you're not in a sandboxed iframe blocking third-party scripts
- Test with a different browser to rule out extensions blocking it

### Database connection timeout

If using IPv6-only networks or strict firewalls:
- Supabase provides direct and pooler connection strings
- Use the pooler string for serverless/server contexts

### Hot reload not working

```bash
# Stop server, delete cache, restart
rm -rf .next
npm run dev
```

If still broken:
- Check that your `.gitignore` doesn't accidentally include `.next`
- Some Windows + WSL setups have file-watcher issues — consider running inside WSL

### "Cannot find type definition" or stale TypeScript errors

```bash
# In VS Code:
Ctrl+Shift+P → "TypeScript: Restart TS Server"

# Or from command line:
rm -rf .next
npm run type-check
```

### VS Code shows red squiggles but terminal `npm run build` succeeds

The TypeScript language server inside VS Code is out of sync:
1. `Ctrl+Shift+P` → "Developer: Reload Window"
2. Or right-click any `.ts` file → "Change TypeScript Version" → "Use Workspace Version"

---

## Where to go next

- **Customize branding**: Sign in to admin → Settings → Branding (set name, logo, tagline, SEO)
- **Add products**: Admin → Products → Add Product
- **Add categories**: Admin → Categories
- **Edit homepage**: Admin → Content (every section editable)
- **Teach the AI**: Admin → AI → Add Entry
- **Configure payments**: Razorpay → Settings → Payment Methods
- **Deploy to production**: See [`DEPLOYMENT.md`](./DEPLOYMENT.md)

Welcome to Truizo! 🎉