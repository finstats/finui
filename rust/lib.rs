//! FinUI's files, held in the binary of a server that serves them. No dependencies, and nothing is run: FinUI is the
//! JavaScript and the CSS beside this folder.

/// Every file, by its path in the repository (`components/button/button.js`), sorted by it.
pub static FILES: &[(&str, &[u8])] = include!(concat!(env!("OUT_DIR"), "/files.rs"));

/// Where the files were when this was built: a debug build may read them again from here.
pub const DIR: &str = env!("CARGO_MANIFEST_DIR");

/// One file, by its path.
pub fn file(path: &str) -> Option<&'static [u8]> {
    FILES.binary_search_by_key(&path, |(p, _)| p).ok().map(|i| FILES[i].1)
}
