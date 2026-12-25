import { type SyncMessage } from "../sync";

export async function broadcastToTabs(message: SyncMessage): Promise<void> {
  const tabs = await chrome.tabs.query({});
  for (const tab of tabs) {
    if (tab.id === undefined) continue;
    chrome.tabs.sendMessage(tab.id, message).catch(() => undefined);
  }
}
