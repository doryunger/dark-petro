import { toActivityMatch } from "./entries";
import { activityImosUrl, activityUrl, trackUrl } from "./filters";
import type { ActivityMatch, ActivityRecord, Entry, Filter, HotSpotCollection, Meta, SanctionedDetection, TrackPoint } from "./types";

export async function fetchMetadata(): Promise<Meta> {
  const response = await fetch("/metadata");
  if (!response.ok) throw new Error(`metadata ${response.status}`);
  return response.json();
}

export async function fetchHotSpots(): Promise<HotSpotCollection> {
  const response = await fetch("/hot-spots");
  if (!response.ok) throw new Error(`hot spots ${response.status}`);
  const payload = (await response.json()) as HotSpotCollection;
  if (!Array.isArray(payload.features)) throw new Error("hot spots: unexpected reply");
  return payload;
}

export async function fetchTrack(imo: string, filter: Filter, signal?: AbortSignal): Promise<TrackPoint[]> {
  const response = await fetch(trackUrl(imo, filter), { signal });
  if (!response.ok) throw new Error(`track ${response.status}`);
  return (await response.json()).points;
}

export async function fetchActivities(imo: string, filter: Filter, signal?: AbortSignal): Promise<ActivityMatch[]> {
  const response = await fetch(activityUrl(imo, filter), { signal });
  if (!response.ok) throw new Error(`activities ${response.status}`);
  const payload = (await response.json()) as { activities: ActivityRecord[] };
  return payload.activities.map(toActivityMatch);
}

export async function fetchActivityImos(filter: Pick<Filter, "from" | "to">, signal?: AbortSignal): Promise<string[]> {
  const response = await fetch(activityImosUrl(filter), { signal });
  if (!response.ok) throw new Error(`activity imos ${response.status}`);
  const payload = (await response.json()) as { imos: string[] };
  return payload.imos;
}

export async function fetchSanctionedIndex(signal?: AbortSignal): Promise<SanctionedDetection[]> {
  const response = await fetch("/sanctioned-index", { signal });
  if (!response.ok) throw new Error(`sanctioned index ${response.status}`);
  const payload = (await response.json()) as { detections: [string, string | null, number, string][] };
  return payload.detections.map(([id, imo, t, source]) => ({ id, imo, t, source }));
}

export async function fetchPair(id: string, signal?: AbortSignal): Promise<Entry> {
  const response = await fetch(`/findings/${encodeURIComponent(id)}`, { signal });
  if (!response.ok) throw new Error(`finding ${response.status}`);
  const payload = (await response.json()) as { findings: ActivityRecord[] };
  return toActivityMatch(payload.findings[0]).entry;
}
