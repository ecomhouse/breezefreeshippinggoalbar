# CLAUDE.md

Guidance for Claude Code (or any AI assistant) working in this repository.

## Overview

`EcomHouse_BreezeFreeShippingGoalBar` is the Breeze bridge for `EcomHouse_FreeShippingGoalBar`.
It contains **no PHP beyond `registration.php`**, no configuration and no calculation. Everything
the bar shows is computed by the base module and published through the
`ecomhouse-freeshipping-goal-bar` customer-data section; this package only makes Breeze render it.

## What Breeze actually needs

Verified live on `/breeze_en/` and `/breeze_pl/` before this module existed:

| Surface | Without this module | Why |
|---|---|---|
| Cart page block | renders, unstyled | The base module's block + `.phtml` are theme-neutral; its `_module.less` sits in the Luma LESS tree, which Breeze never compiles |
| Minicart | does not render at all | Breeze runs its own JS stack; a Luma Knockout/RequireJS component is never loaded |
| customer-data section | works | Breeze implements the same sections mechanism |

So the module ships exactly two things: a component registration and a Breeze LESS entry point.

## How the component registration works

Breeze resolves components by the `component:` key, not by file path. `view/frontend/web/js/
goal-bar.js` therefore declares:

```js
Component.extend({
    component: 'EcomHouse_FreeShippingGoalBar/js/view/goal-bar',
    ...
});
```

and `breeze_default.xml` maps that component name onto this file in the Breeze bundle. Wherever
the Luma jsLayout declares the base component — `minicart_content.extra_info` — Breeze now finds
an implementation it can run.

The Knockout template is **not** duplicated here. Breeze's template loader rewrites
`EcomHouse_FreeShippingGoalBar/minicart/goal-bar` to
`EcomHouse_FreeShippingGoalBar/template/minicart/goal-bar.html` and fetches it from the base
module, so both storefronts render identical markup.

## Non-obvious constraints

- **`view/frontend/web/css/breeze/_default.less` is a hand-kept port of the base module's
  `web/css/source/_module.less`.** Breeze compiles no Luma LESS, so the same look has to exist
  twice. Any visual change to the base module has to be mirrored here, or the two storefronts
  drift apart. This duplication is the price of Breeze's separate asset pipeline.
- **That path is a Breeze convention, not ours.** `web/css/breeze/_default.less` is one of the
  theme's [documented entry points](https://breezefront.com/docs/styles) and is compiled
  automatically — nothing in `breeze_default.xml` declares it, and adding a `<css src>` for it
  would load the file twice.
- **Both CSS guards are mandatory.** Breeze compiles the file twice, once with `@critical` true
  (inlined `default.css`) and once false (deferred `deferred-default.css`). Rules outside a guard
  land in both files. Dimension- and position-affecting rules belong in `& when (@critical)`,
  everything cosmetic in `& when not (@critical)`.
- **The file must not reference the theme's LESS names.** It deliberately uses no
  `@theme__brand-color`, no `@1`–`@9` spacing scale and no `.breeze-text-sm()` mixin: those come
  from `theme-frontend-breeze-blank`, and a Breeze theme not built on it would fail to compile
  the **whole** theme stylesheet, since LESS errors out on an unknown name. Colours are instead
  `rgba(var(--token, <literal fallback>), 1)`, so a theme that defines Breeze's custom properties
  is followed at runtime (dark mode included) and one that does not still gets a sane bar.
- **The gradient uses alpha, not `lighten()`.** `lighten()` cannot operate on a CSS `var()`, so
  the lighter end of the fill is the same hue at `.55` alpha — monochrome under any palette.
- **The cart-page ordering rule is Breeze-only, and belongs on the wrapper.** Breeze's
  `.cart-container` is a wrapping flex container that gives the item form `order: -2`; without
  `order: -3` the bar renders below the item table, unlike Luma. The rule must target
  `.freeshipping-goal-bar-wrapper`, the element the base module's Knockout component renders
  into: that wrapper is the flex item, so `order` on the inner `.freeshipping-goal-bar` does
  nothing. Do not move this rule into the base module — Luma lays the cart page out as blocks and
  does not need it.
- **The layout override lives in `breeze_default.xml`.** Never put the component registration in
  a generic handle (`default.xml`, `checkout_cart_index.xml`) — Luma reads those too, and a
  Breeze-only registration leaking into Luma breaks the Luma component.
- **No configuration of its own.** If the bar misbehaves on Breeze, check the base module's
  settings first; this package has no switches.


## Module dependencies

- `EcomHouse_FreeShippingGoalBar` — required, sequenced.
- `Swissup_Breeze` — sequenced.

## Tests

None. The package has no PHP logic to unit-test; verification is visual, on `/breeze_en/` and
`/breeze_pl/`, cart page and minicart, in both the "add X more" and "shipment is free" states.
