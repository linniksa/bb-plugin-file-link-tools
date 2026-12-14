import { useEffect, useState } from "react";
import { resolveLocale } from "./messages.ts";

function currentLocale() {
  return resolveLocale(document.documentElement.lang || navigator.language);
}

export function useLocale() {
  const [locale, setLocale] = useState(currentLocale);
  useEffect(() => {
    const update = () => setLocale(currentLocale());
    const observer = new MutationObserver(update);
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ["lang"] });
    window.addEventListener("languagechange", update);
    update();
    return () => {
      observer.disconnect();
      window.removeEventListener("languagechange", update);
    };
  }, []);
  return locale;
}
