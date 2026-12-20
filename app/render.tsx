import { renderToString } from "react-dom/server";
import Journal from "./Journal";
import type { Page } from "./book";

export function render(page: Page) {
  return renderToString(<Journal {...page} />);
}
