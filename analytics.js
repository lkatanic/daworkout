// Counts visits with Google Analytics, only for someone who says yes. Until then nothing is loaded
// from Google and no cookie is set. The answer is kept on this device, and "Cookie choice" in the
// footer asks again. Asked everywhere, not only where the law says to, as the page can't tell where
// it's being read without asking someone else.
(() => {
  const ID = "G-H8WTWDXPC0";
  const KEY = "analytics";
  const DENIED = { ad_storage: "denied", ad_user_data: "denied", ad_personalization: "denied" };

  window.dataLayer = window.dataLayer || [];
  function gtag() { window.dataLayer.push(arguments); }

  // Private browsing can refuse storage: then it's asked again on the next page.
  const saved = () => { try { return localStorage.getItem(KEY); } catch { return null; } };
  const save = (answer) => { try { localStorage.setItem(KEY, answer); } catch {} };

  let loaded = false;
  function start() {
    window[`ga-disable-${ID}`] = false;
    if (loaded) return gtag("consent", "update", { analytics_storage: "granted" });
    loaded = true;
    // Consent Mode: counting visits is allowed by now, and anything for ads never is.
    gtag("consent", "default", { ...DENIED, analytics_storage: "granted" });
    gtag("js", new Date());
    gtag("config", ID, { allow_google_signals: false, allow_ad_personalization_signals: false });
    const script = document.createElement("script");
    script.async = true;
    script.src = `https://www.googletagmanager.com/gtag/js?id=${ID}`;
    document.head.append(script);
  }

  // A no after a yes: stop counting, and take back the cookies it set.
  function stop() {
    window[`ga-disable-${ID}`] = true;
    if (loaded) gtag("consent", "update", { analytics_storage: "denied" });
    const host = location.hostname;
    const domains = ["", ...host.split(".").map((_, i, parts) => parts.slice(i).join("."))];
    for (const cookie of document.cookie.split("; ")) {
      const name = cookie.split("=")[0];
      if (!name.startsWith("_ga")) continue;
      for (const domain of domains) {
        document.cookie = `${name}=; Max-Age=0; path=/${domain ? `; domain=${domain}` : ""}`;
      }
    }
  }

  function ask() {
    if (document.querySelector(".consent")) return;
    const privacy = document.body.dataset.privacy;
    const banner = document.createElement("section");
    banner.className = "consent";
    banner.setAttribute("aria-label", "Cookies");
    banner.innerHTML = `
      <p>Can this site count your visit? It uses Google Analytics, which sets cookies. <a href="${privacy}">Privacy policy</a></p>
      <div><button type="button" value="no">No</button><button type="button" value="yes">Yes</button></div>`;
    banner.addEventListener("click", ({ target }) => {
      if (!target.value) return;
      save(target.value);
      target.value === "yes" ? start() : stop();
      banner.remove();
    });
    document.body.append(banner);
  }

  document.querySelector("[data-cookie-choice]")?.addEventListener("click", ask);
  const answer = saved();
  if (answer === "yes") start();
  else if (answer !== "no") ask();
})();
