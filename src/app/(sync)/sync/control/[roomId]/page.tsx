import { SyncControllerScreen } from "@/components/sync/sync-controller-screen";

export const dynamic = "force-dynamic";

type ControlRouteProps = {
  params: Promise<{ roomId: string }>;
};

export default async function SyncControlPage({ params }: ControlRouteProps) {
  const { roomId } = await params;
  return <SyncControllerScreen roomId={roomId} />;
}
