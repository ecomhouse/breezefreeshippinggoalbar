# Changelog

All notable changes to this project are documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [1.0.0] - 2026-08-19

First release, alongside `ecomhouse/freeshippinggoalbar` 1.0.0.

### Added

- Breeze registration of the base module's minicart component, so the goal bar renders in the
  Breeze minicart. The Knockout template is loaded from the base module - only the registration
  differs between storefronts.
- A Breeze LESS entry point (`web/css/breeze/_default.less`) carrying the bar's styles, since
  Breeze compiles no Luma LESS. It references no LESS variable or mixin from the theme, so it
  compiles under any Breeze theme, not only `breeze-blank` descendants; colours read Breeze's CSS
  custom properties (`--brand-color`, `--muted-bg`, `--success-color`, …) with literal fallbacks,
  so the storefront palette is followed at runtime where it exists - dark mode included. Split
  across Breeze's `@critical` guards: layout rules inline, cosmetics deferred.
- Cart-page ordering fix: Breeze's cart page is a flex container that pulls the item form ahead
  of everything else (`order: -2`), which would drop the bar below the item table. The rule sits
  on `.freeshipping-goal-bar-wrapper` - the element the base module's Knockout component renders
  into, and therefore the actual flex item - so the bar sits above the cart contents, matching
  Luma. Putting `order` on the inner `.freeshipping-goal-bar` has no effect.
