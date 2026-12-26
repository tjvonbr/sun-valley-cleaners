"use client";

import { useEffect } from "react";

const STYLE_ATTR = "data-reviews-theme";

// Featurable renders its widget inside an open shadow root, so page CSS can't
// reach it. This watches for the widget and injects brand-colour overrides.
const CSS = `
  .summary-bar__btn { background-color: #9E3D26 !important; color: #FBF4EA !important; }
  .summary-bar__btn:hover { background-color: #C4643F !important; }
`;

// Leaves just the list of reviews: no heading, rating summary card or outer padding, so the
// page can supply its own section heading.
const LIST_ONLY_CSS = `
  .widget { padding-top: 0 !important; padding-bottom: 0 !important; }
  .widget > .title, .summary-bar { display: none !important; }
`;

export default function ReviewsTheme({
  widgetId,
  listOnly = false,
}: {
  widgetId: string;
  listOnly?: boolean;
}) {
  useEffect(() => {
    const container = document.getElementById(widgetId);
    if (!container) return;

    const apply = () => {
      const root = container.querySelector<HTMLElement>(".shadow-wrapper")?.shadowRoot;
      if (!root || root.querySelector(`style[${STYLE_ATTR}]`)) return;
      const style = document.createElement("style");
      style.setAttribute(STYLE_ATTR, "");
      style.textContent = listOnly ? CSS + LIST_ONLY_CSS : CSS;
      root.appendChild(style);
    };

    apply();
    const observer = new MutationObserver(apply);
    observer.observe(container, { childList: true, subtree: true });
    return () => observer.disconnect();
  }, [widgetId, listOnly]);

  return null;
}
