# AGENTS.md — ai-portfolio-platform

## Language
- Repo artifacts (code, docs, specs, ADRs, commits): English.
- Replies to the user in chat: Spanish.

## Environment
- Development: Windows 11 + WSL2 (Ubuntu), repository in the WSL filesystem, Docker Engine inside WSL (not Docker Desktop), x86-64, 32 GB RAM. Author's time zone: Europe/Madrid.
- Shared NAS: if deployed on the Synology DS920+, the app shares it with a live site and a MongoDB instance that must keep running, so containers there need explicit resource limits.
- Domains: the author owns `alvarogonzalezalvarez.com` (planned host of this app) and `mansionderceto.com`.