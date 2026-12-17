//! Lists for `lib.rs` what a server serves of FinUI: the stylesheets, the registry that gives their order, the presets and
//! every look. The components are TypeScript, which whoever uses FinUI bundles itself, from `DIR`.
use std::path::Path;

fn main() {
    let root = std::env::var("CARGO_MANIFEST_DIR").unwrap();
    let root = Path::new(&root);
    let mut files: Vec<String> = ["tokens.css", "base.css", "registry.json", "create/presets.json"].map(String::from).into();
    walk(root, "components", &mut files);
    walk(root, "p", &mut files);
    files.sort();
    let list: String = files.iter().map(|f| format!("    ({f:?}, include_bytes!({:?})),\n", root.join(f).display().to_string())).collect();
    let out = Path::new(&std::env::var("OUT_DIR").unwrap()).join("files.rs");
    std::fs::write(out, format!("&[\n{list}]")).unwrap();
    for f in ["tokens.css", "base.css", "registry.json", "create/presets.json", "components", "p", "rust/build.rs"] {
        println!("cargo::rerun-if-changed={f}");
    }
}

/// Every stylesheet under `dir`.
fn walk(root: &Path, dir: &str, files: &mut Vec<String>) {
    for e in std::fs::read_dir(root.join(dir)).unwrap_or_else(|e| panic!("{dir}: {e}")).flatten() {
        let name = format!("{dir}/{}", e.file_name().to_string_lossy());
        if e.path().is_dir() { walk(root, &name, files) } else if name.ends_with(".css") { files.push(name) }
    }
}
