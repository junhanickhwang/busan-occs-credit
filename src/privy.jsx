// Privy wallet login. Exposes window.bocWallet for the page script in index.html.
import { useEffect } from "react";
import { createRoot } from "react-dom/client";
import { PrivyProvider, usePrivy, useLogin, useConnectWallet, useModalStatus } from "@privy-io/react-auth";
import { toSolanaWalletConnectors, useWallets, useSignTransaction } from "@privy-io/react-auth/solana";
import { createSolanaRpc, createSolanaRpcSubscriptions } from "@solana/kit";

// Privy App IDs are public. Set it here or as VITE_PRIVY_APP_ID in Vercel.
const APP_ID = import.meta.env.VITE_PRIVY_APP_ID || "cmxe9bkfq00mx0gi9su3ejt9r";
const CHAIN = "solana:devnet";

function Bridge() {
  const { ready, authenticated, logout } = usePrivy();
  const report = (e) => window.dispatchEvent(new CustomEvent("boc-wallet-error", { detail: String(e?.message || e) }));
  const { login } = useLogin({ onError: report });
  const { connectWallet } = useConnectWallet({ onError: report });
  const { wallets } = useWallets();
  const { signTransaction } = useSignTransaction();
  const { isOpen } = useModalStatus();
  // Connect-only: no Privy sign-in step, so dashboard login-method settings cannot block it.
  const wallet = wallets[0];
  useEffect(() => {
    window.bocWallet = {
      kind: "privy",
      ready,
      authenticated,
      modalOpen: isOpen,
      address: wallet?.address || null,
      connect: () => connectWallet({ walletChainType: "solana-only" }),
      disconnect: async () => {
        await wallet?.disconnect?.();
        if (authenticated) await logout();
      },
      sign: async (bytes) => {
        if (!wallet) throw Error("Connect your wallet first.");
        const { signedTransaction } = await signTransaction({ transaction: bytes, wallet, chain: CHAIN });
        return signedTransaction;
      },
    };
    window.dispatchEvent(new Event("boc-wallet"));
  }, [ready, isOpen, authenticated, wallet?.address, login, logout, connectWallet, signTransaction]);
  return null;
}

let root;
// Mounts Privy once, on first use, and resolves when Privy is ready.
export function mount() {
  if (!APP_ID) return Promise.reject(Error("No Privy App ID is set."));
  if (!root) {
    const el = document.createElement("div");
    el.id = "boc-privy-root";
    document.body.append(el);
    root = createRoot(el);
    root.render(
      <PrivyProvider
        appId={APP_ID}
        config={{
          loginMethods: ["wallet"],
          appearance: { walletChainType: "solana-only", theme: "light", accentColor: "#0b6b5c" },
          externalWallets: { solana: { connectors: toSolanaWalletConnectors(), chain: CHAIN } },
          embeddedWallets: { solana: { createOnLogin: "users-without-wallets" } },
          solana: {
            rpcs: {
              [CHAIN]: {
                rpc: createSolanaRpc("https://api.devnet.solana.com"),
                rpcSubscriptions: createSolanaRpcSubscriptions("wss://api.devnet.solana.com"),
                blockExplorerUrl: "https://explorer.solana.com/?cluster=devnet",
              },
            },
          },
        }}
      >
        <Bridge />
      </PrivyProvider>
    );
  }
  return new Promise((resolve, reject) => {
    const t0 = Date.now();
    (function wait() {
      if (window.bocWallet?.ready) return resolve(window.bocWallet);
      if (Date.now() - t0 > 6000) return reject(Error("Privy did not finish loading. Check the allowed domains in the Privy dashboard."));
      setTimeout(wait, 100);
    })();
  });
}

// Removes Privy from the page, which also releases anything its window locked.
export function unmount() {
  root?.unmount();
  root = undefined;
  document.getElementById("boc-privy-root")?.remove();
  window.bocWallet = undefined;
}
