# Spam Tracker

[![CI](https://github.com/neonjava/spam-tracker/actions/workflows/ci.yml/badge.svg)](https://github.com/neonjava/spam-tracker/actions/workflows/ci.yml)
[![License: AGPL-3.0](https://img.shields.io/badge/license-AGPL--3.0-8c4a4e)](LICENSE)

An open-source Discord bot that catches spam bots and hijacked accounts with a **trap channel**. You host your own copy for your own server.

**[Project page and setup guide](https://neonjava.github.io/spam-tracker/)**

![Create the trap, spam posts in it, the bot reacts, recent messages are cleaned up](docs/workflow.svg)

## How it works

Spam bots and stolen accounts tend to post in every channel they can see. `/setup` creates a channel that tells real members to stay out. When someone posts there, the bot:

1. deletes the message;
2. times the account out (2 hours by default);
3. deletes that account's messages from the last 20 minutes in other channels;
4. sends a DM explaining what happened, with a button that lifts that timeout.

## Commands

| Command | Who | What it does |
|---|---|---|
| `/setup` | Administrators | Creates the trap channel |
| `/remove user` | Members with Manage Messages | Deletes the recent messages of someone ranked below you |
| `/help` | Everyone | Shows what the bot does |

## Quick start

You need [Node.js](https://nodejs.org) 22.12 or newer.

1. Create an application in the [Discord Developer Portal](https://discord.com/developers/applications). Copy its **Application ID** and **Bot token**. No privileged gateway intents are needed.
2. Download and configure:
   ```bash
   git clone https://github.com/neonjava/spam-tracker.git
   cd spam-tracker
   npm install
   cp .env.example .env   # then fill in DISCORD_TOKEN and CLIENT_ID
   ```
3. Create the database, register the commands and start:
   ```bash
   npm run prisma:push
   npm run deploy-commands
   npm run build
   npm start
   ```
4. Invite the bot, replacing `YOUR_APPLICATION_ID` (or use the [link builder](https://neonjava.github.io/spam-tracker/#setup)):
   ```
   https://discord.com/oauth2/authorize?client_id=YOUR_APPLICATION_ID&scope=bot+applications.commands&permissions=1202590968912
   ```
5. In **Server Settings > Roles**, drag the bot's role above regular members and below staff. Then run `/setup`.

## Settings

| Variable | Default | Description |
|---|---|---|
| `DISCORD_TOKEN` | required | Bot token |
| `CLIENT_ID` | required | Application ID |
| `DATABASE_URL` | required | SQLite file, for example `file:./spam-tracker.db` |
| `TRAP_CHANNEL_NAME` | `dont-msg-or-upload-here` | Name of the channel `/setup` creates |
| `TIMEOUT_MINUTES` | `120` | Timeout length, up to 40320 (28 days) |
| `CLEANUP_MINUTES` | `20` | How far back messages are deleted, up to 1440 |
| `DASHBOARD_PORT` | off | Port for the status page |
| `SOURCE_URL` | this repository | Source link shown by `/help` |

The warning picture is [`assets/trap-warning.png`](assets/trap-warning.png). Replace the file to use your own.

## Keeping it running

Any process manager works. With [PM2](https://pm2.keymetrics.io/):

```bash
pm2 start dist/index.js --name spam-tracker
pm2 save
```

### Status page

Set `DASHBOARD_PORT=3001` to serve a read-only page showing status, server count, uptime and memory. It listens on `127.0.0.1` only. To view it from your computer:

```bash
ssh -L 3001:127.0.0.1:3001 you@your-server
```

## Limits to know about

- Anyone who posts in the trap has recent messages deleted, **including staff**. The bot cannot time out the owner, administrators or members ranked at or above it.
- Recent messages are remembered in memory (IDs only, never content). After a restart, older messages cannot be cleaned up.
- The DM button trusts whoever controls the account. Set a longer `TIMEOUT_MINUTES` if you prefer, and review repeat triggers.

## Upgrading from 1.x

- The web file manager, log viewer and process controls are gone. Delete `ADMIN_PASSWORD` from `.env`.
- Run `npm run prisma:push -- --accept-data-loss` once. It drops columns that were never used; trap channel settings are kept.
- Run `npm run deploy-commands` again.
- Re-invite with the link above, or grant the bot Attach Files, Add Reactions and the two Create Threads permissions.

If your 1.x dashboard was reachable from the internet, **reset your bot token**: that dashboard could read `.env`.

## Development

```bash
npm run dev    # run with reload
npm test       # unit tests
npm run build  # type-check and compile
```

```
src/commands    slash commands
src/events      Discord event handlers
src/services    trap, cleanup, appeal button, storage
src/dashboard   read-only status page
docs            the GitHub Pages site
```

Issues and pull requests are welcome. Please add a test for behaviour you change.

## License

[AGPL-3.0-only](LICENSE). If you run a modified version for others, you must offer them its source; point `SOURCE_URL` at your fork.
