import { config } from "../../lib/config";

export function StagingBanner() {
  if (!config.noindex) return null;
  return (
    <div className="bg-amber-500 px-4 py-1 text-center text-xs font-semibold text-black">
      ENTORNO DE STAGING - NO PRODUCCION
    </div>
  );
}
