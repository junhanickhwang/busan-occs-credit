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
  const wallet = authenticated ? wallets[0] : undefined;
  useEffect(() => {
    window.bocWallet = {
      kind: "privy",
      ready,
      authenticated,
      modalOpen: isOpen,
      address: wallet?.address || null,
      connect: () => (authenticated ? connectWallet({ walletChainType: "solana-only" }) : login()),
      disconnect: () => logout(),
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

if (APP_ID) {
  const el = document.createElement("div");
  document.body.append(el);
  createRoot(el).render(
    <PrivyProvider
      appId={APP_ID}
      config={{
        loginMethods: ["wallet", "email"],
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
