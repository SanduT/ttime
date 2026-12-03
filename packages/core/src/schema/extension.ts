import { z } from 'zod';

import { slugSchema } from './primitives';

/**
 * What a built-in extension may touch (ARCHITECTURE 15.3). Each one is granted by the user turning
 * the extension on; an extension without a permission never receives the matching capability.
 */
export const extensionPermissionSchema = z.enum([
  /** Read clients, projects and entries through core services. */
  'vault.read',
  /** Offer entries for the user to confirm; never writes them directly. */
  'entries.propose',
  /** Read which app is frontmost, sampled on device by the Rust shell. */
  'activity.read',
]);

/** One permission an extension asks for. */
export type ExtensionPermission = z.infer<typeof extensionPermissionSchema>;

/**
 * The static description of a built-in extension. There is no `defaultEnabled` field: every
 * extension is off until the user turns it on (DEC-91).
 */
export const extensionManifestSchema = z.strictObject({
  id: slugSchema,
  name: z.string().trim().min(1),
  description: z.string().trim().min(1),
  permissions: z
    .array(extensionPermissionSchema)
    .readonly()
    .refine((list) => new Set(list).size === list.length, 'Permissions must be unique'),
});

/** A parsed extension manifest. */
export type ExtensionManifest = z.infer<typeof extensionManifestSchema>;
