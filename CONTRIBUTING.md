# Contributing to PondStart

Use Node.js 24 or later and npm. The project has no package dependencies.

```sh
npm test
npm run build
```

`npm test` checks the extension modules, release metadata, built-in ponds and example files. `npm run build` generates the standalone preview.

Load `extension/` unpacked in a clean Chromium profile and open the generated `PondStart-Preview.html` separately. Check keyboard controls and reduced motion. For layout changes, check a narrow window as well as a desktop. Use synthetic settings and mocked weather for reproducible tests.

- Edit the source in `extension/`. Register new modules in `build-preview.mjs` so the preview stays self-contained.
- For changes to storage, file validation, network access or migration, include steps to reproduce the original behavior and verify the fix. Keep old backups readable.
- Describe the behavior change and include the checks you ran. Keep generated previews, ZIPs, private files and browser profiles out of Git.
- Submit work you have permission to share under the [MIT License](LICENSE). Document the origin and terms of any third-party assets in [THIRD_PARTY.md](THIRD_PARTY.md).

Use the [security reporting instructions](SECURITY.md) for sensitive issues.
