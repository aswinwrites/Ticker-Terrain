// Personal Ticker Terrain digest (Google Apps Script).
// Edit RECIPIENT and TICKERS, then run installDailyDigest once.
// First run establishes a baseline: no email. No data is sent to Ticker Terrain.
const ORIGIN = 'https://REPLACE-WITH-YOUR-PRODUCTION-URL';
const RECIPIENT = ''; // your own verified email address
const TICKERS = ['NVDA','RKLB']; // edit to your watchlist
const STATE_KEY = 'TT_SEEN_EVENT_IDS_V1';

function installDailyDigest() {
  validateConfig();
  dailyDigest(); // establishes baseline; subsequent run can send new events
  ScriptApp.getProjectTriggers().filter(t=>t.getHandlerFunction()==='dailyDigest').forEach(t=>ScriptApp.deleteTrigger(t));
  ScriptApp.newTrigger('dailyDigest').timeBased().everyDays(1).atHour(8).create();
}
function stopDailyDigest() {
  ScriptApp.getProjectTriggers().filter(t=>t.getHandlerFunction()==='dailyDigest').forEach(t=>ScriptApp.deleteTrigger(t));
}
function validateConfig() {
  if (!/^https:\/\/[a-z0-9.-]+$/i.test(ORIGIN) || ORIGIN.includes('REPLACE')) throw new Error('Set the production URL.');
  if (!/^[^\s@,]+@[^\s@,]+\.[^\s@,]+$/.test(RECIPIENT)) throw new Error('Set one email address.');
  if (!Array.isArray(TICKERS)||!TICKERS.length||TICKERS.some(t=>! /^[A-Z0-9.-]{1,10}$/.test(t))) throw new Error('Use valid ticker symbols.');
}
function dailyDigest() {
  validateConfig();
  const lock=LockService.getScriptLock();
  if(!lock.tryLock(5000)) return;
  try {
    const res=UrlFetchApp.fetch(ORIGIN+'/datasets/events.json',{muteHttpExceptions:true});
    if(res.getResponseCode()!==200) throw new Error('Feed unavailable; no email sent');
    const parsed=JSON.parse(res.getContentText());
    if(!Array.isArray(parsed.events)) throw new Error('Unexpected feed');
    const rows=parsed.events.filter(x=>TICKERS.includes(x.ticker)&&typeof x.id==='string'&&typeof x.title==='string'&&/^https:\/\//.test(x.url));
    const props=PropertiesService.getScriptProperties();
    const previous=props.getProperty(STATE_KEY);
    const seen=new Set(previous?JSON.parse(previous):[]);
    const fresh=rows.filter(x=>!seen.has(x.id));
    if(previous&&fresh.length) {
      if(MailApp.getRemainingDailyQuota()<1) throw new Error('Email quota unavailable');
      MailApp.sendEmail(RECIPIENT,'Ticker Terrain — '+fresh.length+' new selected disclosures',fresh.map(e=>e.date+' · '+e.kind+'\n'+e.title+'\n'+e.url).join('\n\n')+'\n\nThis is a personal digest of curated public data, not trade alerts. Disable using stopDailyDigest.');
    }
    rows.forEach(x=>seen.add(x.id));
    props.setProperty(STATE_KEY,JSON.stringify([...seen].slice(-200).map(x=>String(x).slice(0,180))));
  } finally {lock.releaseLock();}
}
