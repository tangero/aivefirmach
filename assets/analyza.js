// Prodejní stránka AI analýzy (/analyza/): živá ukázka v úvodu a klikací mapa procesu.
// Data jsou z ukázkového reportu vymyšlené firmy (zdroj: repo vibecoding-site,
// src/data/ai-analyza/ukazka-reportu.ts). Při změně ukázky upravte i tento soubor.
(function () {
  var $ = function (id) { return document.getElementById(id); };
  if (!$('an-people')) return;

  // --- Živá ukázka ---
  var NAMES = ['Vedoucí týmu', 'Product owner', 'Backend', 'Backend', 'Frontend', 'Tester', 'DevOps', 'Backend'];
  var MIN = [34, 18, 22, 15, 19, 24, 16];
  var R = [0, 1, 2, 3, 4, 4, 5], T = [0, 0, 1, 2, 3, 4, 4], N = [0, 1, 1, 2, 3, 3, 4];
  var Q = [
    ['vedoucí', 'Review by mělo být do druhého dne. Platební kód schvaluju já, protože tam jde o peníze.'],
    ['vedoucí', 'Review by mělo být do druhého dne. Platební kód schvaluju já, protože tam jde o peníze.'],
    ['product owner', 'U malých úkolů kritéria nepíšu, vývojáři to znají.'],
    ['backend', 'Než mi někdo schválí PR, mám rozdělané další dvě věci.'],
    ['backend', 'Hotová oprava leží týden, protože release je jen ve čtvrtek.'],
    ['frontend', 'Vrací se mi hlavně texty a stavy chyb.'],
    ['tester', 'Hodně věcí zjistím, až když je to hotové.'],
    ['DevOps', 'Ruční release je bezpečnější. Automatizaci bych chtěl, ale nemám na ni čas.'],
    ['backend', 'Nejdelší čekání v celém procesu je na review, ne na testy.']
  ];
  var BARS = ['Review čeká 1 až 3 dny', 'Testování vrací práci', 'Nasazení jednou týdně ručně'];

  function el(tag, cls, text) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text != null) e.textContent = text;
    return e;
  }

  function render(s) {
    var done = s - 1, k = Math.max(0, Math.min(6, s - 1));
    var ul = $('an-people');
    ul.textContent = '';
    NAMES.forEach(function (n, i) {
      var st = 'čeká', c = 'rgba(255,255,255,.55)';
      if (i === 0) { st = s >= 1 ? 'hotovo · ' + MIN[0] + ' min' : 'probíhá'; c = s >= 1 ? '#5fd39a' : '#fff'; }
      else if (i === 7) { st = s >= 8 ? 'připomínka odeslána' : s >= 2 ? 'pozván' : 'čeká'; c = s >= 8 ? '#f5b04c' : 'rgba(255,255,255,.55)'; }
      else if (i <= done) { st = 'hotovo · ' + MIN[i] + ' min'; c = '#5fd39a'; }
      else if (i === done + 1 && s >= 2) { st = 'probíhá'; c = '#fff'; }
      var li = el('li');
      var a = el('span', null, n), b = el('span', null, st);
      a.style.color = c === 'rgba(255,255,255,.55)' ? '#fff' : c;
      if (c === 'rgba(255,255,255,.55)') a.style.color = 'rgba(255,255,255,.75)';
      b.style.color = c;
      li.appendChild(a); li.appendChild(b); ul.appendChild(li);
    });
    $('an-count').textContent = 'rozhovory ' + Math.max(0, Math.min(6, done)) + ' z 7 + vedoucí';
    var bars = $('an-bars');
    bars.textContent = '';
    [R[k], T[k], N[k]].forEach(function (n, i) {
      var row = el('div', 'an-bar'), top = el('div');
      top.appendChild(el('span', null, BARS[i]));
      top.appendChild(el('span', null, n + ' z 6'));
      var track = el('div', 'an-track'), fill = el('div', 'an-fill');
      fill.style.width = Math.round(n / 6 * 100) + '%';
      track.appendChild(fill); row.appendChild(top); row.appendChild(track); bars.appendChild(row);
    });
    $('an-qrole').textContent = Q[s][0];
    $('an-quote').textContent = '„' + Q[s][1] + '“';
    $('an-phase').textContent = s === 0 ? 'rozhovor vedoucího' : s >= 8 ? 'koncept reportu hotový' : 'rozhovory týmu';
    $('an-foot').textContent = s >= 8 ? 'analytik kontroluje report, pak odchází vedoucímu'
      : s === 0 ? 'vedoucí popisuje, jak má proces fungovat' : 'pozvánky odeslány, připomínky po 2 dnech';
    $('an-dot').className = 'an-dot ' + (s >= 8 ? 'is-done' : 'is-live');
  }

  // Ukázka proběhne jednou a zůstane na konečném stavu. Tlačítko ji pozastaví,
  // nechá pokračovat nebo přehraje znovu. Při omezeném pohybu je rovnou konečný stav.
  var step = 0, timer = null, paused = false;
  var btn = $('an-play');
  var mq = window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : null;
  function label() {
    var t = step >= 8 ? 'Přehrát znovu' : paused ? 'Pokračovat' : 'Pozastavit';
    btn.textContent = t;
    btn.setAttribute('aria-label', t + ' ukázku');
  }
  function stop() { clearInterval(timer); timer = null; }
  function sync() {
    stop();
    var still = !!(mq && mq.matches);
    btn.hidden = still;
    if (still) { step = 8; render(8); return; }
    render(step);
    label();
    if (paused || step >= 8 || document.hidden) return;
    timer = setInterval(function () {
      step += 1;
      render(step);
      if (step >= 8) stop();
      label();
    }, 1500);
  }
  btn.addEventListener('click', function () {
    if (step >= 8) { step = 0; paused = false; }
    else paused = !paused;
    sync();
  });
  if (mq && mq.addEventListener) mq.addEventListener('change', sync);
  document.addEventListener('visibilitychange', function () {
    if (document.hidden) stop(); else sync();
  });
  sync();

  // --- Mapa procesu --- (jen na /analyza/, titulní stránka má jen úvod)
  if (!$('an-map')) return;
  var STEPS = ['Zadání', 'Upřesnění', 'Plán', 'Vývoj', 'Review', 'Test', 'Nasazení', 'Provoz', 'Znalosti'];
  var MAP = [
    ['Product owner', ['zapisuje do Jiry', 'kritéria jen u větších', 'mění priority ve sprintu', '', '', 'přebírá hotové', '', 'třídí hlášení', 'dokumentaci ne']],
    ['Backend (3)', ['dostává hotové', 'doptává se, čeká 1 den', 'odhaduje', 'Copilot občas', 'čeká 1 až 3 dny', 'opravuje vrácené', 'čeká na čtvrtek', 'pohotovost bez rotace', 'README zastaralé']],
    ['Frontend', ['dostává hotové', 'chybí návrh obrazovek', 'odhaduje', 'testy komponent', 'review od backendu', 'vrací se texty', 'čeká na čtvrtek', '', 'Storybook částečně']],
    ['Tester', ['', 'doptává se až při testu', 'neúčastní se', '', '', 'ruční regrese 1 den', 'potvrzuje release', 'reprodukuje chyby', 'scénáře v tabulce']],
    ['DevOps', ['', '', '', '', 'schvaluje infra', 'sdílený staging', 'nasazuje ručně', 'alerty jen e-mailem', 'runbook chybí']],
    ['Vedoucí', ['přijímá od vedení', '', 'schvaluje plán', 'kóduje málo', 'schvaluje platby', '', 'rozhoduje o release', 'eskalace', '']]
  ];
  var HOT = { '1-4': 0, '5-4': 0, '2-4': 0, '3-1': 1, '3-5': 1, '1-5': 1, '2-5': 1, '0-1': 1, '1-6': 2, '4-6': 2, '2-6': 2, '4-8': 2 };
  var B = [
    ['Review čeká 1 až 3 dny', '„Než mi někdo schválí PR, mám rozdělané další dvě věci a po review už nevím, proč jsem to psal takhle.“', '5 z 6 respondentů · úzké místo 1'],
    ['Testování vrací práci zpět', '„Hodně věcí zjistím, až když je to hotové. Tehdy se teprve řeší, co se má stát, když platba neprojde.“', '4 z 6 respondentů · úzké místo 2'],
    ['Nasazení jednou týdně ručně', '„Hotová oprava leží týden, protože release je jen ve čtvrtek.“', '4 z 6 respondentů · úzké místo 3']
  ];
  var map = $('an-map'), cells = {};
  map.appendChild(el('span'));
  STEPS.forEach(function (s) { map.appendChild(el('span', 'an-col', s)); });
  MAP.forEach(function (row, r) {
    map.appendChild(el('span', 'an-role', row[0]));
    row[1].forEach(function (t, c) {
      var key = r + '-' + c, btn = el('button', 'an-cell', t);
      btn.type = 'button';
      if (key in HOT) btn.classList.add('h' + HOT[key]);
      else if (!t) btn.classList.add('is-empty');
      btn.setAttribute('aria-label', row[0] + ', ' + STEPS[c] + ': ' + (t || 'bez záznamu'));
      btn.addEventListener('click', function () { select(key); });
      cells[key] = btn;
      map.appendChild(btn);
    });
  });
  function select(key) {
    Object.keys(cells).forEach(function (k) {
      cells[k].classList.toggle('is-sel', k === key);
      cells[k].setAttribute('aria-pressed', k === key ? 'true' : 'false');
    });
    var p = key.split('-'), r = +p[0], c = +p[1], t = MAP[r][1][c] || 'bez záznamu', b = HOT[key];
    $('an-sel-meta').textContent = MAP[r][0] + ' · ' + STEPS[c] + ' · ' + t;
    $('an-sel-title').textContent = b === undefined ? (MAP[r][1][c] || 'V rozhovorech bez záznamu') : B[b][0];
    $('an-sel-quote').textContent = b === undefined ? '' : B[b][1];
    $('an-sel-ev').textContent = b === undefined ? '' : B[b][2];
  }
  select('1-4');
})();
