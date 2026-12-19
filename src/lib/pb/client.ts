import PocketBase from "pocketbase";
import { PUBLIC_POCKETBASE_URL } from "$app/env/public";

let pbInstance: PocketBase | null = null;

export function getPb(): PocketBase {
  if (!pbInstance) {
    const url = PUBLIC_POCKETBASE_URL || window.location.origin;
    pbInstance = new PocketBase(url);
    pbInstance.autoCancellation(false);
  }
  return pbInstance;
}
