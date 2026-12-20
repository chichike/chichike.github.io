import { hydrateRoot } from "react-dom/client";
import Journal from "./Journal";
import type { Page } from "./book";
import "./globals.css";

const page: Page = JSON.parse(document.getElementById("page")!.textContent!);
if (!page.archive && !page.article && /^#\/?archive$/.test(location.hash)) {
  location.replace("./archive.html");
}
if (page.article) page.article.html = document.querySelector(".prose")!.innerHTML;
hydrateRoot(document.getElementById("app")!, <Journal {...page} />);
