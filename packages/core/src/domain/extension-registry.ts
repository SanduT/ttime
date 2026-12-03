import { TTimeError } from '../lib/errors';
import type { Logger } from '../ports/logger';
import { type ExtensionManifest, extensionManifestSchema } from '../schema/extension';

/**
 * Which extensions the user turned on, by id. Lives in the app preferences outside the vault. A
 * missing id means off.
 */
export type ExtensionEnabledMap = Readonly<Record<string, boolean>>;

/** Dependencies of {@link createExtensionRegistry}. */
export type ExtensionRegistryDeps = {
  readonly logger: Logger;
};

/** The built-in extensions compiled into the app, and the rules for their enabled state. */
export type ExtensionRegistry = {
  /** Validates and adds `manifest`. A bad manifest or a taken id throws `input.invalid`. */
  readonly register: (manifest: ExtensionManifest) => ExtensionManifest;
  /** The registered manifests, in registration order. */
  readonly list: () => readonly ExtensionManifest[];
  /** True only when `id` is registered and `enabled` turns it on. Everything else is off. */
  readonly isEnabled: (id: string, enabled: ExtensionEnabledMap) => boolean;
  /** A copy of `enabled` with `id` set to `value`. Unknown ids throw `input.invalid`. */
  readonly withEnabled: (
    enabled: ExtensionEnabledMap,
    id: string,
    value: boolean,
  ) => ExtensionEnabledMap;
};

/** Creates an empty registry. The app registers its built-in extensions once at startup. */
export const createExtensionRegistry = ({ logger }: ExtensionRegistryDeps): ExtensionRegistry => {
  const manifests = new Map<string, ExtensionManifest>();

  const register = (manifest: ExtensionManifest): ExtensionManifest => {
    const parsed = extensionManifestSchema.safeParse(manifest);
    if (!parsed.success) {
      const reason = parsed.error.issues[0]?.message ?? 'invalid';
      throw new TTimeError('input.invalid', `Invalid extension manifest: ${reason}`);
    }
    if (manifests.has(parsed.data.id)) {
      throw new TTimeError('input.invalid', `Extension "${parsed.data.id}" is already registered.`);
    }
    manifests.set(parsed.data.id, parsed.data);
    logger.debug('extension.register', { id: parsed.data.id });
    return parsed.data;
  };

  const isEnabled = (id: string, enabled: ExtensionEnabledMap): boolean =>
    manifests.has(id) && enabled[id] === true;

  const withEnabled = (
    enabled: ExtensionEnabledMap,
    id: string,
    value: boolean,
  ): ExtensionEnabledMap => {
    if (!manifests.has(id)) {
      throw new TTimeError('input.invalid', `Unknown extension "${id}".`);
    }
    return { ...enabled, [id]: value };
  };

  return { register, list: () => [...manifests.values()], isEnabled, withEnabled };
};
