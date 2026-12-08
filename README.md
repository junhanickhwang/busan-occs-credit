# BocWon


BocWon (복원, "restoration") issues BOC (Busan OCCS Credit) tokens.
Carbon captured at sea, credited on-chain. A static single-page site (Home, About, Console) that records shipboard carbon capture on Solana devnet through Phantom.

Hackathon project. BOC is not a certified carbon credit.

## How the Console works on devnet

It uses only programs that already exist on every Solana cluster, so no deployment is needed:

- **Create BOC token**: creates an SPL token mint (3 decimals). The wallet that creates it becomes the mint authority, which is the verifier.
- **Register vessel / Submit report**: an SPL Memo (`BOC1 register <imo>`, `BOC1 report <imo> <voyage> <tonnes>`).
- **Verify and mint**: mints `tonnes` BOC to the vessel owner, plus a `BOC1 verify` memo. Only the mint authority can do this.
- **Retire credits**: burns BOC from your wallet, plus a `BOC1 retire` memo.

Every action also sends a 0-lamport transfer to the shared record address
`2oz6JNyb1bt9ePwzjizFJyd354ZueBsF4DX3q6RcvhA1`, so all BOC activity shows on that address in Solana Explorer (devnet). The page rebuilds the vessel and report tables from that history. Mint and burn are enforced on-chain by the token program; the vessel and report rules are checked by the page.

## Deploy

Vercel deploys every push to `main` automatically (no build step).

## Wallet login (Privy)

`src/privy.jsx` adds Privy login (Solana wallets and email with an embedded wallet) and exposes it to the page as `window.bocWallet`. Set the Privy App ID in `src/privy.jsx` or as `VITE_PRIVY_APP_ID` in Vercel. Without one, the page falls back to Phantom.

Local dev: `npm install && npm run dev`.
