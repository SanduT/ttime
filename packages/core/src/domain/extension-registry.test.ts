import { describe, expect, test } from 'bun:test';

import { isTTimeError } from '../lib/errors';
import type { ExtensionManifest } from '../schema/extension';
import { createRecordingLogger } from '../testing/test-vault';
import { createExtensionRegistry } from './extension-registry';

const manifest = (id: string, extra: Partial<ExtensionManifest> = {}): ExtensionManifest => ({
  id,
  name: `Extension ${id}`,
  description: 'Does one thing.',
  permissions: [],
  ...extra,
});

const setup = () => createExtensionRegistry({ logger: createRecordingLogger() });

const codeOf = (run: () => unknown): string | null => {
  try {
    run();
    return null;
  } catch (error) {
    return isTTimeError(error) ? error.code : String(error);
  }
};

describe('extension registry', () => {
  test('registers a manifest and lists it', () => {
    const registry = setup();
    const added = registry.register(manifest('example', { permissions: ['vault.read'] }));
    expect(added.id).toBe('example');
    expect(registry.list()).toEqual([added]);
  });

  test('lists extensions in registration order', () => {
    const registry = setup();
    registry.register(manifest('zeta'));
    registry.register(manifest('alpha'));
    expect(registry.list().map((item) => item.id)).toEqual(['zeta', 'alpha']);
  });

  test('rejects a duplicate id with input.invalid', () => {
    const registry = setup();
    registry.register(manifest('example'));
    expect(codeOf(() => registry.register(manifest('example')))).toBe('input.invalid');
    expect(registry.list()).toHaveLength(1);
  });

  test('rejects an id that is not a slug', () => {
    expect(codeOf(() => setup().register(manifest('Not A Slug')))).toBe('input.invalid');
  });

  test('rejects repeated permissions', () => {
    const repeated = manifest('example', { permissions: ['vault.read', 'vault.read'] });
    expect(codeOf(() => setup().register(repeated))).toBe('input.invalid');
  });

  test('a registered extension is off when the map does not mention it', () => {
    const registry = setup();
    registry.register(manifest('example'));
    expect(registry.isEnabled('example', {})).toBe(false);
  });

  test('an unknown id is off even when the map turns it on', () => {
    expect(setup().isEnabled('gone', { gone: true })).toBe(false);
  });

  test('toggling returns a new map and leaves the old one alone', () => {
    const registry = setup();
    registry.register(manifest('example'));
    const before = { other: true };
    const on = registry.withEnabled(before, 'example', true);
    expect(registry.isEnabled('example', on)).toBe(true);
    expect(on).toEqual({ other: true, example: true });
    expect(before).toEqual({ other: true });
    expect(registry.isEnabled('example', registry.withEnabled(on, 'example', false))).toBe(false);
  });

  test('toggling an unknown extension throws input.invalid', () => {
    expect(codeOf(() => setup().withEnabled({}, 'gone', true))).toBe('input.invalid');
  });
});
