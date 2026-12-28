/* Poly-Glot knowledge-center GA4 and AI referral tracking. No cookies beyond standard GA4. */
(function () {
  'use strict';
  var measurementId = 'G-MECD55W2RG';
  if (window.__polyglotDiscoveryAnalytics) return;
  window.__polyglotDiscoveryAnalytics = true;
  var providers = [
    ['chatgpt', /(^|\.)chatgpt\.com$|(^|\.)chat\.openai\.com$/],
    ['perplexity', /(^|\.)perplexity\.ai$/],
    ['copilot', /(^|\.)copilot\.microsoft\.com$/],
    ['gemini', /(^|\.)gemini\.google\.com$/],
    ['claude', /(^|\.)claude\.ai$/],
    ['grok', /(^|\.)grok\.com$/],
    ['you_com', /(^|\.)you\.com$/],
    ['poe', /(^|\.)poe\.com$/],
    ['phind', /(^|\.)phind\.com$/],
    ['mistral', /^chat\.mistral\.ai$/],
    ['duckduckgo_ai', /(^|\.)duck\.ai$/],
    ['meta_ai', /(^|\.)meta\.ai$/]
  ];
  function providerFor(host) {
    host = (host || '').toLowerCase();
    for (var i = 0; i < providers.length; i++) {
      if (providers[i][1].test(host)) return providers[i][0];
    }
    return '';
  }
  function getReferrerHost() {
    try { return new URL(document.referrer).hostname; } catch (_) { return ''; }
  }
  function send(event, params) {
    if (typeof window.gtag === 'function') window.gtag('event', event, params);
  }
  // Route only to reviewed custom pages and Apple-generated campaign tokens.
  // The verified default campaign stays available even if the CPP snapshot cannot load.
  var intent = document.querySelector('meta[name="pg-intent"]')?.content || ({
    'compare-ai-tools.html':'compare',
    'prompt-templates.html':'templates',
    'multilingual-ai-workspace.html':'multilingual',
    'mcp-integrations.html':'mcp',
    'privacy-and-pricing.html':'pricing'
  }[location.pathname.split('/').pop()] || 'home');
  var liveProductPages = {};
  var defaultCampaign = new URL("https://apps.apple.com/app/apple-store/id6804499285?pt=128126578&ct=pg-product-site&mt=8");
  function freshProductPages(snapshot, now) {
    const checked=Date.parse(snapshot?.checked_at);
    if(snapshot?.schema!==1||snapshot.source!=='app_store_connect'||snapshot.appStoreId!=='6804499285'||!Number.isFinite(checked)||checked>now+300000||now-checked>48*3600000)return {};
    const result={};
    for(const [intent,p] of Object.entries(snapshot.approvedProductPages||{}))if(['compare','multilingual','templates','duo'].includes(intent)&&p?.approved===true&&/^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/i.test(p.id||''))result[intent]=p;
    return result;
  }
  function locale() {
    var code = String(window._pgI18n?.curLang?.() || document.documentElement.lang || 'en').toLowerCase().replace(/_/g,'-');
    return /^[a-z]{2}(?:-[a-z]{2,4})?$/.test(code) ? code : 'en';
  }
  function placement(a) {
    return a.dataset.pgCta || (a.closest('nav')?'nav':a.closest('footer')?'footer':a.closest('#pricing')?'pricing':'body');
  }
  function route(a, url) {
    // Explicit platform/version and existing custom page links retain their destinations.
    if (url.searchParams.has('ppid') || a.hasAttribute('data-pg-release') || a.dataset.appStoreTarget==='mac') return url;
    if (url.searchParams.has('ct') && url.searchParams.get('ct')!==defaultCampaign.searchParams.get('ct')) return url;
    var isMac=/Macintosh/.test(navigator.userAgent) && !(navigator.maxTouchPoints>1);
    var chosenIntent=a.dataset.pgIntent||intent;
    var page = liveProductPages[chosenIntent];
    // Fresh approved CPP evidence retains intent routing, without claiming a distinct campaign.
    if (!isMac && page?.approved===true && /^[a-f0-9-]{36}$/i.test(page.id||'')) {
      var custom=new URL('https://apps.apple.com/us/app/poly-glot-ai-workspace/id6804499285');
      custom.searchParams.set('ppid',page.id);
      return custom;
    }
    // The sole default campaign is the exact Apple-generated product-site link.
    // Preserve separately supplied non-default attribution rather than inventing identifiers.
    return new URL(defaultCampaign.href);
  }
  function init() {
    // The dashboard's Apple-authorized read-only workflow publishes only approved public IDs.
    // Read directly from the public repository so a Pages deployment delay cannot create stale links.
    fetch('https://raw.githubusercontent.com/hmoses/poly-glot-dashboard/main/data/public-product-pages.json',{cache:'no-cache'}).then(r=>r.ok?r.json():null).then(c=>{liveProductPages=freshProductPages(c,Date.now());}).catch(()=>{});
    var externalTag = document.querySelector('script[src*="googletagmanager.com/gtag/js?id=' + measurementId + '"]');
    if (!externalTag) {
      window.dataLayer = window.dataLayer || [];
      if (typeof window.gtag !== 'function') {
        window.gtag = function () { window.dataLayer.push(arguments); };
      }
      window.gtag('js', new Date());
      window.gtag('config', measurementId);
      var tag = document.createElement('script');
      tag.async = true;
      tag.src = 'https://www.googletagmanager.com/gtag/js?id=' + measurementId;
      document.head.appendChild(tag);
    }
    var referrer = getReferrerHost();
    var aiProvider = providerFor(referrer);
    var detection = aiProvider ? 'referrer' : '';
    try {
      var source = (new URLSearchParams(location.search).get('utm_source') || '').toLowerCase().replace(/[^a-z0-9]/g, '');
      var knownSources = {
        chatgpt:'chatgpt', openaichat:'chatgpt', perplexity:'perplexity',
        claude:'claude', copilot:'copilot', bingchat:'copilot',
        gemini:'gemini', grok:'grok', mistral:'mistral',
        duckduckgoai:'duckduckgo_ai', duckai:'duckduckgo_ai',
        youcom:'you_com', poe:'poe', phind:'phind', metaai:'meta_ai'
      };
      if (knownSources[source]) { aiProvider = knownSources[source]; detection = 'utm'; }
    } catch (_) {}
    if (!aiProvider && referrer && referrer !== location.hostname) {
      try { sessionStorage.removeItem('pg_ai_source'); } catch (_) {}
    }
    if (aiProvider) {
      try { sessionStorage.setItem('pg_ai_source', aiProvider); } catch (_) {}
      send('ai_referral_landing', { ai_provider: aiProvider, ai_detection: detection, landing_page: location.pathname, page_path: location.pathname, transport_type: 'beacon' });
    }
    document.addEventListener('click', function (e) {
      var a = e.target.closest && e.target.closest('a[href]');
      if (!a) return;
      var target;
      try { target = new URL(a.href, location.href); } catch (_) { return; }
      if(target.origin===location.origin&&target.pathname.endsWith('/web-preview.html')){send('web_preview_click',{page_path:location.pathname,landing_intent:intent,site_locale:locale(),cta_placement:placement(a),transport_type:'beacon'});return;}
      if (target.hostname !== 'apps.apple.com') return;
      if (!/id6804499285(?:$|\/)/.test(target.pathname)) return;
      target=route(a,target);
      a.href=target.href;
      // One event per link activation, all surfaces. No prompts or account identifiers.
      send('app_store_click', { link_url: target.href, page_path: location.pathname, landing_intent:a.dataset.pgIntent||intent, site_locale:locale(), cta_placement:placement(a), device:target.searchParams.get('mt')==='12'||(/Macintosh/.test(navigator.userAgent)&&!(navigator.maxTouchPoints>1))?'macos':'ios', campaign:target.searchParams.get('ct')||'unconfigured', transport_type:'beacon' });
      var assistedSource = '';
      try { assistedSource = sessionStorage.getItem('pg_ai_source') || ''; } catch (_) {}
      if (assistedSource) {
        send('ai_assisted_app_store_click', { ai_provider: assistedSource, page_path: location.pathname, transport_type: 'beacon' });
      }
    }, false);
  }
  init();
})();
