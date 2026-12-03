import { createExtensionRegistry, createRecordingLogger } from '@ttime/core';
import { describe, expect, test } from 'bun:test';

import { extensionRows, permissionLabels } from './extension-rows';

const setup = () => {
  const registry = createExtensionRegistry({ logger: createRecordingLogger() });
  registry.register({ id: 'first', name: 'First', description: 'One.', permissions: [] });
  registry.register({
    id: 'second',
    name: 'Second',
    description: 'Two.',
    permissions: ['vault.read'],
  });
  return registry;
};

describe('extensionRows', () => {
  test('lists every registered extension in registry order with its state', () => {
    const rows = extensionRows(setup(), { first: false, second: true });
    expect(rows).toEqual([
      { id: 'first', name: 'First', description: 'One.', permissions: [], enabled: false },
      {
        id: 'second',
        name: 'Second',
        description: 'Two.',
        permissions: ['vault.read'],
        enabled: true,
      },
    ]);
  });

  test('ids missing from the prefs map are off', () => {
    expect(extensionRows(setup(), {}).map((row) => row.enabled)).toEqual([false, false]);
  });

  test('ids the registry does not know are left out', () => {
    const rows = extensionRows(setup(), { removed: true, first: true });
    expect(rows.map((row) => [row.id, row.enabled])).toEqual([
      ['first', true],
      ['second', false],
    ]);
  });
});

describe('permissionLabels', () => {
  test('describes each permission in order', () => {
    expect(permissionLabels(['activity.read', 'entries.propose'])).toEqual([
      'Sees which app is in front, on this Mac',
      'Suggests entries for you to confirm',
    ]);
  });
});
