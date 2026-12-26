# deployment Specification

## Purpose

Defines where the site is published, which checks come before each publication, and how the author keeps control of production.

## Requirements

### Requirement: Preview of a change
Each pull request from a branch of the repository, and each new version of `main`, SHALL be published at the preview address once its checks pass.

#### Scenario: Preview is published
- **WHEN** the checks of a pull request from a branch of the repository pass
- **THEN** the preview address serves the site built from that pull request

#### Scenario: Checks fail
- **WHEN** a check of the built site fails
- **THEN** nothing is published

#### Scenario: Untrusted pull request
- **WHEN** a pull request comes from a fork or from Dependabot
- **THEN** its checks run, and nothing is published

### Requirement: Production needs approval
Production SHALL change only with a version of `main` that has passed the HTTP contract on the preview address and that the author has approved.

#### Scenario: Waiting for approval
- **WHEN** a version of `main` passes the HTTP contract on the preview address
- **THEN** its production deployment waits for the author, and production keeps its previous version

#### Scenario: Preview breaks the contract
- **WHEN** the preview address fails the HTTP contract
- **THEN** production cannot be approved for that version

#### Scenario: Approval is not configured
- **WHEN** the production environment does not exist or has no required reviewer
- **THEN** the run fails before deploying to production

### Requirement: Same files everywhere
The preview, production and the local container SHALL serve the files of one build, without rebuilding for each host.

#### Scenario: Files that were tested are published
- **WHEN** a version of `main` reaches production
- **THEN** its files are the ones that were tested in the container and on the preview address in the same run

### Requirement: Published site is checked
After each publication, the HTTP contract SHALL run against the published address. After a production publication, it SHALL also run against `https://alvarogonzalezalvarez.com`.

#### Scenario: Published address breaks the contract
- **WHEN** a published address gives an answer that the contract does not allow
- **THEN** the run fails and names the URL and the answer

#### Scenario: Domain breaks the contract
- **WHEN** the production address follows the contract and the domain does not
- **THEN** the run fails and names the URL of the domain and the answer

### Requirement: Domain is untouched
Publishing SHALL NOT attach the site to a domain or change any DNS record.

#### Scenario: No route is configured
- **WHEN** the hosting configuration is read
- **THEN** it declares no route and no custom domain

### Requirement: Local container
The site SHALL be available in a local container that accepts connections only from the same machine, runs without root privileges and has explicit memory and CPU limits.

#### Scenario: Container starts
- **WHEN** the container is started after a build
- **THEN** it serves the English home page on the local machine

#### Scenario: Container restrictions
- **WHEN** the running container is inspected
- **THEN** its user is not root, it has memory and CPU limits, and its port is bound to the loopback address

### Requirement: Site on its own domain
`https://alvarogonzalezalvarez.com` SHALL serve the production version of the site, without `X-Robots-Tag: noindex`.

#### Scenario: Domain serves production
- **WHEN** a client requests any file of the site from `https://alvarogonzalezalvarez.com`
- **THEN** the answer has the content of the version in production and no `X-Robots-Tag` header

### Requirement: One address for each page
Requests to `www.alvarogonzalezalvarez.com`, or over `http`, SHALL lead to the same path and query on `https://alvarogonzalezalvarez.com`, only through 301 answers.

#### Scenario: Address with www
- **WHEN** a client requests `https://www.alvarogonzalezalvarez.com/es/blog/?a=1`
- **THEN** it gets a 301 to `https://alvarogonzalezalvarez.com/es/blog/?a=1`

#### Scenario: Address without encryption
- **WHEN** a client requests `http://alvarogonzalezalvarez.com/es/blog/?a=1`
- **THEN** it gets a 301 to `https://alvarogonzalezalvarez.com/es/blog/?a=1`

#### Scenario: Address with www and without encryption
- **WHEN** a client requests `http://www.alvarogonzalezalvarez.com/es/blog/?a=1` and follows the redirects
- **THEN** it reaches `https://alvarogonzalezalvarez.com/es/blog/?a=1` after two redirects at most, all of them 301

### Requirement: Publications are seen at once
The domain SHALL make browsers check that a page is current before showing a stored copy of it.

#### Scenario: Stored copy of a page
- **WHEN** a client requests a page from the domain
- **THEN** its `Cache-Control` header has `max-age=0` or `no-cache`

### Requirement: Unchanging files are kept
Every host of the site SHALL let browsers keep the files whose name changes with their content, and no other, so that a later visit does not ask for them again.

#### Scenario: File with a fingerprint
- **WHEN** a client requests a file of the site below `/_astro/`
- **THEN** its `Cache-Control` header is `public, max-age=31536000, immutable`

#### Scenario: Any other file
- **WHEN** a client requests any other file of the site
- **THEN** its `Cache-Control` header does not have `immutable`

#### Scenario: Missing file
- **WHEN** a client requests a file below `/_astro/` that does not exist
- **THEN** it gets a 404 that browsers are not told to keep

### Requirement: Crawlers are not blocked
The domain SHALL answer a request that names itself as a search or AI crawler as it answers any other.

#### Scenario: AI crawler
- **WHEN** a request for the home page or `/robots.txt` names itself as Googlebot, GPTBot, ClaudeBot, PerplexityBot or CCBot
- **THEN** the answer has status 200 and the same content as for a browser
