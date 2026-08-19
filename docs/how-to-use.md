# How to Use

This package has no settings. It exists so the free-shipping goal bar renders on the Breeze
storefront; everything else is configured on the base module.

## Setup

1. Install and configure `ecomhouse/freeshippinggoalbar` — see that module's
   `docs/how-to-use.md`. The goal amount, the enable switch and the wording all live there.
2. Install this package alongside it.
3. Deploy static content and flush the cache:

   ```bash
   bin/magento setup:static-content:deploy -f
   bin/magento cache:flush
   ```

That is the whole setup. If the bar shows on Luma, it now shows on Breeze too.

## What you should see

On `/breeze_*/` store views, with the bar enabled and a goal configured:

- **Cart page** — the bar above the cart contents, full width.
- **Minicart** — the same bar under the subtotal, above the checkout button.

Both switch to the "shipment is free" state once the cart reaches the goal, in the same wording
and currency formatting as Luma, because both read the same server-side payload.

## Styling

Styles live in `view/frontend/web/css/breeze/_default.less`, one of Breeze's
[CSS entry points](https://breezefront.com/docs/styles). Breeze compiles it into the theme
automatically — there is no `<css>` tag to add and no separate stylesheet request.

The file is **self-contained**: it references no LESS variable or mixin from the theme, so it
compiles under any Breeze theme — including one not built on `breeze-blank`, which has none of
Breeze's LESS names. Colours read Breeze's CSS custom properties with a literal fallback:

```less
@freeshipping-goal-bar__accent-color: ~'rgba(var(--brand-color, 25, 121, 195), 1)';
```

Where the theme defines those properties — `--brand-color`, `--muted-bg`, `--base-color`,
`--base-bg`, `--success-color`, `--success-bg` — the bar follows the storefront palette at
runtime, dark mode included. Where it does not, the fallback applies.

Two ways to restyle:

- **Redefine the module's variables** in your theme's LESS (`@freeshipping-goal-bar__background`,
  `@freeshipping-goal-bar__accent-color`, `@freeshipping-goal-bar__border-radius`,
  `@freeshipping-goal-bar__track-height`, and the `-reached__*` counterparts).
- **Or set the CSS custom properties** the bar already reads, which also restyles the rest of the
  Breeze theme consistently.

The lighter end of the progress gradient is the same hue at `.55` alpha, so it stays monochrome
whatever colour you set — `lighten()` cannot be applied to a CSS `var()`.

Class names are identical to the Luma build:

| Class | Element |
|---|---|
| `.freeshipping-goal-bar` | outer wrapper |
| `.freeshipping-goal-bar-reached` | added once the goal is reached |
| `.freeshipping-goal-bar-message` | the sentence above the bar |
| `.freeshipping-goal-bar-amount` | the highlighted missing amount |
| `.freeshipping-goal-bar-track` / `-fill` | the bar itself |
| `.freeshipping-goal-bar-limit` | the `0` and goal labels |

If you add rules of your own to this module, keep Breeze's two CSS guards: anything affecting
dimensions or position goes in `& when (@critical)`, everything cosmetic in
`& when not (@critical)`. Rules outside a guard are compiled into both stylesheets.

## Troubleshooting

### The bar shows on Luma but not on Breeze

1. `bin/magento module:status EcomHouse_BreezeFreeShippingGoalBar` must report
   `Module is enabled`.
2. Redeploy static content — the Breeze bundle is a generated asset:

   ```bash
   bin/magento setup:static-content:deploy -f
   bin/magento cache:flush
   ```

3. Hard-reload the storefront: browsers cache both the JS bundle and the stylesheet.

### The bar renders unstyled on Breeze

The theme's compiled CSS is stale — the module's LESS is built into the theme's `default.css` and
`deferred-default.css`, so a redeploy is required after any change:

```bash
bin/magento setup:static-content:deploy -f
bin/magento cache:flush
```

### The minicart shows the previous store view's language

The customer-data section is stored per browser, not per store view. Any cart action refreshes
it. This affects every Magento customer-data section, not just this one.

### The bar sits below the item table

The Breeze-only ordering rule did not apply, which again points at a stale stylesheet. Redeploy
static content.
