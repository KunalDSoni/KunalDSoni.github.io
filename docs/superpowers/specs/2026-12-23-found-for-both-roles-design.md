# Found for both roles: product manager and QA lead

Status: approved, then narrowed by Kunal on 2026-12-23: "as of now I don't want any title. Just do whatever require from backend."

**What is built now:** the home page's search description and structured data, `llms.txt`, `sitemap.xml`, and the old Fintech address, which forwards to Home.
**Not built:** the visible home line, page title and hidden heading changes, both role pages, the CV changes and the LinkedIn text. The sections below describe the wider design, kept for later.

## Intent
Kunal wants to come up, unpaid, when someone hiring for product or QA searches Google or asks an AI assistant. Claude's reading, not confirmed: the aim is for good roles to come to him.

## Today (checked 2026-12-23)
- "Product manager" and "QA" appear nowhere on the home page or CV. Structured data says "Software Engineer" and names Astratech as current employer; the site's history says that role ended in April 2026.
- The old address `kunaldsoni.github.io/Fintech/` came up in a product manager + remittance + Abu Dhabi search. It forwards to `kunaldsoni.com/Fintech/`, which is a 404.
- Requests using Google, Bing, OpenAI, Claude and Perplexity crawler names all got the page.
- Two role searches, one per role, returned almost only job ads.

## Goals
- Each role has one page that names it, proves it and says how to get in touch.
- Site, CV, structured data and `llms.txt` agree on titles, place and being open to roles.
- The old Fintech address leads to the product manager page.

## Non-goals / anti-goals
- No promise of a top position. Narrow searches (role + fintech/remittance/payments + Abu Dhabi/UAE) are the realistic target.
- Work cards keep their wording and stay unlabelled. No keyword stuffing, no invented titles or results.
- No articles, paid ads or bought links. No change to Cloudflare rules or `robots.txt`.

## Approaches
- **A. Name both on Home, plus a page per role (picked by Kunal).** Best match for each search. Two more pages to keep true.
- B. One page for both roles. Less work, weaker match for either.
- C. Regular articles. Can help later; needs Kunal's time every month.

## The design

### 1. Home
- Page title: `Kunal D Soni - Product Manager & QA Lead, Fintech Payments`
- Description: `Product manager and QA lead in Abu Dhabi. 12 years building payments, remittance and banking at BOTIM, Dopay, Mintoak, Novo and Pedagogy. Open to roles.`
- Hidden main heading: `Kunal D Soni, product manager and QA lead in fintech payments` (was `Work`).
- One new visible line, after the paragraph of cities in the opening section; each role links to its page:
  > **Product manager** and **QA lead**, fintech payments, Abu Dhabi. Open to roles.
- CV and contact links stay below the opening section, as the current test requires.

### 2. `product-manager.html`
- Title: `Product Manager, Fintech Payments, Abu Dhabi - Kunal D Soni`
- Description: `Fintech product manager in Abu Dhabi: remittance at BOTIM, payroll and cards at Dopay. Open to product roles.`

> # Product manager for fintech payments, Abu Dhabi
> I'm Kunal D Soni, a product manager in Abu Dhabi. I led remittance work at BOTIM and payroll and card payments at Dopay. I'm open to roles.
>
> ## BOTIM (Astratech), from 2025
> Product Manager, Digital Payments & Remittance
> - Onboarding conversion: 9.7% to 18.8%, by simplifying KYC.
> - 30-day retention: 51% to 63%.
> - 215K+ remittance users added.
> - About 19% more revenue year on year, with pricing by customer group.
> - 40% less manual work on payouts.
>
> ## Dopay, from 2022
> Product Manager
> - Led payroll payouts and card payments with Bank ABC, AFS and Mastercard.
> - Dashboards for payroll activation, success rates and payout times.
> - 50,000+ employees and 5,000+ businesses on the platform.
>
> ## I also know how it breaks
> Before product, I worked in QA, automation and releases, so I plan for failed payments, refunds and edge cases from the start. See my QA work.
>
> ## Tools
> Jira, Confluence, Mixpanel, Amplitude, Figma, SQL. I also build products solo with AI agents: see the Lab.
>
> ## Get in touch
> Email · LinkedIn · CV

