import { SyncDisplayScreen } from "@/components/sync/sync-display-screen";

export const dynamic = "force-dynamic";

type DisplayRouteProps = {
  params: Promise<{ roomId: string }>;
  searchParams: Promise<{ mode?: string }>;
};

export default async function SyncDisplayPage({
  params,
  searchParams,
}: DisplayRouteProps) {
  const { roomId } = await params;
  const resolvedSearch = await searchParams;
  const mode =
    resolvedSearch.mode === "transparent" ? "transparent" : "fullscreen";

  return <SyncDisplayScreen roomId={roomId} mode={mode} />;
}
