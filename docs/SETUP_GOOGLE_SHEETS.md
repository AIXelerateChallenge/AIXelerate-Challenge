# Forms and email delivery

The site posts student and mentor applications from `/apply`, and enquiries from
`/contact`, to the Google Apps Script URL in `src/data/forms.js`.
`apps-script/Code.gs` saves submissions in separate Student, Mentor, and Contact
sheet tabs and sends a notification to **vishakh.a@aixeleratechallenge.org**.
Replies go to the visitor's email address. No Outlook integration is needed.

## Update the existing deployment

1. Open the Google Sheet connected to the existing forms, then **Extensions → Apps Script**.
2. Replace the script with the contents of `apps-script/Code.gs` and save.
3. Select **setup** in the editor's function dropdown and click **Run**, using
   the deployment owner's account. Approve spreadsheet and email permissions.
   This stores the bound sheet's ID in the server-only `SPREADSHEET_ID` Script
   Property; it does not write a submission or send email. Do this once before
   deploying, and repeat it if the script is copied to another Sheet.
   For a standalone script, set `SPREADSHEET_ID` manually in **Project Settings →
   Script properties** to the destination spreadsheet ID (between `/d/` and
   `/edit` in its URL); the deploying account must have edit access to that Sheet.
4. Choose **Deploy → Manage deployments → Edit → New version → Deploy**.
   Set **Execute as: Me** (the owner) and **Who has access: Anyone** so visitors
   can submit without signing into Google. In manifest terms these are
   `executeAs: "USER_DEPLOYING"` and `access: "ANYONE_ANONYMOUS"`.
   `ANYONE` in the manifest means signed-in users only. See Google's
   [deployment access reference](https://developers.google.com/apps-script/manifest/web-app-api-executable).
   Updating the existing deployment preserves the URL already in the site.
5. If Google issues a different deployment URL, update `WEB_APP_URL` in
   `src/data/forms.js` and rebuild the site.

Saving the script alone does not update the deployed endpoint. The old script
does not accept contact enquiries or send email notifications.

## Verify after deployment

- Run `npm test` and `npm run build` for local regression checks.
- Run `npm run check:backend` to check the deployed URL anonymously. This
  read-only check follows Google's redirects and verifies the current backend
  version and spreadsheet access. It fails on HTTP 403, sign-in HTML, old code,
  or missing spreadsheet configuration. It does not write rows or send email.
  To check a replacement URL before changing the site, run
  `npm run check:backend -- 'https://script.google.com/macros/s/DEPLOYMENT_ID/exec'`.
- Submit one clearly marked test enquiry with a reply address you control.
- Confirm a Contact row appears and the notification arrives at Vishakh's inbox.
- Confirm Reply addresses the submitter, then check a student and mentor application.
- Check each homepage pathway preselects the intended contact topic.

Local automated checks use mocks and do not send real email. Delivery to the
inbox still needs verification after deployment.

## Diagnosed outage (2026-10-17)

The endpoint embedded in the live `/contact` page returned HTTP **403** with
Google's **Access Denied / You need access** page for both an anonymous GET and
an empty POST. Google rejected the requests before the form handler could run.
Changing frontend CORS settings cannot repair the deployment's access policy.
The owner must repair the deployment in step 4, or issue a replacement public
deployment URL. If the domain's policy prevents anonymous web apps, its Google
Workspace administrator must resolve that restriction.

The repository also used `getActiveSpreadsheet()` in web request handlers.
Google documents that bound-script active-container methods are
[unavailable in web apps](https://developers.google.com/apps-script/guides/bound).
Requests now use `openById()` with the configured Script Property. Only the
manual editor setup uses the active spreadsheet. Regression tests simulate the
web app with no active spreadsheet; the previous implementation fails them.

GitHub Pages only deploys the static site; it does **not** publish `Code.gs`.
Local tests passing therefore cannot establish that the deployed Google backend
is working. Run the anonymous probe after each Apps Script deployment, followed
by the form and inbox checks above. The health endpoint exposes no sheet ID,
spreadsheet name, or submission contents, and does not enable the export endpoint.

## Failure handling and access

Submissions are saved before email is attempted. If email delivery fails, the
contact page reports that the message was saved and offers the direct email
address. Check the sheet and Apps Script execution logs for notifications that
could not be sent.

The optional `TOKEN` is for server-side exports only. With a blank token the GET
endpoint denies access; never place an export token in the public site.
Use the Google Sheet directly to review submissions.

When adding fields, update both the form and `SHEET_CONFIG`. Preserve the column
order of existing tabs or migrate their headers and rows before deploying.
