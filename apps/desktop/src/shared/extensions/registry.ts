import { createExtensionRegistry, type ExtensionRegistry } from '@ttime/core';

import { createLogger } from '../adapters/logger';
import { exampleExtension } from './example-extension';

let registry: ExtensionRegistry | undefined;

/**
 * The built-in extensions compiled into this build, registered on first use. The reference
 * extension is registered only in development builds, so release builds list real ones only.
 */
export const getExtensionRegistry = (): ExtensionRegistry => {
  if (registry === undefined) {
    registry = createExtensionRegistry({ logger: createLogger() });
    if (import.meta.env.DEV) {
      registry.register(exampleExtension);
    }
  }
  return registry;
};
