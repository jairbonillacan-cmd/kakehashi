import type { BridgeMode } from "../domain/types.ts";

interface BridgeGlossProps {
  readonly en: string;
  readonly esMx: string;
  readonly mode: BridgeMode;
  readonly hero?: boolean;
}

/**
 * Displays parallel English and Mexican Spanish glosses respecting global BridgeMode
 * and proper BCP-47 language attributes (`lang="en"` / `lang="es-MX"`).
 */
export function BridgeGloss({ en, esMx, mode, hero = false }: BridgeGlossProps) {
  const textClass = hero ? "kh-gloss-text kh-gloss-text--hero" : "kh-gloss-text";

  return (
    <div className="kh-gloss-stack">
      {(mode === "both" || mode === "es-MX") && (
        <div className="kh-gloss-row">
          <span className="kh-gloss-code">ES-MX</span>
          <span lang="es-MX" className={textClass}>
            {esMx}
          </span>
        </div>
      )}
      {(mode === "both" || mode === "en") && (
        <div className="kh-gloss-row">
          <span className="kh-gloss-code">EN</span>
          <span lang="en" className={textClass}>
            {en}
          </span>
        </div>
      )}
    </div>
  );
}
