type PlausibleOptions = {
  props?: Record<string, string>;
  interactive?: boolean;
  u?: string;
};
type AnalyticsWindow = Window & {
  plausible?: (name: string, opts?: PlausibleOptions) => void;
  pbzCanTrack?: () => boolean;
};

export function trackPlausible(name: string, options: PlausibleOptions = {}) {
  if (typeof window === 'undefined') return;
  const w = window as AnalyticsWindow;
  if (!w.pbzCanTrack?.()) return;
  w.plausible?.(name, {
    ...options,
    u: window.location.origin + window.location.pathname,
  });
}

// Executed in both document shells before analytics. No user or query values
// leave this script; an opted-out or QA session never loads the tracker.
export const ANALYTICS_BOOTSTRAP = String.raw`(function(){
var w=window,d=document;
if(w.pbzCanTrack)return;
function canTrack(){
  try{
    if(location.hostname!=='phantombladezero.live' && location.hostname!=='www.phantombladezero.live')return false;
    if(navigator.webdriver===true || navigator.globalPrivacyControl===true || navigator.doNotTrack==='1')return false;
    var params=new URLSearchParams(location.search);
    if(params.get('shipsite_test')==='1'||params.get('qa')==='1'||params.get('probe')==='1'){
      try{sessionStorage.setItem('__SHIPSITE_PROBE','1');}catch(e){}
      return false;
    }
    if(sessionStorage.getItem('__SHIPSITE_PROBE')!==null || d.querySelector('[data-qa], [class*="__SHIPSITE_PROBE"]'))return false;
    // The installed legacy tracker also includes document.referrer in its
    // payload. Never load it if a full in-site search URL could be transmitted.
    if(d.referrer){var ref=new URL(d.referrer);if(ref.hostname===location.hostname && ref.searchParams.has('q'))return false;}
    return true;
  }catch(e){return false;}
}
w.pbzCanTrack=canTrack;
if(!canTrack())return;
w.plausible=w.plausible||function(){(w.plausible.q=w.plausible.q||[]).push(arguments);};
var lastPath=null;
function pageview(){if(!canTrack()||lastPath===location.pathname)return;lastPath=location.pathname;w.plausible('pageview',{u:location.origin+location.pathname});}
function start(){if(!canTrack())return;var s=d.createElement('script');s.src='https://plausible.shipsolo.io/js/script.manual.js';s.setAttribute('data-domain','phantombladezero.live');s.async=true;d.head.appendChild(s);pageview();}
if(d.readyState==='loading')d.addEventListener('DOMContentLoaded',start,{once:true});else start();
for(var method of ['pushState','replaceState']){var original=history[method];history[method]=function(old){return function(){var result=old.apply(this,arguments);pageview();return result;};}(original);}
w.addEventListener('popstate',pageview);
})();`;
