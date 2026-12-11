# James Shamsi's website

A portable static recreation of the public website at https://www.jshamsi.com, captured on 10 December 2026.

## What is included

- All 49 accessible public pages found through the sitemap and internal navigation.
- One additional route repairing the broken blog URL `/lessons-from-toxic-ex-business-partners-legal-conflicts/`, using the same published article from `/abc/`.
- The original content, page layouts, responsive styles and locally stored media and fonts.
- 69 expandable sections restored as native HTML details controls, plus the original rotating text phrases.
- A recovered CMS article body and its YouTube video.
- Working mobile navigation, decoded email links, existing Airtable enquiry links, YouTube embeds, canonical metadata, sitemap and a 404 page.

The deployable site is in `docs/`. It uses ordinary HTML, CSS and a small amount of JavaScript. There is no framework, package installation, build server or database required.

## Preview locally

From this folder, run:

```bash
python3 -m http.server 8000 --directory docs
```

On Windows with Python installed, use `py -m http.server 8000 --directory docs`.
Open http://localhost:8000 in your browser. Open the site through the local web server so folder-style page URLs work correctly.

## Publish with GitHub Pages

Recommended new repository: `shamzinator-ai/jshamsi-website`.

1. Create a public repository and upload this folder's contents, including `docs/.nojekyll`.
2. Open repository **Settings > Pages**.
3. Set **Source** to **Deploy from a branch**.
4. Select branch **main** and folder **/docs**, then save.
5. Wait for GitHub's deployment to succeed, then open the published URL displayed by GitHub.
6. Check the homepage, `/ai/`, `/training/`, `/ai-pr/`, `/ig-crm/` and several blog articles.

Public repositories can use GitHub Pages with GitHub Free. Source files will be public. GitHub Pages is intended for personal/project showcases, and has restrictions on running online businesses, ecommerce or commercial SaaS. The site is a static personal portfolio with external enquiry links, not an application backend. Review the official hosting terms if the site's purpose changes. Cloudflare Pages can also publish this same `docs/` folder from GitHub with no build command.

## Keep www.jshamsi.com

Use a direct custom-domain connection rather than forwarding visitors to a different address.

1. In GitHub account settings, verify ownership of `jshamsi.com` using the TXT value GitHub provides, if available.
2. In the repository's Pages settings, add **www.jshamsi.com** as the custom domain **before changing DNS**.
3. At the DNS provider, update only the records for the main website as shown below.
4. Check the custom domain, then enable **Enforce HTTPS** when GitHub makes it available.
5. Retire the Typedream website subscription only after the new domain and key pages work. Keep the domain registration renewed.

| Type | Host | Value |
| --- | --- | --- |
| CNAME | www | shamzinator-ai.github.io |
| A | @ | 185.199.108.153 |
| A | @ | 185.199.109.153 |
| A | @ | 185.199.110.153 |
| A | @ | 185.199.111.153 |

The CNAME value does not include the repository name. With the apex and `www` configured, GitHub redirects the apex to the selected `www` domain. DNS and HTTPS provisioning may each take up to 24 hours. Do not change unrelated subdomains, MX, TXT or other service records.

Observed original website records on 10 December 2026:

| Record | Original value |
| --- | --- |
| Apex A | 76.76.21.21 |
| www CNAME | render-2.ontypedream.com |
| Nameservers | ns05.domaincontrol.com and ns06.domaincontrol.com |

These records are a migration reference, not a full DNS zone backup. The nameservers are commonly used by GoDaddy; confirm the managing account before editing.

No active CNAME file is included in this package, so the initial GitHub staging URL can be tested before the domain switch. GitHub creates the appropriate CNAME file when the custom domain is saved in Pages settings.

## Changes made during migration

- Fixed menu links that incorrectly contained `www.jshamsi.com` as a relative path.
- Fixed overlapping animated text while retaining all original rotating phrases.
- Replaced the Typedream form on `/ai-volunteering-old/` with the existing Airtable volunteering enquiry destination already linked on `/ai-volunteering/`, plus an email alternative. The form destination was read, but no enquiry was submitted.
- Removed an empty, nonfunctional form on `/untitled-sn8m/`.
- Decoded Cloudflare-obfuscated email links into ordinary `mailto:` links.
- Preserved existing Google Analytics and Intercom integrations, activating them only on `jshamsi.com` and `www.jshamsi.com`, so local previews do not report visits.
- Kept older published demo/legacy pages, including two CMS pages whose main article bodies are already blank on the original live site.
- Replaced unrecoverable third-party image references with a neutral local background rather than leaving broken image icons. See `asset-issues.json` for the exact original sources.

`page-manifest.json` maps every route to its HTML file. `migration-changes.json` lists the recovered dynamic content. `validation-report.json` records the static checks performed on the delivered package.

## Editing later

Edit the relevant `docs/<page>/index.html` file. Shared menu styling and interactions are in `docs/assets/site.css` and `docs/assets/site.js`. Existing third-party integration IDs are in `docs/assets/integrations.js`.

The site is already built, so committing an edit to the configured Pages publishing branch deploys it automatically. When adding a new page, also add its URL to `docs/sitemap.xml`. Keep relative paths intact so the site works both on GitHub's project URL and on the custom domain.

## Original assets and third-party services

Images, logos and text retain their existing ownership. Migrating the site does not create a new licence to reuse third-party material elsewhere. Existing font and stylesheet licence notices are retained in their files. External Airtable, YouTube, Google Analytics and Intercom services keep their own availability and account requirements.

## Official references

- https://docs.github.com/en/pages/getting-started-with-github-pages/creating-a-github-pages-site
- https://docs.github.com/en/pages/configuring-a-custom-domain-for-your-github-pages-site/managing-a-custom-domain-for-your-github-pages-site
- https://docs.github.com/en/pages/getting-started-with-github-pages/securing-your-github-pages-site-with-https
- https://docs.github.com/en/site-policy/github-terms/github-terms-for-additional-products-and-features#pages
- https://developers.cloudflare.com/pages/configuration/git-integration/
