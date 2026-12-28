import { cookies, headers } from "next/headers";

import { getRootPageContent } from "@/content/root";
import { RootPage } from "@/components/site/root-page";
import { HOME_ENTRY_COOKIE } from "@/lib/experiments/home-entry";
import { resolveHomeEntry } from "@/lib/experiments/home-entry-server";
import { defaultLocale } from "@/lib/i18n";

type HomeProps = {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export default async function Home({ searchParams }: HomeProps) {
  const [requestHeaders, cookieStore, query] = await Promise.all([
    headers(),
    cookies(),
    searchParams,
  ]);
  const [content, homeEntry] = await Promise.all([
    getRootPageContent(defaultLocale),
    resolveHomeEntry({
      headers: requestHeaders,
      storedVariant: cookieStore.get(HOME_ENTRY_COOKIE)?.value,
      forcedVariant: query.home_entry,
    }),
  ]);

  return (
    <RootPage locale={defaultLocale} content={content} homeEntry={homeEntry} />
  );
}
