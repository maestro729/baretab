// when extension installed or Chrome opened, start the timer.
chrome.runtime.onInstalled.addListener(() => {
  chrome.alarms.create("autoBackup", { periodInMinutes: 10 });
  takeAutoBackup(); // for testing purposes, take the first backup immediately.
});

chrome.runtime.onStartup.addListener(() => {
  chrome.alarms.create("autoBackup", { periodInMinutes: 10 });
});

chrome.alarms.onAlarm.addListener((alarm) => {
  if (alarm.name === "autoBackup") {
    takeAutoBackup();
  }
});

async function takeAutoBackup() {
  const tabs = await chrome.tabs.query({});
  const urls = tabs.map(tab => tab.url).filter(url => url && !url.startsWith("chrome://"));
  if (urls.length === 0) return;

  const data = await chrome.storage.local.get("autoBackups");
  const backups = data.autoBackups || [];

  // if the latest backup is the same as the original, don't bother saving it again.
  if (backups.length > 0 && JSON.stringify(backups[0].urls) === JSON.stringify(urls)) {
    return;
  }

  const newBackup = {
    time: new Date().toLocaleString(),
    urls: urls
  };

  // place the most recent backup first, keep a maximum of 10 backups.
  backups.unshift(newBackup);
  await chrome.storage.local.set({ autoBackups: backups.slice(0, 10) });
}