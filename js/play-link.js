/* Google Play buttons that also work inside Instagram, Facebook and other apps that open links in a small browser of their own.
   On Android the button asks the phone to open the Play Store app directly; if nothing happens, the page shows how to get out. */
(function () {
  var ID = 'com.killswitchinteractive.redlinerush', WEB = 'https://play.google.com/store/apps/details?id=' + ID, ua = navigator.userAgent || '';
  var android = /Android/i.test(ua), ios = /iPhone|iPad|iPod/i.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1), inApp = /Instagram|FBAN|FBAV|FB_IAB|Threads|Snapchat|musical_ly|TikTok|Line\/|; wv\)/i.test(ua);
  document.documentElement.className += (android ? ' is-android' : ios ? ' is-ios' : ' is-desktop') + (inApp ? ' in-app' : '');
  var state = function (s) { var e = document.getElementById('state'); if (e) e.textContent = s; }, auto = document.body.hasAttribute('data-open') && !/[?&]stay\b/.test(location.search);
  if (ios) return;
  var REST = 'id=' + ID, OPEN = 'intent://details?' + REST + '#Intent;scheme=market;package=com.android.vending;S.browser_fallback_url=' + encodeURIComponent(WEB) + ';end';
  var gone = false, stuck = function () { var h = document.getElementById('stuck'); if (h && h.hidden) { h.hidden = false; h.scrollIntoView({ block: 'end', behavior: 'smooth' }); } };
  document.addEventListener('visibilitychange', function () { if (document.hidden) gone = true; }); window.addEventListener('blur', function () { gone = true; });
  /* asked from inside a hidden frame, so an app that refuses can't replace this page with an error page */
  function quietly(url) { try { var f = document.createElement('iframe'); f.style.display = 'none'; f.src = url; document.body.appendChild(f); setTimeout(function () { f.remove(); }, 3000); } catch (e) {} }
  function open(tapped) {
    gone = false; quietly('market://details?' + REST);
    setTimeout(function () { if (!gone) { if (tapped) { try { sessionStorage.setItem('rrTried', '1'); } catch (e) {} location.href = OPEN; } else quietly(OPEN); } }, 500);
    setTimeout(function () { state('Tap the button to download'); if (tapped && !gone && !document.hidden) stuck(); }, tapped ? 2200 : 1500);
  }
  Array.prototype.forEach.call(document.querySelectorAll('a[href^="https://play.google.com/store/apps/details"]'), function (a) {
    a.removeAttribute('target'); a.addEventListener('click', function (e) { if (android && inApp) { e.preventDefault(); state('Opening Google Play…'); open(true); } });   /* elsewhere the normal link already opens the Play Store app */
  });
  if (!auto) state('Tap the button to download');
  if (auto) {   /* the page made for the Instagram bio and stories: go straight away, once */
    var back = false; try { back = sessionStorage.getItem('rrTried') === '1'; } catch (e) {}
    if (back) state('Tap the button to download');
    if (android && inApp) { if (back) stuck(); else setTimeout(function () { open(false); }, 120); }
    else if (!back) { try { sessionStorage.setItem('rrTried', '1'); } catch (e) {} setTimeout(function () { location.href = WEB; }, android ? 120 : 1200); setTimeout(function () { state('Tap the button to download'); }, 4000); }   /* a normal browser hands this address to the Play Store app by itself */
  }
})();
