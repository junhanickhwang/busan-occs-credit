// Small entry: Privy (large) is only downloaded when someone clicks Connect wallet.
const load = () => import("./privy.jsx");
window.bocPrivy = {
  mount: () => load().then((m) => m.mount()),
  unmount: () => load().then((m) => m.unmount()),
};
window.dispatchEvent(new Event("boc-privy-available"));
