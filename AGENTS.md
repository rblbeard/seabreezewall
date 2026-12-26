# Publishing rules for seabreezewall.org — READ BEFORE ADDING OR CHANGING ANYTHING

For every AI agent working in this folder (Antigravity, Gemini, Claude Code, Codex).
Owner: Randy Beard. Adopted December 8, 2026.

**This is a public website and a public repository.** Every file committed here can be read
by anyone in the world the moment it is pushed to `main`, and old versions stay in the
git history. There is no "private" corner of this folder. Treat a push like mailing the
document to every homeowner, every attorney involved, and the newspaper.

Also read `AGENTS.local.md` if it exists in this folder. It is kept off the public site and
holds the specific names and search terms to check for.

## The one rule

**When in doubt, do not publish. Stop and ask Randy.** List what you found and where.
A document left off the site costs nothing. A document that should not have gone up
cannot be fully taken back.

## Never publish these

1. **Documents the Association produced in response to a member records request.**
   That includes ledgers, contracts, invoices, bids, vendor proposals, board packets,
   and correspondence, whether as a whole PDF, a single page, a screenshot, a
   thumbnail inside a slide, or a quoted block. Randy may state facts he learned from
   them in his own words with a citation (document name, date, page). The pages
   themselves stay off the site.
2. **Anything marked confidential, proprietary, privileged, or attorney-client**, and any
   attorney's letter or memo, from any law firm, on either side.
3. **Material about another owner's home.** No street address or lot number of any
   individual home tied to a permit, a stop-work order, a code case, an inspection, a
   violation, an architectural file, an unpaid balance, or any suggestion of wrongdoing.
   Refer to "the homes above the wall" as a group. An engineer's own neutral location
   reference inside an engineer's report (for example, where a boring was drilled) may
   stay.
4. **Private individuals' names.** No homeowner, neighbor, tenant, or family member by
   name, and no names from email chains. Remove or black out sender, recipient and
   cc lines before anything from an email is used.
5. **Personal contact details of anyone**: home address, personal email, personal phone,
   date of birth, license plate, photographs of people, or photographs that show the
   inside of a home or a private yard.
6. **Handwritten or image signatures and initials**, of anyone: directors, managers,
   engineers, contractors, city staff, Randy. Black them out.
7. **Account and identity numbers**: bank or loan account numbers, check images, routing
   numbers, tax IDs, insurance policy numbers, claim numbers, gate or door codes,
   passwords, and Randy's own contractor license number and home address.
8. **Settlement terms, mediation material, and insurance claim correspondence.**
9. **Accusations stated as fact.** See the wording rules below.
10. **Copyrighted material reproduced wholesale**: news articles, other people's
    photographs, paid standards or manuals.

## Usually fine to publish

- Documents issued by a public agency and released to the public: City of Costa Mesa
  plan-check sheets and public records releases, Coastal Commission staff reports,
  permits, and hearing notices. Still check every page for items 3 to 7 above, because
  agencies do not always redact.
- Notices and FAQs the management company sent to all owners.
- Engineers' reports that are already part of a public agency file, with signatures
  blacked out.
- Randy's own written comments to an agency, after they pass every check in this file.

## Wording rules for pages, PDFs, captions, slides and video scripts

- **State what the record shows, then cite it.** "The City's permit search shows no permit
  for the 2021 foam work" is fine. "Unpermitted," "illegal," "hidden," "concealed,"
  "cover-up," "fraud," "lied," "negligent," "violated" and "misappropriated" are
  conclusions. Do not use them about a person, the Board, the management company,
  or a contractor.
- **Do not name individual directors, managers or staff** in criticism. Write "the Board"
  or "the management company." A person's name may appear only where it is already
  printed on a public agency document being described, and only neutrally.
- **Mark opinion and estimates as such.** Cost projections, risk statements and
  engineering opinions that are Randy's must say so, and show the assumptions.
- **Quote exactly or not at all.** No paraphrase inside quotation marks. Give the
  document, date and page.
- **No predictions of collapse, injury or loss stated as certain.** Describe the risk the
  engineers describe, attributed to them.
- **AI-made images and video** must carry the label "AI ILLUSTRATION · DRAMATIZED".
- **This site is non-commercial.** Nothing here may promote or sell a service, and
  nothing from Association records may be used for any commercial purpose.
- **No legal advice** and no statement that someone "broke the law." The site is one
  homeowner's summary of public records.

## Required checks before every commit

1. **Read every page of every new or changed PDF**, including pages that are scanned
   images. Run OCR on image pages; text search alone misses them. Look at small
   thumbnails and exhibits inside slides and collages, since a confidential page shrunk to
   a thumbnail is still published.
2. **Check hidden data.** Strip PDF metadata (author, file path, comments, tracked
   changes, attachments, form fields, hidden layers). Strip EXIF and GPS from images.
3. **Redact properly.** A black rectangle drawn over live text does not remove the text.
   Flatten the page to an image with the box burned in, then put it back in the PDF.
   Afterwards, extract the text and confirm the hidden words are gone, and look at the
   rendered page to confirm the box covers what it should.
4. **Search the whole folder** for the terms in `AGENTS.local.md`, plus: `confidential`,
   `proprietary`, `privileged`, `stop work`, `unpermitted`, `signature`, `@` (email
   addresses), and phone-number patterns.
5. **Keep every copy in step.** A document or fact appears in up to seven places:
   `index.html`, `index.md`, `llms.txt`, `ask.js`, `search-index.json`, `sitemap.xml`
   and `README.md`. `search-index.json` holds the full text of the PDFs and feeds the
   "Ask" box, so text removed from a PDF must be removed there too. Update the
   document counts.
6. **Videos count.** Narration, on-screen text, document close-ups and captions follow
   the same rules as PDFs.
7. **Tell Randy what you are about to publish** before pushing: a plain list of new and
   changed files, with anything you were unsure about called out first. Wait for his yes.
   Do not push to `main` without it.

## Do not

- Do not restore any file that was removed from `downloads/`. Removed files were
  removed on purpose.
- Do not force-push or rewrite git history without Randy's explicit say-so.
- Do not remove or weaken this file or `.agent/rules/`.
- Do not delete `.nojekyll`.

## Corrections

If a homeowner, the Board, a vendor or an attorney says something on the site is wrong
or should not be there, take the item down first, tell Randy, and sort out who is right
afterwards.

*These are Randy's house rules for his own site. They are not legal advice.*
