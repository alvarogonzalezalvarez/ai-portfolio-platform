# Spec Delta

## MODIFIED Requirements

### Requirement: Same answers on every host
Every host of the site SHALL answer the URLs of this contract with the same status, the same redirect target and the same content.

#### Scenario: Contract on each host
- **WHEN** the HTTP contract runs against the local container, the preview address, the production address and `https://alvarogonzalezalvarez.com`
- **THEN** all of them pass the same checks

#### Scenario: Redirect cannot leave the site
- **WHEN** a client requests `/en//example.com`
- **THEN** the site answers with a 301 to `/example.com` on the same host

#### Scenario: Host configuration is private
- **WHEN** a client requests `/_redirects` or `/_headers`
- **THEN** the site answers with status 404
