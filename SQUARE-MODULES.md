# Coffee Latitudes on Square Online

Host this Next.js application on a separate HTTPS origin with persistent PostgreSQL and the normal server-side Square configuration. Keep the Square storefront on its existing domain. Use the app origin for NEXT_PUBLIC_SITE_URL and verify checkout return URLs before launch.

[Square’s guide to embedded content](https://squareup.com/help/us/en/article/6899-add-external-content-and-widgets-with-embedded-code-in-square-online-store) lists Square Online Plus or Premium and online permissions. Confirm these in the merchant account. If embed sections are unavailable, link a Square button to the hosted storefront page instead.

## Installation

1. Replace modules.example.com below with the deployed host. In the Square site editor, add an Embed code section per desired module and paste the corresponding line. Keep scrolling enabled for small screens, larger text and dynamic results.
2. Preview on the Square domain. Check the hosting proxy allows these paths to be framed by that domain. Scope any frame policy exceptions to the four embed paths. Test keyboard navigation, scrolling, outbound links and form errors on desktop and phone.
3. Verify the published test page on an actual phone before putting modules on the home page. Square editor previews can differ from published pages. Adjust heights and section spacing there.

```html
<iframe title="Coffee Latitudes welcome" src="https://modules.example.com/embed/hero" style="display:block;width:100%;height:610px;border:0"></iframe>
<iframe title="Find your coffee" src="https://modules.example.com/embed/coffee" loading="lazy" style="display:block;width:100%;height:780px;border:0"></iframe>
<iframe title="Coffee origins" src="https://modules.example.com/embed/origins" loading="lazy" style="display:block;width:100%;height:700px;border:0"></iframe>
<iframe title="Newsletter signup" src="https://modules.example.com/embed/newsletter" loading="lazy" style="display:block;width:100%;height:610px;border:0"></iframe>
```

## Launch checks

- In src/config/siteConfig.ts, populate squareItemLinks with public HTTPS product URLs keyed by Square ITEM ID. Example entry `"ITEM_ID": "https://store.example.com/product/coffee/123"`. Unmapped recommendations link to the hosted shop. Hero destinations come from HERO_CONFIG.ctas and can use absolute URLs. Map pins open hosted origin stories. Embedded links open new tabs. The hosted cart and Square Online cart are independent.
- Verify the live catalog source and inventory before launch. The existing storefront falls back to fixtures on Square errors or missing configuration. Confirm category mapping, roast, comma-separated tasting_notes and prices for each bag. Update the flavor rules in src/lib/coffee-match.ts for new vocabulary. The finder keeps choices in memory and shows partial matches only within the selected roast.
- Test a signup with a controlled address and check the Subscriber table. The form saves to the app database. Mailing list delivery and Square customer sync require separate integration.
- Update HERO_CONFIG and MONTHLY_FEATURED_OFFERINGS when the new assets arrive. Check the owners’ hand positions at phone and desktop widths. Update origin stories and squareItemIds in src/lib/origins/data.ts. Keep the existing navigation and cart outside embedded views.
- Add new modules in src/app/embed/[module]/page.tsx using the same components as the storefront. Test against a migrated disposable database with fixture inventory and email delivery disabled. Run npm run test:unit, npm run build and npm run test:e2e.
