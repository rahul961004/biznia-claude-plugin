# Biznia on Muse

Everything for the two Muse connector submissions. **Nothing here has been submitted.**

Muse connects to Biznia's hosted server. It takes no code package, so this folder holds only the answers, documents and icon.

| | Customer: `Biznia` | Owner: `Biznia for Business` |
|---|---|---|
| Form answers | [customer/form.json](customer/form.json) | [business/form.json](business/form.json) |
| Tool documentation | [customer/TOOLS.md](customer/TOOLS.md) | [business/TOOLS.md](business/TOOLS.md) |
| Reviewer guide | [customer/REVIEWER-GUIDE.md](customer/REVIEWER-GUIDE.md) | [business/REVIEWER-GUIDE.md](business/REVIEWER-GUIDE.md) |

Both use [icon.png](icon.png): 1024 × 1024, square corners, solid background.

## When the server's tools change

1. Change the tool once, in the server.
2. Run `node muse/build.mjs`. It reads the live server and rewrites both TOOLS.md files.
3. If it stops, it says why: a new writing tool needs one line in `effects.json`, and a line in the reviewer guide.

`node muse/build.mjs --check` changes nothing and fails if the documents are out of date. It also checks the form's length limits, that every example prompt uses real tools, and that the reviewer guides cover every tool.

TOOLS.md is generated. Edit `intro.md`, `common.md` or `effects.json` instead.

## Before submitting

- [ ] Server pull requests for the ownership check, the hidden test business and the new prices are merged and live
- [ ] The pricing and terms pages on biznia.ca show the same prices as the documents here
- [ ] The two reviewer sign-ins exist and the test business is switched on for them
- [ ] Every step of both reviewer guides has been run on those sign-ins
- [ ] `node muse/build.mjs --check` passes
- [ ] A payment has been tried from a real Muse account, up to Muse asking for approval
- [ ] Name (as on government ID) and company email are filled in on the form by the person submitting
- [ ] Ownership-check codes from Muse are added to the server within 7 days of being issued

**Never put a password, code or key in this folder. The repository is public.**
