import React from 'react'
import { CONSENT_KEY } from '@/lib/tracking'
import { hasTracking, type TrackingConfig } from '@/lib/trackingConfig'

/**
 * Sets up Google (gtag) and the Meta Pixel before the page hydrates. Both start with consent
 * denied: Google sends only cookieless pings and Meta sends nothing until the visitor accepts.
 */
export function TrackingScripts({ config }: { config: TrackingConfig }) {
  if (!hasTracking(config)) return null
  const { metaPixelId, gaId, adsId, adsLeadLabel } = config
  const googleIds = [gaId, adsId].filter(Boolean) as string[]

  const script = `
(function(){
  var consent = null;
  try { consent = localStorage.getItem(${JSON.stringify(CONSENT_KEY)}); } catch (e) {}
  var granted = consent === 'granted';
  window.__uefTracking = ${JSON.stringify({ adsId, adsLeadLabel })};
  ${
    googleIds.length
      ? `
  window.dataLayer = window.dataLayer || [];
  window.gtag = function(){ window.dataLayer.push(arguments); };
  var g = granted ? 'granted' : 'denied';
  gtag('consent', 'default', { ad_storage: g, ad_user_data: g, ad_personalization: g, analytics_storage: g });
  gtag('js', new Date());
  ${googleIds.map((id) => `gtag('config', ${JSON.stringify(id)}, { send_page_view: false });`).join('\n  ')}
  var gs = document.createElement('script'); gs.async = true;
  gs.src = 'https://www.googletagmanager.com/gtag/js?id=' + ${JSON.stringify(googleIds[0])};
  document.head.appendChild(gs);`
      : ''
  }
  ${
    metaPixelId
      ? `
  !function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?
  n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;
  n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;
  t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,
  document,'script','https://connect.facebook.net/en_US/fbevents.js');
  fbq('consent', granted ? 'grant' : 'revoke');
  fbq('init', ${JSON.stringify(metaPixelId)});`
      : ''
  }
})();`

  return <script id="uef-tracking" dangerouslySetInnerHTML={{ __html: script }} />
}
