# Changelog

## 0.4.0 (unreleased)

### Added

- Open Explorer from the Firefox popup. Reuse the Explorer tab in the current window when available.
- Announce popup status changes to screen readers and show a keyboard focus outline on Open Explorer.
- Add toolbar and add-on icons.

### Privacy and maintenance

- Exclude private windows from recording and remove browsing details from popup and recorder diagnostics.
- Disable the experimental API before imports. Recording and Explorer use local extension storage.
- Remove the database and legacy archive from the current tree. Historical copies remain pending a separate decision.
- Add tests for recording, imports, graph construction, popup behavior and repository boundaries. A CI workflow is prepared but not yet enabled.
