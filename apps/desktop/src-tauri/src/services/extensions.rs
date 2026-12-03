//! The native side of the built-in extension lifecycle (ARCHITECTURE 15, DEC-91). The enabled
//! map lives in `Prefs::extensions`; a missing id means off. An extension with a Rust part (like
//! the planned activity sampler) starts here when it turns on and stops when it turns off. The
//! built-in extensions so far have no Rust part, so this only records the transitions.

use std::collections::BTreeMap;

/// One extension that turned on or off.
#[derive(Debug, Clone, PartialEq, Eq)]
pub struct Toggle {
    pub id: String,
    pub enabled: bool,
}

/// The ids whose state differs between `old` and `new`, in id order. A missing id counts as off.
#[must_use]
pub fn toggles(old: &BTreeMap<String, bool>, new: &BTreeMap<String, bool>) -> Vec<Toggle> {
    let is_on = |map: &BTreeMap<String, bool>, id: &str| map.get(id).copied().unwrap_or(false);
    let mut ids: Vec<&String> = old.keys().chain(new.keys()).collect();
    ids.sort();
    ids.dedup();
    ids.into_iter()
        .filter(|id| is_on(old, id) != is_on(new, id))
        .map(|id| Toggle {
            id: id.clone(),
            enabled: is_on(new, id),
        })
        .collect()
}

/// Starts the extensions turned on in `enabled`. Called once at launch.
pub fn start_enabled(enabled: &BTreeMap<String, bool>) {
    apply(&toggles(&BTreeMap::new(), enabled));
}

/// Starts and stops extensions after the user changed the enabled map from `old` to `new`.
pub fn apply_changes(old: &BTreeMap<String, bool>, new: &BTreeMap<String, bool>) {
    apply(&toggles(old, new));
}

fn apply(changes: &[Toggle]) {
    for change in changes {
        let state = if change.enabled { "on" } else { "off" };
        log::info!("Extension {} is {state}", change.id);
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    fn map(pairs: &[(&str, bool)]) -> BTreeMap<String, bool> {
        pairs
            .iter()
            .map(|(id, on)| ((*id).to_owned(), *on))
            .collect()
    }

    #[test]
    fn missing_ids_count_as_off() {
        assert_eq!(toggles(&map(&[]), &map(&[("example", false)])), []);
        assert_eq!(toggles(&map(&[("example", false)]), &map(&[])), []);
    }

    #[test]
    fn reports_each_change_once_in_id_order() {
        let old = map(&[("beta", true), ("gamma", true)]);
        let new = map(&[("alpha", true), ("beta", true), ("gamma", false)]);
        assert_eq!(
            toggles(&old, &new),
            vec![
                Toggle {
                    id: "alpha".into(),
                    enabled: true
                },
                Toggle {
                    id: "gamma".into(),
                    enabled: false
                },
            ]
        );
    }

    #[test]
    fn a_removed_id_that_was_on_turns_off() {
        assert_eq!(
            toggles(&map(&[("example", true)]), &map(&[])),
            vec![Toggle {
                id: "example".into(),
                enabled: false
            }]
        );
    }
}
