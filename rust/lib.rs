//! What a server serves of FinUI, held in its binary: the stylesheets, the registry, the presets and their looks. No
//! dependencies, and nothing is run.

/// Every file, by its path in the repository (`components/ui/button.css`), sorted by it.
pub static FILES: &[(&str, &[u8])] = include!(concat!(env!("OUT_DIR"), "/files.rs"));

/// FinUI's folder on the machine this was built on. The components are there as TypeScript (`components/ui/button.tsx`,
/// `lib/`), for a build that bundles them, and a debug build may read the files above again from it.
pub const DIR: &str = env!("CARGO_MANIFEST_DIR");

/// One file, by its path.
pub fn file(path: &str) -> Option<&'static [u8]> {
    FILES.binary_search_by_key(&path, |(p, _)| p).ok().map(|i| FILES[i].1)
}
