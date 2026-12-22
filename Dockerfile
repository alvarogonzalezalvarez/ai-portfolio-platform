# Serves the built site. It does not build it: run `pnpm build` first, so that the
# container holds the same files as the other hosts.
FROM caddy:2.11.9-alpine@sha256:003a97808e781aa9f7e75cc2f43d34d461099031faf5e20faefb9f61126836f0
COPY Caddyfile /etc/caddy/Caddyfile
COPY dist /srv
USER nobody