### 3. `qa-lead.html`
- Title: `QA Lead, Fintech Payments, Abu Dhabi - Kunal D Soni`
- Description: `Fintech QA lead in Abu Dhabi: UPI, cards, POS and ACH payments, test automation and 250+ releases. Open to QA roles.`

> # QA lead for fintech payments, Abu Dhabi
> I'm Kunal D Soni, a QA lead in Abu Dhabi. I've tested payments for banks in India and the US, and shipped 250+ production releases. I'm open to roles.
>
> ## Mintoak, from 2021
> Lead Product Quality, Merchant Payments & SME Banking
> - Checked UPI, QR, card and POS payments in apps run by HDFC Bank, SBI and YES Bank.
> - Covered authorisation, settlement, reversals and NPCI rules.
>
> ## Novo, from 2019
> Product Automation & Payments Specialist
> - ACH, wires, debit cards and international transfers through Wise.
> - Fraud and AML checks with Alloy, Socure and Castle.
>
> ## Pedagogy, from 2017
> QA & Release Engineering
> - Release management, defect triage and user acceptance testing.
> - Automated tests with Selenium, Appium, TestNG and JMeter.
>
> ## What a colleague says
> "He could think of most of the possible edge cases." - Piyush Arora, Senior Staff Engineer
>
> ## I also know why it matters
> I later worked as a product manager at Dopay and BOTIM, so I test what customers and the business depend on first. See my product work.
>
> ## Tools
> Playwright, Cypress, Selenium, Appium, Maestro, Postman, Rest Assured, JMeter, k6, TestRail, Burp Suite.
>
> ## Get in touch
> Email · LinkedIn · CV

Both pages use the site's existing header, footer, colours and type, and work without scripts. Years follow the home page, which shows start years only.

### 4. What machines read
- Home structured data: job titles become Product Manager and QA Lead; the current employer is removed; the description matches the new one; topics gain remittance, test automation and product management.
- Each role page carries structured data pointing to the same person, a canonical address and sharing tags.
- `llms.txt` and `sitemap.xml` list both pages. `llms.txt` opens with both roles, Abu Dhabi and open to roles.

### 5. Old address
Add a page at `/Fintech/` that forwards at once to the product manager page and names it as the canonical address. GitHub Pages cannot send a true permanent redirect; this is the closest it offers.

### 6. CV
Add `Product Manager & QA Lead, Fintech Payments` under the name, `Open to roles` in the summary, and the job title beside each company, as given above. It stays two pages.

### 7. LinkedIn text, for Kunal to paste
- Headline: `Product Manager & QA Lead | Fintech Payments, Remittance, Cards | Abu Dhabi | Open to roles`
- About: drafted from the two pages once their wording is approved.

## Checks
- Tests: each role page has its title, canonical address, contact links and a link to the other; Home names both roles and has no current employer; the old address forwards; the sitemap lists both pages.
- Existing site checks pass, and cover the new pages and folder.
- Home and both pages viewed on phone and desktop.
- After publishing: both pages and the old address load for browser and crawler names.

## Measuring it
Google Search Console and Bing Webmaster Tools show which searches the site appears in. Record a baseline at launch and compare after 4 and 8 weeks.

## Kunal's part
- Confirm the April 2026 end date, the job titles and the results above.
- Approve publishing.
- Sign in to Google Search Console and Bing Webmaster Tools and submit the sitemap.
- Paste the LinkedIn text.

## Claude's calls
- "QA Lead" is the search wording for the Mintoak title "Lead Product Quality".
- Visa status, notice period, relocation and remote work are left out because Kunal has not given them.
- The builder settles markup, spacing and how the CV fits its two pages.
