# static-deployment Specification

## Purpose
Ensures the library is built as a fully static site and deployed reliably to GitHub Pages, including correct behavior under a repository base path.

## Requirements

### Requirement: Fully static output
The build SHALL produce static HTML, CSS, JavaScript, and assets that run without a backend or server runtime, with every required route pre-rendered.

#### Scenario: Static build artifacts
- **WHEN** the production build runs
- **THEN** every required page exists as a pre-rendered HTML file or static route output with no server-side runtime dependency

#### Scenario: No backend dependencies
- **WHEN** the deployed site is used with network requests only to static assets
- **THEN** platform selection, search, filtering, preview, copy, and installation guidance all function

### Requirement: Base path and site URL configuration
The site SHALL honor configured site URL and base path values for generated links, assets, canonical URLs, and internal navigation so it works both at a domain root and under a GitHub Pages repository subpath.

#### Scenario: Deployment under a subpath
- **WHEN** the site is built with a non-root base path such as `/rolekit/`
- **THEN** navigation links, static assets, component code, canonical URLs, and generated behaviour/category URLs include or resolve correctly against that base path and no link points to the domain root by mistake

#### Scenario: Root deployment remains supported
- **WHEN** the site is built with the default root base path
- **THEN** links and assets resolve correctly at the domain root

### Requirement: GitHub Actions deployment workflow
The repository SHALL include a GitHub Actions workflow that builds the site and deploys it to GitHub Pages on pushes to the default branch and on manual dispatch.

#### Scenario: Push triggers deployment
- **WHEN** changes are pushed to the main branch
- **THEN** the workflow installs dependencies, validates content, builds the static site, uploads the Pages artifact, and deploys to GitHub Pages

#### Scenario: Manual deployment
- **WHEN** a maintainer manually runs the workflow
- **THEN** the same validation, build, and deploy steps execute

#### Scenario: Deployment permissions and concurrency
- **WHEN** the workflow runs
- **THEN** it uses the required GitHub Pages permissions and configures concurrency so overlapping deployments do not corrupt the published site

### Requirement: GitHub Pages compatibility
The deployed output SHALL include the static files needed for GitHub Pages to serve the site correctly, including avoiding Jekyll processing and serving the custom 404 page.

#### Scenario: Underscore assets served
- **WHEN** the built site is deployed to GitHub Pages
- **THEN** `_astro` and similar underscore-prefixed build directories are served rather than ignored by Jekyll processing

#### Scenario: Not-found page
- **WHEN** a user visits an unknown route on the deployed site
- **THEN** the custom 404 page is displayed and links back into the library with base-path-aware URLs

### Requirement: Build validation gate
The deployment workflow SHALL fail rather than publish when content validation or the production build fails.

#### Scenario: Invalid content blocks deploy
- **WHEN** a behaviour or platform entry fails schema validation during CI
- **THEN** the workflow exits with failure and does not deploy the site

#### Scenario: Broken build blocks deploy
- **WHEN** the static build fails in CI
- **THEN** the workflow does not publish the failed build
