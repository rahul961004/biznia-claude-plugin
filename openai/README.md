# Biznia on ChatGPT

| | Folder | Upload | Server |
|---|---|---|---|
| Customer: `Biznia` | [biznia](biznia) | [biznia.zip](biznia.zip) | `https://book.biznia.ca/api/mcp` |
| Owner: `Biznia Business` | [biznia-business](biznia-business) | [biznia-business.zip](biznia-business.zip) | `https://biznia-mcp.vercel.app/api/mcp/business` |

The customer plugin has its own address because OpenAI checks ownership with one token per address, and the other address holds the owner plugin's token. On `book.biznia.ca` the server also leaves out the tools for joining Biznia, claiming a business (it takes a one-time code, which OpenAI does not allow) and approving review photos.

The owner plugin in review at OpenAI is version 1.0.2, with a shorter listing and no skill. The `biznia-business` folder here is an older copy.

## Submitting the customer plugin

1. The server change for `book.biznia.ca` is merged and live.
2. `book.biznia.ca` is added to the server's Vercel project, with its DNS record in Cloudflare.
3. `https://book.biznia.ca/api/oauth/google/callback` is in Supabase's Redirect URLs, so Google sign-in works there.
4. On platform.openai.com/plugins, choose "Upload new or existing plugin" and upload `biznia.zip`.
5. Save the token OpenAI shows as `OPENAI_APPS_CHALLENGE_CUSTOMER` on Vercel, and redeploy. Do not change `OPENAI_APPS_CHALLENGE`.
6. Connect the server, sign in with the reviewer account, and wait for the scan.
7. Run the five test cases in ChatGPT on that account and record the screen. OpenAI requires a video link.
8. In Review details, add the video link and the reviewer sign-in, then submit.

The reviewer account sees "Biznia Review Test Shop", which no one else sees in search. The test cases work whether Stripe is in test or live mode.

**Never put a password, code or key in this folder. The repository is public.**

## Changing the package

Edit the files in `biznia/`, raise `version` in `plugin.json`, then run this from `openai/biznia`:

`rm -f ../biznia.zip && zip -rX ../biznia.zip LICENSE README.md plugin.json mcp.json assets`
