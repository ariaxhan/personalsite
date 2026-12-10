---
type: report
status: active
created: 2026-12-10
---

# ariaxhan.com indexing / SEO / AEO audit, 2026-12-10

Issue: ariaxhan/nexus-office#1591. Request (Aria, main chat c9a881cd, 2026-12-09 20:18 PT): "do check the indexing on my site + all seo aeo stuff."
Method: live reads of https://ariaxhan.com from the Studio host, 2026-12-10 ~09:00Z (curl + Python fetch of every sitemap URL). All facts below are observed unless marked.

## Indexing
- robots.txt: 200. Allows all + search/agent bots (Googlebot, Bingbot, OAI-SearchBot, ChatGPT-User, Claude-User, Claude-SearchBot, PerplexityBot, Applebot, Meta-ExternalAgent). Disallows training crawlers (GPTBot, Google-Extended, ClaudeBot, anthropic-ai, Claude-Web, CCBot, Bytespider, Applebot-Extended, Amazonbot). `Content-Signal: search=yes, ai-input=yes, ai-train=no`. Declares the sitemap.
- sitemap.xml: 200, 34 URLs (17 EN + 17 KO). All 34 return 200 with no redirect.
- Canonical: every page self-canonical, matching its sitemap URL.
- noindex: none on any page.
- Redirects: http:// and www. both 301 to https://ariaxhan.com/. Unknown path returns a real 404.
- Internal links: 37 unique, 0 broken; every linked HTML page is in the sitemap.
- What Google has actually indexed: NOT measured. Needs Search Console for the ariaxhan.com property (Aria's Google account). Tracked in ariaxhan/nexus-office#1594 ("Page with redirect" URLs, sitemap submission, coverage). Likely "Page with redirect" members (inference): http:// and www. variants, which correctly 301.

## SEO
- Titles present on all 34 (12-52 chars). Meta descriptions present on all 34; several KO descriptions are short (22-40 chars: ko/projects/llm-bench, ko/projects/thinking-brain-school, ko/projects/model-familiarity-engine, ko/writing). Content, not a defect; left as is (non-goal: content changes).
- Open Graph image + twitter:card on all 34. Exactly one h1 per page. Images: 18 total, all have alt.
- hreflang en / ko / x-default on pages.
- HTTPS + HSTS-style redirect; home TTFB 0.11 s, 15 KB HTML.
- Core Web Vitals: NOT measured; PageSpeed API returned daily-quota-exceeded and no local Lighthouse is installed.

## AEO
- JSON-LD on every page; home carries Person, Organization, WebSite, WebPage.
- llms.txt: 200, describes Aria and lists pages.
- AI search/agent crawlers receive 200 (checked UA: Googlebot, OAI-SearchBot, PerplexityBot, Claude-SearchBot). Training crawlers blocked by policy (intended, per robots.txt comments).
- Note: generic script UAs (e.g. `Python-urllib`) get 403 from Cloudflare bot rules. Intended bot policy; no search crawler affected.

## Verdict
- Broken: nothing found.
- Missing: Search Console coverage evidence (Google access, #1594); CWV measurement.
- Safe fixes applied: none needed.
