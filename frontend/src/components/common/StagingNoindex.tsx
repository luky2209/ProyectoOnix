import { useEffect } from "react";
import { config } from "../../lib/config";

export function StagingNoindex() {
  useEffect(() => {
    if (!config.noindex) return;
    let meta = document.querySelector('meta[name="robots"]') as HTMLMetaElement | null;
    if (!meta) {
      meta = document.createElement("meta");
      meta.name = "robots";
      document.head.appendChild(meta);
    }
    meta.content = "noindex, nofollow";
    document.title = "[STAGING] " + document.title;
  }, []);

  return null;
}
