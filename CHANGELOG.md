# isotropic-instance-of Changelog

## 0.1.0 - 2026-08-23

Initial release.

**A mixin aware `instanceof`.** `isotropic-make` implements mixins by copying prototype properties rather than by linking prototypes, so a mixin never appears in an instance's prototype chain and the `instanceof` operator cannot see it. This module sees the mixins.
