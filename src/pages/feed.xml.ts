import { news, project } from "../data/project.ts";
import { parseNewsDate } from "../lib/date.ts";

const xml = (text: string) => text.replaceAll("&", "&amp;")
  .replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll('"', "&quot;");

/**
 * Use the same validated publication day as rendered articles and the news
 * directory. Invalid dates must fail the static build, not publish an RSS
 * item on a silently normalized day.
 */
export const GET = () => new Response(`<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0"><channel><title>Scarp project news</title><link>${project.origin}/news/</link><description>Updates from the Scarp Programming Language project.</description><language>en</language>${news.map(item => `<item><title>${xml(item.title)}</title><link>${project.origin}${item.href}</link><guid isPermaLink="true">${project.origin}${item.href}</guid><pubDate>${parseNewsDate(item.date).toUTCString()}</pubDate><description>${xml(item.description)}</description></item>`).join("")}</channel></rss>`, { headers: { "Content-Type": "application/rss+xml; charset=utf-8" } });
