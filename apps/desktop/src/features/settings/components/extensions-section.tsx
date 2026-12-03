import { getExtensionRegistry } from '../../../shared/extensions/registry';
import { runAction } from '../../../shared/lib/run-action';
import { Checkbox } from '../../../shared/ui/checkbox';
import type { PrefsState } from '../hooks/use-prefs';
import { extensionRows, permissionLabels } from '../lib/extension-rows';
import { Row, Section } from './section';

/**
 * Built-in extensions (ARCHITECTURE 15), each with an on and off toggle. Every extension is off
 * until turned on here. Hidden when this build has no extensions. The AI section is separate: it
 * sets up the CLI and the MCP server.
 */
export const ExtensionsSection = ({ state }: { readonly state: PrefsState }) => {
  const { prefs, save } = state;
  const registry = getExtensionRegistry();
  if (prefs === null || registry.list().length === 0) {
    return null;
  }
  const toggle = (id: string, enabled: boolean) => {
    void runAction(enabled ? 'Turn on extension' : 'Turn off extension', () => {
      save({ extensions: registry.withEnabled(prefs.extensions, id, enabled) });
      return Promise.resolve();
    });
  };
  return (
    <Section title="Extensions">
      <p className="text-sm text-(--color-text-muted)">
        Optional features built into ttime. Each one is off until you turn it on.
      </p>
      {extensionRows(registry, prefs.extensions).map((row) => {
        const permissions = permissionLabels(row.permissions);
        return (
          <Row key={row.id} label={row.name}>
            <div className="flex min-w-0 flex-col">
              <Checkbox
                label={row.description}
                checked={row.enabled}
                onChange={(enabled) => {
                  toggle(row.id, enabled);
                }}
              />
              <span className="text-xs text-(--color-text-muted)">
                {permissions.length === 0 ? 'No permissions' : permissions.join(', ')}
              </span>
            </div>
          </Row>
        );
      })}
    </Section>
  );
};
