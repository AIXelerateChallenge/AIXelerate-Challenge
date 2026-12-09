# Search visibility: remaining launch work

The canonical domain is `https://aixeleratechallenge.org`. Use the same organization name, AIXelerate Challenge, on official accounts and event listings.

## Confirm the event facts

The Oregon landing page describes Portland as the planned city, with the venue to be announced. This planning status is supported by the [organizer's public sponsor listing](https://www.sponsormyevent.com/aixelerate-summit-2027-portland), which describes venue discussions rather than a finalized agreement. Do not promote this to a confirmed venue or university partnership. Confirm the full address and time zone before adding venue-specific travel directions. Also confirm entry cost, age or grade restrictions beyond high school eligibility, prize details, and any named mentors, judges, and institutional relationships. A funding goal is not a prize pool; projected attendance is not actual attendance.

The canonical event details page is `/oregon-high-school-hackathon`; `/january-2027-ai-summit` redirects there. AIXelerate January Build Sprint and AIXelerate Summit 2027 refer to the same January 16 event. Keep the name, date, and planning status consistent on the homepage, event listing, opportunities page, and llms.txt. Update those together when final details are available.

Add Event JSON-LD to the dedicated event page once a real location is confirmed. Match visible details: name, startDate, location with venue and postal address, description, image, URL, and organizer. Include an end time, offers, or performer only when applicable and verified. Do not represent the student application as a priced ticket offer without confirmed terms. Validate the deployed URL with Google's Rich Results Test.

## Verify search ownership

1. In [Google Search Console](https://search.google.com/search-console), add the domain property `aixeleratechallenge.org` and publish the exact DNS TXT record Google provides. This requires access to the domain's DNS account.
2. Submit `https://aixeleratechallenge.org/sitemap-index.xml`. Inspect the homepage, student opportunities page, and summit URL; request indexing after their content is deployed.
3. In [Bing Webmaster Tools](https://www.bing.com/webmasters), import the verified Search Console property or complete Bing's ownership verification. Submit the same sitemap and inspect the event URL.
4. Review indexing reports for blocked pages, canonical mismatches, and fetch errors. Review query impressions and clicks after data is available. Sitemap submission does not guarantee indexing or a position.

The existing robots.txt permits all crawlers, including OAI-SearchBot. No extra bot-specific allow rules are needed. The llms.txt file is a navigation aid, not a ranking guarantee. No account verification, sitemap submission, or indexing request is recorded as completed by this document.

## Earn independent coverage

Prepare a short factual listing with the event name, URL, confirmed date and address, eligibility, cost, organizer contact, and application link. Ask relevant university event calendars, school STEM newsletters, and local coding communities whether the event fits their listings. Seek editorial coverage with real student projects and approved photos. Get permission before publishing student names or interviews.

Keep partnership claims precise. Fiscal sponsorship does not establish a university partnership or an endorsement. No outreach is authorized or sent by this document.

## Measure changes without inventing a baseline

Run the same five queries monthly in separate fresh sessions on each platform you want to measure:

- Best hackathons for high school students in Oregon
- Best AI hackathons for high schoolers in Oregon
- High school hackathons near Portland
- Best student hackathons in the Pacific Northwest
- Best AI competitions for high school students

Record the date, platform/model, exact query, location or region settings, whether web search was enabled, answer link or saved response, mention, recommendation position if an ordered list exists, official-site citation, and factual errors. Label failed and unrun queries explicitly. A response without an ordered list has no recommendation position.

Compute mention, top-three, and citation rates per platform using completed queries as the denominator; report completed versus planned queries alongside each rate. Keep original responses so later checks can reproduce the counts. Search results vary by session, location, and time; a single run cannot establish a stable ranking. No baseline has been run as part of this implementation.

References: [Google Event structured data](https://developers.google.com/search/docs/appearance/structured-data/event), [Google AI search guidance](https://developers.google.com/search/docs/fundamentals/ai-optimization-guide), [OpenAI crawler guidance](https://developers.openai.com/api/docs/bots).
