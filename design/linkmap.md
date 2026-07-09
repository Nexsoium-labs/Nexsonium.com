# NEXSONIUM — Linkmap (canonical route registry)
Phase-00 · authoritative list of every rendered route. crawl-links.mjs (phase-02+)
fails CI if any nav/footer label resolves to a route not on this table, or if any
route here has no page. 24 routes total (23 content + 404).

## Content routes (23)

| # | Route | Nav/Footer label | Export baseline (design/reference/<slug>) | Notes |
|---|---|---|---|---|
| 1  | `/`                              | (logo → home)            | `home`       | Home |
| 2  | `/platform`                      | Platform                 | `platform`   | Ported from `Nexsonium - Product.html` |
| 3  | `/solutions`                     | Solutions                | — (ADR-004)  | **Baseline-exempt** index; built from the solutions template header pattern |
| 4  | `/solutions/finance`             | Finance Operations       | `solutions`  | copy.md §3.1 |
| 5  | `/solutions/healthcare`          | Healthcare Operations    | `solutions`  | copy.md §3.2 |
| 6  | `/solutions/energy`              | Energy & Industrial      | `solutions`  | copy.md §3.3 |
| 7  | `/solutions/logistics`           | Logistics & Supply Chain | `solutions`  | copy.md §3.4 |
| 8  | `/solutions/insurance`           | Insurance                | `solutions`  | copy.md §3.5 |
| 9  | `/customers`                     | Customers                | `customers`  | copy.md §4 index |
| 10 | `/customers/castellan-energy`    | (card) Castellan Energy  | `case-study` | copy.md §4.1 |
| 11 | `/customers/marren-health`       | (card) Marren Health     | `case-study` | copy.md §4.2 |
| 12 | `/customers/arclight-logistics`  | (card) Arclight Logistics| `case-study` | copy.md §4.3 |
| 13 | `/pricing`                       | Pricing                  | `pricing`    | copy.md §5 |
| 14 | `/company`                       | Company                  | `company`    | copy.md §6 manifesto |
| 15 | `/security`                      | Security                 | `security`   | copy.md §8 |
| 16 | `/demo`                          | Request a Demo (CTA)     | `demo`       | copy.md §7 |
| 17 | `/blog`                          | Blog                     | `blog`       | copy.md §9 index |
| 18 | `/blog/the-audit-is-the-product` | (card) "The audit is the product." | `blog-post` | copy.md §9.1 |
| 19 | `/blog/why-we-bill-on-runs-not-seats` | (card) "Why we bill on runs, not seats." | `blog-post` | copy.md §9.2 |
| 20 | `/blog/the-60-ceiling`           | (card) "The 60% ceiling." | `blog-post` | copy.md §9.3 |
| 21 | `/legal/privacy`                 | Privacy                  | `legal`      | copy.md v1.2 addendum body |
| 22 | `/legal/terms`                   | Terms                    | `legal`      | copy.md v1.2 addendum body |
| 23 | `/legal/dpa`                     | DPA                      | `legal`      | copy.md v1.2 addendum body (subprocessor + audit-rights) |

## System route (1)

| 24 | `not-found` (404) | (shown on any dead URL) | `404` | LostAgentDot; full nav per audit-v2 P0-4 |

## Footer link aliases (targets already on the table — NOT new routes)

| Footer label | Target |
|---|---|
| Integrations | `/platform#integrations` |
| Careers      | `/company` |
| Contact      | `/demo` |

## Slug derivation note
Blog slugs are kebab-cased from copy.md §9 titles: "The 60% ceiling." → `the-60-ceiling`
(the `%` and trailing period are dropped; the numeral is kept, matching the ledger's "60% ceiling").
Solution/case-study slugs match the master plan exactly. These slugs are LOCKED — sitemap,
OG images (phase-10), and crawl-links all key off them.
