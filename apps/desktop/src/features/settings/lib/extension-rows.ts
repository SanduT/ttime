import type {
  ExtensionEnabledMap,
  ExtensionManifest,
  ExtensionPermission,
  ExtensionRegistry,
} from '@ttime/core';

const PERMISSION_LABELS: Readonly<Record<ExtensionPermission, string>> = {
  'vault.read': 'Reads your projects and entries',
  'entries.propose': 'Suggests entries for you to confirm',
  'activity.read': 'Sees which app is in front, on this Mac',
};

/** What an extension may do, in words for Settings. No permissions gives an empty list. */
export const permissionLabels = (permissions: readonly ExtensionPermission[]): readonly string[] =>
  permissions.map((permission) => PERMISSION_LABELS[permission]);

/** One line of Settings > Extensions. */
export type ExtensionRow = {
  readonly id: string;
  readonly name: string;
  readonly description: string;
  readonly permissions: ExtensionManifest['permissions'];
  readonly enabled: boolean;
};

/**
 * The registered extensions in registry order, each with its state from the prefs map. Ids the
 * registry does not know are left out; registered ids the map does not mention are off.
 */
export const extensionRows = (
  registry: Pick<ExtensionRegistry, 'list' | 'isEnabled'>,
  enabled: ExtensionEnabledMap,
): readonly ExtensionRow[] =>
  registry.list().map((manifest) => ({
    id: manifest.id,
    name: manifest.name,
    description: manifest.description,
    permissions: manifest.permissions,
    enabled: registry.isEnabled(manifest.id, enabled),
  }));
