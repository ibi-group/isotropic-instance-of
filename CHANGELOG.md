# isotropic-instance-of Changelog

## 0.1.1 - 2026-12-29

### Changed

- Fixed the license link in the README. It pointed to a file that doesn't exist.
- Recommends `node ^26.15.1` / `npm ^11.21.3`.

### Internal

- The `lint` script includes `package.json`.

No runtime behavior changed in this release.

## 0.1.0 - 2026-08-23

Initial release.

**A mixin aware `instanceof`.** `isotropic-make` implements mixins by copying prototype properties rather than by linking prototypes, so a mixin never appears in an instance's prototype chain and the `instanceof` operator cannot see it. This module sees the mixins.
