# BGC Signature

A React and TypeScript short-let website styled with Tailwind. The property photos are in `public/images`, and the gallery categories and amenities are in `src/main.tsx`. The palette lives in the Tailwind theme in `src/styles.css`.

## Local development

Run `npm install` and `npm run dev`. Run `npm run build` for the production browser files in `dist/client` and the site Worker in `dist/server/index.js`.

## Connect Google Sheets

1. Create or choose a Google spreadsheet and open **Extensions → Apps Script**. Paste the contents of `integration/Code.gs`.
2. Set the script properties `SPREADSHEET_ID` and `INQUIRY_SECRET`. The spreadsheet ID is the text between `/d/` and `/edit` in its URL. Use a long random secret.
3. Deploy as a [Google Apps Script web app](https://developers.google.com/apps-script/guides/web). Execute as the owner and allow **Anyone** to access the web app so the site server can call it. The script checks the secret before writing. The spreadsheet itself can remain private.
4. Set `GOOGLE_APPS_SCRIPT_URL` to the web app's `/exec` URL and `GOOGLE_APPS_SCRIPT_SECRET` to the same secret in the site's server environment. For local testing, put these values in an ignored `.env.local` file and restart Vite.
5. Submit a test inquiry and check that it appears in the **Inquiries** tab. The script creates that tab if needed.

The form shows a confirmation after the server confirms that Google saved the inquiry. It shows an unavailable message until the server environment is configured.

## Enable WhatsApp alerts for the owner

After saving a new inquiry, Apps Script can request a WhatsApp alert through Twilio. Repeated submissions with the same inquiry ID use the original sheet row and skip the alert. The alert contains a link to the private sheet, where the owner can read the guest's details.

1. [Register a WhatsApp sender with Twilio](https://www.twilio.com/docs/whatsapp/self-sign-up) and get the owner's consent to receive inquiry alerts. Give the owner access to the Google Sheet.
2. Create a text template without variables and [submit it for WhatsApp approval](https://www.twilio.com/docs/content/create-and-send-your-first-content-api-template). Suggested text: “A new inquiry was submitted on the BGC Signature website. Open the Inquiries sheet to review and respond.” Include the actual private Google Sheet link in the template.
3. In Apps Script, open **Project Settings → Script Properties** and add the settings below. Keep the API key and secret in Script Properties.

   | Property | Value |
   | --- | --- |
   | `TWILIO_ACCOUNT_SID` | Twilio Account SID (`AC…`) |
   | `TWILIO_API_KEY` | Twilio API Key SID (`SK…`) |
   | `TWILIO_API_SECRET` | Secret for that API key |
   | `TWILIO_WHATSAPP_FROM` | Registered Twilio WhatsApp sender in E.164 format, including `+` |
   | `OWNER_WHATSAPP_NUMBER` | Owner's WhatsApp number in the same format |
   | `TWILIO_WHATSAPP_CONTENT_SID` | Approved template's Twilio Content SID (`HX…`) |

4. Paste the updated `integration/Code.gs` into the existing Apps Script project. Run `doPost` once from the editor to authorize the external request permission. An editor run has no form submission and creates no inquiry. Edit the existing web app deployment to use a new version so its `/exec` URL stays the same. [Google Apps Script deployment guide](https://developers.google.com/apps-script/concepts/deployments)
5. Submit a test inquiry through the website and verify that it appears in the sheet and the owner receives the WhatsApp alert. Check **Apps Script → Executions** for request errors and [Twilio Messaging Logs](https://www.twilio.com/docs/messaging/guides/debugging-tools) for delivery status.

If Twilio rejects the request or the call throws an error, the inquiry stays saved and Apps Script logs the failure. Failed alerts have no automatic retry.

## Deploy to Vercel

Import the GitHub repository into Vercel. The tracked `vercel.json` sets the build command, browser output directory, and page routes. The `api/inquiries.js` function runs the same inquiry handler used locally.

In the Vercel project's environment variables, add `GOOGLE_APPS_SCRIPT_URL` and `GOOGLE_APPS_SCRIPT_SECRET` using the values from your local environment. Redeploy after setting them, then test an inquiry on the deployed Contact page.
