# Banking Roadmap — Encrypted Visualization

🔐 **Live site:** https://gaurav-pasi.github.io/Visualizer/

A single-page visual companion to a complete banking-exam preparation roadmap (SBI / IBPS / RBI / NABARD / Bank of Maharashtra, Aug 2026 wave). The repo is public; **the data is end-to-end encrypted** — content cannot be read without the access password.

## Encryption

| Property | Value |
|---|---|
| Cipher | AES-GCM 256 |
| Key derivation | PBKDF2-HMAC-SHA256 |
| Iterations | 250,000 |
| Auth tag | 128-bit (AES-GCM standard) |
| Bundle file | `bundle.enc.js` |

On page load:
1. The browser fetches the encrypted bundle.
2. The user enters the access password into the lock screen.
3. The browser derives a key via PBKDF2 (SubtleCrypto), then decrypts AES-GCM in memory.
4. Decrypted JSON is parsed → renderers populate every section.
5. The password is held in `sessionStorage` so a refresh doesn't re-prompt.

The plaintext source files (`data.js`, the source markdown, the encryption script) are **not in the repo**. They live only on the author's machine.

## Stack

- Plain HTML + Tailwind CSS (CDN) + vanilla JavaScript
- Web Crypto API (SubtleCrypto) for decryption
- No build step — open `index.html` in a browser

## Run locally

```bash
# Any static server works
npx serve .
# or
python -m http.server 8000
```

Visit `http://localhost:8000` and enter the access password to view content.

## Deploy as GitHub Pages

1. Push to GitHub (already configured).
2. Repo → **Settings** → **Pages** → Source: **Deploy from a branch** → Branch: **main** / **/(root)** → Save.
3. Wait ~1 min — site goes live at `https://<username>.github.io/Visualizer/`.

## Repo contents

```
Visualizer/
├── index.html        # Layout + lock screen + markdown modal
├── styles.css        # Custom styles + dark mode
├── script.js         # Decrypt flow + section renderers
├── bundle.enc.js     # Encrypted JSON payload (data + markdown)
├── .nojekyll         # Tells GH Pages: serve as static
├── .gitignore
└── README.md
```

## Sections (all gated behind password)

- Live exam countdowns (RBI Grade B notification, SBI PO, IBPS PO, IBPS Clerk)
- Banking Exam Universe — eligibility-filtered exam grid
- Exam calendar timeline (Apr 2026 → Jan 2027)
- BSc IT eligibility checker
- Detailed syllabus (accordion: prelims vs mains)
- Best YouTube playlists (tabbed by subject)
- Best paid courses (Adda247, Oliveboard, Anuj Jindal, EduTap, ixamBee, PW)
- 16-week roadmap (phases + day-split + week-by-week table)
- Topper interviews (video card grid)
- Daily habits + 7-day action items
- Floating "View source MD" button → markdown modal

## Disclaimer

Exam dates and notifications are tentative — always verify with official sources before applying:
- [ibps.in](https://www.ibps.in)
- [sbi.co.in/careers](https://www.sbi.co.in/careers)
- [opportunities.rbi.org.in](https://opportunities.rbi.org.in)
- [nabard.org](https://www.nabard.org)
