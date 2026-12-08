import { pathToFileURL } from 'node:url';
import { WEB_APP_URL } from '../src/data/forms.js';

// Anonymous, read-only probe. Never submit visitor data or send email.
export async function checkBackend(url = WEB_APP_URL, fetchImpl = fetch) {
  const endpoint = new URL(url);
  endpoint.searchParams.set('health', '1');
  const response = await fetchImpl(endpoint, {
    redirect: 'follow',
    credentials: 'omit',
    signal: AbortSignal.timeout(30000),
  });
  if (!response.ok) {
    throw new Error(`Backend returned HTTP ${response.status}. Check the deployment URL and deploy as the owner with access set to Anyone (including anonymous visitors).`);
  }
  if (!response.headers.get('content-type')?.includes('application/json')) {
    throw new Error('Backend returned HTML instead of JSON. Check Google sign-in restrictions and deployment permissions.');
  }
  const result = await response.json();
  if (result.service !== 'aixelerate-forms' || result.version !== '2') {
    throw new Error('Backend version is outdated or unrecognized. Deploy a new version of apps-script/Code.gs.');
  }
  if (result.ok !== true) {
    throw new Error('Backend cannot open its spreadsheet. Run setup in the bound Apps Script editor and verify the owner has access.');
  }
  return result;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  try {
    await checkBackend(process.argv[2] || WEB_APP_URL);
    console.log('Backend is publicly reachable and can open its spreadsheet. Row writes and email delivery still require an end-to-end submission check.');
  } catch (error) {
    console.error(`Backend check failed: ${error.message}`);
    process.exitCode = 1;
  }
}
