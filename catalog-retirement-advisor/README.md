# Catalog Retirement Advisor

**ServiceNow Lux App #3** · A read-only review for catalog owners and administrators.

A new hire equipment guide can still open after a laptop is deactivated. In our test it offered only the dock. Search for the retired item to see which order guide rules still reference it, then follow the evidence link to inspect the rule in ServiceNow.

## Try it on a developer instance

This is SDK source, not an update set. Use a non-production instance that supports the ServiceNow SDK and Lux runtime. The tested setup used Node 24.18, pnpm 10.34.6 and SDK 4.15.0. The page is admin-only. Installation creates app metadata including a UI page and ACL. No new data tables or demo records are installed.

The project extends **Knowledge Dead Ends** and retains its internal name and scope `x_1885084_kde`. Installing over that scope updates the existing dashboard. Check for conflicts and confirm the scope is permitted before installing. If your vendor requires a new scope, adapt the SDK and Lux project identities, page endpoint, ACL and component names together and regenerate SDK keys. A different vendor scope has not been tested.

```sh
git clone https://github.com/guptavarun9988/servicenow.git
cd servicenow/catalog-retirement-advisor
pnpm install --frozen-lockfile
pnpm test
pnpm run build
```

Replace DEVNNNN with your instance name and complete the SDK authentication prompt. If an alias is already configured, skip registration and use your alias instead.

```sh
pnpm exec now-sdk auth --add https://DEVNNNN.service-now.com --type basic --alias advisor-dev
pnpm exec now-sdk install -a advisor-dev
```

Sign in as an administrator and open `/x_1885084_kde_review.do` on that instance. Search by standard catalog item name or sys_id. Select the exact item, including inactive models. Open each matching list to inspect the records. Download the CSV for authorized reviewers only.

## Reproduce the missing laptop

1. In an isolated test catalog, create two laptop models and a dock. Add an order guide with a required employee name.
2. Add two rules that include the old model and the dock when the name is populated. Enter a test name and verify both appear on Choose Options in Service Portal.
3. Leave the replacement active. Deactivate only the old test model and repeat with the same name. In our test only the dock appeared.
4. Search for the old model in the advisor. Open **Rules in active order guides**. Alternatively, open `sc_cat_item_guide_items.list` and filter **Include this item** by the old model.
5. In the test rule, change **Include this item** to the replacement. Keep the condition unchanged. Verify both the new laptop and dock appear. Restore your test records afterwards.

The advisor does not change rules, retire items, submit orders or publish articles. Review each condition and test as the intended reader before a real change.

## Coverage and limits

Open each evidence link to inspect the native list and download the review before making a change. The rolling 90-day window uses browser time in UTC. Active requested items and tasks include older records. Do not add the counts together. Rules are filtered by active parent guide, regardless of rule conditions. Topic mappings may include inactive topics. Validate portal visibility and guide behavior separately.

Each operational query covers up to 100 visible rows. Overflows and failed reads show Unknown. ACL filtering can silently omit records. Review scripts, flows, portal widgets, automated tests and external links separately. No retirement clearance is issued. Keep exported records internal.

The scan checksup to 1,000 active KB records marked published and latest, 50 at a time. It counts readable HTML bodies and reports missing bodies and unsupported anchors separately. Latest drafts can hide previously published versions. It does not resolve redirects, validity dates, dynamic content, translations without matching links, linked files, search results, nonstandard portal routes, external links or every catalog URL variant. A zero result is not retirement clearance. Search supports standard sc_cat_item records. Verify the links separately as the target readers.

Direct /sp, /esc and query-only sc_cat_item or esc_sc_cat_item anchors with a single sys_id and no extra parameters are supported. Preview substitutes only the destination ID in the parsed link. All other wording remains unchanged. No publishing, retirement or bulk write operation is included. Exported CSVs can contain knowledge content. Share only with authorized reviewers. The contact is the ownership group where available, otherwise the author. The author may not own the article.

## Tests and sample data

The 23 local tests cover knowledge links, explicit access criteria and journey assessment. They do not verify your instance. Use the steps above for the catalog smoke test. The optional reader comparison in the older knowledge view includes synthetic historical observations tied to separate sample records. These do not establish current access on your instance.
