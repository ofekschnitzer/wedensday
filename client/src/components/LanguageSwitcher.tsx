import { useState } from "react";
import { LANGUAGES } from "../i18n";
import { useLanguage } from "../LanguageContext";

export default function LanguageSwitcher() {
  const { language, setLanguage, t } = useLanguage();
  const [open, setOpen] = useState(false);

  return (
    <div className="language-switcher">
      {open && (
        <ul className="language-menu">
          {LANGUAGES.map((l) => (
            <li key={l.code}>
              <button
                className={l.code === language ? "active" : ""}
                onClick={() => {
                  setLanguage(l.code);
                  setOpen(false);
                }}
              >
                {l.label}
              </button>
            </li>
          ))}
        </ul>
      )}
      <button
        className="language-switcher-toggle"
        onClick={() => setOpen((prev) => !prev)}
        aria-label={t("chooseLanguage")}
        title={t("chooseLanguage")}
      >
        🌐
      </button>
    </div>
  );
}
