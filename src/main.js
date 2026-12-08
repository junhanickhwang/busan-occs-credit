// Small entry: Privy (large) is only downloaded when someone clicks Connect wallet.
const load = () => import("./privy.jsx");
window.bocPrivy = {
  mount: () => load().then((m) => m.mount()),
  unmount: () => load().then((m) => m.unmount()),
};
window.dispatchEvent(new Event("boc-privy-available"));
// Show which build is running, to tell a fresh deploy from a cached page.
const tag = document.createElement("div");
tag.style.cssText = "margin-top:8px;opacity:.6";
tag.textContent = "Build " + __BUILD__;
document.querySelector("footer .w")?.append(tag);
