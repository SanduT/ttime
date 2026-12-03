import type { ExtensionManifest } from '@ttime/core';

/**
 * Reference extension (ARCHITECTURE 15). It does nothing and asks for no permissions; it exists
 * so the registry, the enabled map in prefs and Settings > Extensions are exercised end to end.
 */
export const exampleExtension: ExtensionManifest = {
  id: 'example',
  name: 'Example (reference)',
  description: 'Does nothing. Shows how built-in extensions are listed and turned on.',
  permissions: [],
};
