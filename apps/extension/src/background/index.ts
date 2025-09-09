import { flags } from '@asterisk/shared';

chrome.runtime.onInstalled.addListener(() => {
  chrome.contextMenus.create({
    id: 'add-asterisk',
    title: 'Add Asterisk',
    contexts: ['selection']
  });
  chrome.alarms.create('sync', { periodInMinutes: 1 });
});

chrome.commands.onCommand.addListener((command) => {
  if (command === 'add-asterisk') {
    chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
      const tabId = tabs[0]?.id;
      if (tabId) chrome.tabs.sendMessage(tabId, { type: 'OPEN_COMPOSER' });
    });
  }
});

chrome.contextMenus.onClicked.addListener((info, tab) => {
  if (info.menuItemId === 'add-asterisk' && tab?.id) {
    chrome.tabs.sendMessage(tab.id, { type: 'OPEN_COMPOSER' });
  }
});

chrome.alarms.onAlarm.addListener((alarm) => {
  if (alarm.name === 'sync') {
    if (flags.CLOUDLESS_MODE) return;
    void runSync();
  }
});

chrome.runtime.onMessage.addListener((message, _sender, sendResponse) => {
  if (message?.type === 'PING') {
    sendResponse({ ok: true });
  }
});

async function runSync(): Promise<void> {
  try {
    // Pull device token, user, etc. For now, only flush pending queue locally
    const db = await import('../db/indexed');
    const pending = await db.db.pending.toArray();
    if (pending.length === 0) return;
    // TODO: push to web API (RLS-protected), then clear
    await db.db.pending.clear();
  } catch (err) {
    // eslint-disable-next-line no-console
    console.warn('sync error', err);
  }
}


