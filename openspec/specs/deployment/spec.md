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
After each publication, the HTTP contract SHALL run against the published address.

#### Scenario: Published address breaks the contract
- **WHEN** a published address gives an answer that the contract does not allow
- **THEN** the run fails and names the URL and the answer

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
