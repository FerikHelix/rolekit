import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { parse } from 'yaml';
import { describe, expect, it } from 'vitest';

const workflowPath = join(process.cwd(), '.github', 'workflows', 'deploy.yml');
const raw = readFileSync(workflowPath, 'utf8');
const workflow = parse(raw) as {
  on: Record<string, unknown>;
  permissions: Record<string, string>;
  concurrency: { group: string; 'cancel-in-progress': boolean };
  jobs: Record<string, { needs?: string; permissions?: Record<string, string>; steps: Array<{ name?: string; uses?: string; run?: string; with?: Record<string, unknown>; env?: Record<string, string> }> }>;
};

function stepsText() {
  return [workflow.jobs.build, workflow.jobs.deploy]
    .flatMap((job) => job.steps)
    .map((step) => `${step.name ?? ''} ${step.uses ?? ''} ${step.run ?? ''}`)
    .join('\n');
}

describe('GitHub Pages deployment workflow', () => {
  it('is valid YAML and triggers on main pushes and manual dispatch', () => {
    expect(workflow).toBeTruthy();
    expect(workflow.on).toHaveProperty('push');
    expect(workflow.on).toHaveProperty('workflow_dispatch');
    expect(workflow.on.push).toEqual({ branches: ['main'] });
  });

  it('declares required Pages permissions and concurrency', () => {
    expect(workflow.permissions).toMatchObject({
      contents: 'read',
      pages: 'write',
      'id-token': 'write',
    });
    expect(workflow.concurrency).toEqual({ group: 'pages', 'cancel-in-progress': false });
  });

  it('installs, validates, tests, configures pages, builds with site/base env, checks output, uploads dist, and deploys', () => {
    const text = stepsText();
    expect(text).toContain('actions/checkout@');
    expect(text).toContain('actions/setup-node@');
    expect(text).toContain('npm ci');
    expect(text).toContain('npm run validate');
    expect(text).toContain('npm run test');
    expect(text).toContain('actions/configure-pages@');
    expect(text).toContain('npm run build');
    expect(text).toContain('npm run check:dist');
    expect(text).toContain('actions/upload-pages-artifact@');
    expect(text).toContain('actions/deploy-pages@');

    const buildStep = workflow.jobs.build.steps.find((step) => step.run === 'npm run build');
    expect(buildStep?.env).toMatchObject({
      SITE_URL: '${{ steps.pages.outputs.origin }}',
      BASE_PATH: '${{ steps.pages.outputs.base_path }}',
    });

    const uploadStep = workflow.jobs.build.steps.find((step) => step.uses?.startsWith('actions/upload-pages-artifact@'));
    expect(uploadStep?.with).toEqual({ path: 'dist' });

    expect(workflow.jobs.deploy.needs).toBe('build');
    expect(workflow.jobs.deploy.permissions).toMatchObject({ pages: 'write', 'id-token': 'write' });
  });

  it('gates deploy on the build job so invalid content or build failures are never published', () => {
    const stepRuns = workflow.jobs.build.steps.map((step) => step.run ?? step.uses ?? '');
    const validateIndex = stepRuns.findIndex((run) => run.includes('npm run validate'));
    const buildIndex = stepRuns.findIndex((run) => run.includes('npm run build'));
    const uploadIndex = stepRuns.findIndex((run) => run.includes('upload-pages-artifact'));
    expect(validateIndex).toBeGreaterThanOrEqual(0);
    expect(buildIndex).toBeGreaterThan(validateIndex);
    expect(uploadIndex).toBeGreaterThan(buildIndex);
    expect(workflow.jobs.deploy.needs).toBe('build');
    expect(workflow.jobs.build.steps.some((step) => step.run === 'npm run check:dist')).toBe(true);
  });
});
