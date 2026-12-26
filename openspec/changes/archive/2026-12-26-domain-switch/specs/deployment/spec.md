# Spec Delta

## ADDED Requirements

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

### Requirement: Crawlers are not blocked
The domain SHALL answer a request that names itself as a search or AI crawler as it answers any other.

#### Scenario: AI crawler
- **WHEN** a request for the home page or `/robots.txt` names itself as Googlebot, GPTBot, ClaudeBot, PerplexityBot or CCBot
- **THEN** the answer has status 200 and the same content as for a browser

## MODIFIED Requirements

### Requirement: Published site is checked
After each publication, the HTTP contract SHALL run against the published address. After a production publication, it SHALL also run against `https://alvarogonzalezalvarez.com`.

#### Scenario: Published address breaks the contract
- **WHEN** a published address gives an answer that the contract does not allow
- **THEN** the run fails and names the URL and the answer

#### Scenario: Domain breaks the contract
- **WHEN** the production address follows the contract and the domain does not
- **THEN** the run fails and names the URL of the domain and the answer
