// content.js 내용을 읽어서 페이지를 그린다. 글은 content.js(편집기)에서만 고치면 된다.
// 달 고르기: 지금 시각이 들어가는 달 → 없으면 가장 최근에 시작한 달(마감 문구가 보임).
// ?month=2027-01 처럼 시작 연월을 붙이면 그 달을 미리 볼 수 있다. ?preview=1 은 편집기 미리보기(저장·픽셀 꺼짐).
(function () {
  var q = new URLSearchParams(location.search);
  var PREVIEW = q.has('preview');
  var S = window.SITE || {};
  if (PREVIEW) {
    try { var draft = localStorage.getItem(window.SITE_DRAFT_KEY || 'bemove_site_draft'); if (draft) S = JSON.parse(draft); } catch (e) {}
  }
  var B = S.branch || {}, C = S.common || {}, months = (S.months || []).slice();
  var t = function (s) { return new Date(s).getTime() || 0; };
  months.sort(function (a, b) { return t(a.start) - t(b.start); });
  var ym = function (m) { return String(m.start || '').slice(0, 7); };

  function pick() {
    var want = q.get('month');
    if (want) for (var i = 0; i < months.length; i++) if (ym(months[i]) === want) return months[i];
    var now = Date.now(), cur = null, past = null;
    months.forEach(function (m) {
      if (t(m.start) <= now && now <= t(m.end)) cur = m;
      if (t(m.start) <= now) past = m;
    });
    return cur || past || months[0] || {};
  }
  var M = pick();
  var H = M.hero || {}, O = M.offers || {}, X = M.match || {}, CL = M.close || {}, CTA = M.cta || {};

  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function br(s) { return esc(s).replace(/\n/g, '<br>'); }
  function lines(s, orangeLast) {
    var ls = String(s || '').split('\n').filter(function (l) { return l.trim(); });
    return ls.map(function (l, i) { return '<span' + (orangeLast && ls.length > 1 && i === ls.length - 1 ? ' class="o"' : '') + '>' + esc(l) + '</span>'; }).join('');
  }
  function flat(s) { return String(s || '').replace(/\s*\n\s*/g, ' '); }
  function img(src, alt, w, h) { return '<img src="' + esc(src) + '" alt="' + esc(alt) + '" loading="lazy" width="' + w + '" height="' + h + '">'; }

  var cap = Number(M.seats) || 0;
  var seat = cap > 0 ? '<span data-seats-roll data-noround data-cap="' + cap + '">선착순 ' + cap + '명 · 남은 ' + cap + '자리</span>' : '';
  function cd(cls, label, ended) {
    return '<span class="ev-cd ' + cls + '" data-cd-box data-ended="' + esc(ended) + '"><span class="ev-cd-l">' + esc(label) + '</span> <span class="ev-cd-t pv-t" data-countdown="' + esc(M.end) + '">--일 --:--:--</span></span>';
  }

  var plans = M.plans || [], chapters = M.chapters || [], tour = C.tour || [], zones = C.zones || [], faq = M.faq || [];
  var tabs = [];
  if (O.tiles && O.tiles.length) tabs.push(['offers', '혜택']);
  if (plans.length) tabs.push(['plans', '회원권']);
  if (X.show) tabs.push(['match', X.tab || '혼자도']);
  if (tour.length) tabs.push(['tour', '미리보기']);
  if (zones.length) tabs.push(['zones', '시설']);
  tabs.push(['info', '위치']);

  var h = [];
  h.push('<header class="bh"><a class="bh-mark" href="#top" aria-label="BE:MOVE GYM ' + esc(B.name) + '"><img src="./assets/brand/wordmark.png" alt="BE:MOVE GYM" width="97" height="44"></a><p class="bh-place">' + esc(B.name) + '</p></header>');
  h.push('<main>');

  // 첫 화면
  h.push('<section class="ev-hero" style="--img:url(' + esc(H.img) + ');--img-l:url(' + esc(H.imgL || H.img) + ');--pos:' + esc(H.pos || 'center') + '" data-enter><div class="ev-hero-in">' +
    (H.branchLine ? '<p class="ev-branch">' + esc(H.branchLine) + '</p>' : '') +
    '<h1>' + lines(H.title, true) + '</h1>' +
    (H.openLine ? '<p class="ev-open" lang="en">' + esc(H.openLine) + '</p>' : '') +
    '<p class="ev-seat">' + seat + (seat && M.deadlineText ? '<i>·</i>' : '') + esc(M.deadlineText) + '</p>' +
    (H.fine ? '<p class="ev-fine">' + esc(H.fine) + '</p>' : '') +
    '</div>' + (H.renderNote ? '<p class="ev-render-note">' + esc(H.renderNote) + '</p>' : '') + '</section>');

  h.push('<section class="ev-clock" aria-label="혜택 마감까지 남은 시간" data-cd-box data-ended="' + esc(M.endedText) + '"><p class="ev-clock-l">' + esc(M.clockLabel) + '</p><p class="ev-clock-t pv-t" data-countdown="' + esc(M.end) + '">--일 --:--:--</p></section>');
  h.push('<nav class="ev-tabs" aria-label="이 페이지">' + tabs.map(function (x, i) { return '<a href="#' + x[0] + '"' + (i ? '' : ' aria-current="true"') + '>' + esc(x[1]) + '</a>'; }).join('') + '</nav>');

  // 혜택 요약
  if (O.tiles && O.tiles.length) {
    h.push('<section class="ev-sec ev-offers" id="offers"><h2 class="ev-rv">' + lines(O.title) + '</h2>' + (O.body ? '<p class="ev-body">' + br(O.body) + '</p>' : '') +
      '<ol class="ev-tiles">' + O.tiles.map(function (x, i) { return '<li class="ev-tile ev-rv" style="--d:' + i * 70 + 'ms"><b lang="en">' + esc(x.en) + '</b><span>' + esc(x.text) + '</span></li>'; }).join('') + '</ol></section>');
  }

  // 회원권
  if (plans.length) {
    h.push('<section class="ev-sec ev-plans" id="plans"><p class="ev-eyebrow" lang="en">MEMBERSHIP</p><h2 class="ev-rv">' + esc(M.plansTitle) + '</h2>' + (M.plansBody ? '<p class="ev-body">' + br(M.plansBody) + '</p>' : '') +
      '<ul class="ev-plan-list">' + plans.map(function (p, i) {
        return '<li class="ev-plan ev-rv" style="--d:' + i * 70 + 'ms">' + (p.chip ? '<p class="ev-plan-chip">' + esc(p.chip) + '</p>' : '') + '<h3>' + esc(p.name) + '</h3>' +
          (M.planPrice ? '<p class="ev-plan-price">' + esc(M.planPrice) + '</p>' : '') +
          '<ul>' + (p.items || []).filter(Boolean).map(function (it) { return '<li>' + esc(it) + '</li>'; }).join('') + '</ul>' +
          '<button class="ev-plan-go" type="button" data-sheet="apply-sheet" data-plan="' + esc(p.value || p.name) + '">' + esc(M.planButton || '이 회원권으로 신청') + '</button></li>';
      }).join('') + '</ul></section>');
  }

  // 혜택 자세히
  chapters.forEach(function (c) {
    h.push('<section class="ev-sec ev-chap" aria-label="' + esc(flat(c.title)) + '"><p class="ev-word"><b lang="en">' + esc(c.en) + '</b><i>' + esc(c.tag) + '</i></p><h3 class="ev-rv">' + lines(c.title) + '</h3>' +
      (c.body ? '<p class="ev-body">' + br(c.body) + '</p>' : '') +
      (c.img ? '<figure class="ev-photo">' + img(c.img, c.alt, 1200, 900) + (c.cap ? '<figcaption>' + esc(c.cap) + '</figcaption>' : '') + '</figure>' : '') + '</section>');
  });

  // 혼자 와도
  if (X.show) {
    h.push('<section class="ev-sec ev-chap ev-match" id="match"><p class="ev-word"><b lang="en">' + esc(X.en) + '</b><i>' + esc(X.tag) + '</i></p><h3 class="ev-rv">' + lines(X.title) + '</h3>' +
      (X.body ? '<p class="ev-body">' + br(X.body) + '</p>' : '') +
      '<ol class="ev-steps">' + (X.steps || []).map(function (s, i) { return '<li class="ev-rv" style="--d:' + i * 80 + 'ms"><b>' + (i < 9 ? '0' : '') + (i + 1) + '</b><div><strong>' + esc(s.t) + '</strong><span>' + esc(s.d) + '</span></div></li>'; }).join('') + '</ol>' +
      '<div class="ev-pick"><button class="ev-pick-b" type="button" data-sheet="apply-sheet" data-perk="혼자"><strong>혼자예요</strong><span>같이 등록할 사람을 연결해 주세요</span></button><button class="ev-pick-b" type="button" data-sheet="apply-sheet" data-perk="둘이"><strong>둘이예요</strong><span>같이 올 사람이 있어요</span></button></div></section>');
  }

  // 미리보기 사진
  if (tour.length) {
    h.push('<section class="ev-sec ev-tour" id="tour"><p class="ev-eyebrow" lang="en">CENTER TOUR</p><h2 class="ev-rv">' + esc(C.tourTitle) + '</h2><div class="ev-slider"><div class="ev-track" tabindex="0" aria-label="사진, 옆으로 넘기기">' +
      tour.map(function (x, i) { return '<figure class="ev-slide" id="tour-' + i + '">' + img(x.img, x.alt, 1200, 900) + (x.cap ? '<figcaption>' + esc(x.cap) + '</figcaption>' : '') + '</figure>'; }).join('') +
      '</div><button class="ev-arrow ev-arrow--prev" type="button" aria-label="이전 사진">‹</button><button class="ev-arrow ev-arrow--next" type="button" aria-label="다음 사진">›</button></div><div class="ev-thumbs">' +
      tour.map(function (x, i) { return '<button type="button" data-go="' + i + '" aria-label="' + (i + 1) + '번째 사진"' + (i ? '' : ' aria-current="true"') + '><img src="' + esc(x.img) + '" alt="" loading="lazy" width="120" height="90"></button>'; }).join('') + '</div></section>');
  }

  if (C.marquee) {
    var mq = esc(C.marquee + ' · '); mq = mq + mq + mq + mq;
    h.push('<div class="ev-marquee" aria-hidden="true"><p lang="en"><span>' + mq + '</span><span>' + mq + '</span></p></div>');
  }

  // 시설
  if (zones.length) {
    h.push('<section class="ev-sec ev-zones" id="zones"><h2 class="ev-big ev-rv">' + lines(C.zonesTitle) + '</h2>' + zones.map(function (z) {
      return '<div class="ev-zone"><p class="ev-zone-n" lang="en">' + esc(z.n) + '</p><h3 class="ev-rv">' + lines(z.title) + '</h3><div class="ev-rail" role="list">' +
        (z.cards || []).map(function (c) { return '<figure class="ev-card" role="listitem">' + img(c.img, c.alt, 720, 900) + '<figcaption><i lang="en">' + esc(c.en) + '</i><b>' + esc(c.text) + '</b></figcaption></figure>'; }).join('') + '</div></div>';
    }).join('') + '</section>');
  }

  // 트레이너
  if ((C.changes || []).length) {
    h.push('<section class="ev-sec ev-changes" id="changes"><p class="ev-eyebrow" lang="en">TRAINER</p><h2 class="ev-rv">' + esc(C.changesTitle) + '</h2><div class="ev-rail ev-rail--wide">' +
      C.changes.map(function (c) { return '<figure class="ev-change">' + img(c.img, c.name + ' 트레이너 회원 변화', 978, 900) + '<figcaption><b>' + esc(c.name) + '</b> 트레이너</figcaption></figure>'; }).join('') +
      '</div>' + (C.changesNote ? '<p class="ev-note">' + esc(C.changesNote) + '</p>' : '') + '</section>');
  }

  // 위치
  h.push('<section class="ev-sec ev-info" id="info"><p class="ev-eyebrow" lang="en">CENTER INFO</p><h2 class="ev-rv">' + esc(C.infoTitle) + '</h2><ul class="ev-info-list">' +
    (C.info || []).filter(Boolean).map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ul>' +
    (C.mapUrl ? '<a class="ev-map" href="' + esc(C.mapUrl) + '" target="_blank" rel="noopener">네이버 지도로 길찾기 <span aria-hidden="true">→</span></a>' : '') + '</section>');

  // 자주 묻는 질문
  if (faq.length) {
    h.push('<section class="ev-sec ev-faq" id="faq"><p class="ev-eyebrow" lang="en">FAQ</p><h2>자주 묻는 질문</h2><div class="ev-faq-list">' +
      faq.map(function (f, i) { return '<details><summary><b>Q' + (i + 1) + '.</b> ' + esc(f.q) + '</summary><p>' + br(f.a) + '</p></details>'; }).join('') + '</div></section>');
  }

  // 마무리
  h.push('<section class="ev-sec ev-close" id="close"><p class="ev-eyebrow">' + esc(CL.eyebrow) + '</p><p class="ev-close-big">' + lines(CL.big || M.deadlineText) + '</p>' +
    (seat ? '<p class="ev-seat ev-seat--center">' + seat + '</p>' : '') + cd('ev-cd--close', M.clockLabel, M.endedText) + '</section>');
  h.push('</main>');

  h.push('<footer class="bf"><img class="bf-mark" src="./assets/brand/wordmark.png" alt="BE:MOVE GYM" width="97" height="44" loading="lazy"><p>' + esc(B.fullName) + (B.owner ? ' · 대표자 ' + esc(B.owner) : '') + '</p><p>' + esc(B.address) + (B.hours ? ' · ' + esc(B.hours) : '') + '</p><p><a href="privacy/">개인정보처리방침</a></p></footer>');

  h.push('<div class="ev-float"><button class="ev-float-go" type="button" data-sheet="apply-sheet"><span class="ev-float-l">' + esc(CTA.float) + '</span>' + cd('ev-cd--float', '마감까지', M.endedShort) + '</button></div>');

  // 신청 창
  function chips(legend, name, items) {
    return '<fieldset class="po-opt pv-visit"><legend>' + esc(legend) + '</legend><div class="chips">' + items.map(function (x) { return '<label><input type="radio" name="' + name + '" value="' + esc(x[0]) + '"><span>' + esc(x[1]) + '</span></label>'; }).join('') + '</div></fieldset>';
  }
  h.push('<dialog class="sheet pv-sheet of-sheet ev-sheet" id="apply-sheet" aria-label="' + esc(CTA.sheetTitle) + '"><button class="sheet-close" type="button" aria-label="닫기">닫기</button><div class="sheet-body"><h3>' + esc(CTA.sheetTitle) + '</h3>' +
    '<p class="pv-sheet-seat">' + (seat ? '<span>' + seat + '</span> · ' : '') + cd('ev-cd--sheet', '마감까지', M.endedShort) + '</p>' +
    '<form class="lead-form po-form" data-branch="' + esc(B.id) + '" data-request="' + esc(CTA.request) + '" data-done-title="' + esc(CTA.doneTitle) + '" data-done-body="' + esc(CTA.doneBody) + '" novalidate>' +
    '<div class="po-fields"><label for="ev-name">이름</label><input id="ev-name" name="name" type="text" autocomplete="name" placeholder="홍길동" required><label for="ev-phone">휴대폰 번호</label><input id="ev-phone" name="phone" type="tel" inputmode="numeric" autocomplete="tel" placeholder="010-0000-0000" required></div>' +
    (CTA.askPeople ? chips('몇 명이서 오세요? (선택)', 'perk', [['혼자', '혼자예요'], ['둘이', '둘이예요']]) : '') +
    (plans.length ? chips('관심 회원권 (선택)', 'interest', plans.map(function (p) { return [p.value || p.name, p.name]; })) : '') +
    chips('통화 편한 시간 (선택)', 'contact', [['오전', '오전'], ['오후', '오후'], ['저녁 (~20시)', '저녁 (~20시)']]) +
    '<label class="consent"><input type="checkbox" name="consent_privacy" required><span>[필수] 개인정보 수집·이용 동의 (이름, 휴대폰 번호 / 혜택 안내 / 마지막 상담일로부터 3년 보관) <a href="privacy/">전문 보기</a></span></label>' +
    '<label class="consent"><input type="checkbox" name="consent_marketing"><span>[선택] 이벤트·혜택 문자 수신 동의</span></label>' +
    '<input class="hp" type="text" name="website" tabindex="-1" autocomplete="off" aria-hidden="true"><p class="error form-error" role="alert"></p>' +
    '<button class="pv-cta" type="submit">' + esc(CTA.submit) + '</button><p class="pv-sub">' + esc(CTA.sub) + '</p>' +
    (B.pixelId ? '<p class="pixel-note">광고 성과 측정을 위해 메타 픽셀(쿠키)로 방문·신청 여부를 Meta에 보냅니다. 이름·번호는 보내지 않습니다. <a href="privacy/">자세히</a></p>' : '') + '</form></div></dialog>');

  document.body.insertAdjacentHTML('afterbegin', h.join('\n'));
  if (M.title) document.title = M.title;
  var md = document.querySelector('meta[name=description]');
  if (md && M.description) md.setAttribute('content', M.description);

  // 신청 연결: 편집기 미리보기에서는 끊어서 아무것도 저장하지 않는다
  var K = S.connect || {};
  window.BEMOVE = PREVIEW ? {} : { url: K.url, key: K.key, branch: B.id, slug: M.slug, formId: K.formId, alertUrl: K.alertUrl, promo: M.slug };

  // 메타 픽셀: 실제 주소에서만
  var LOCAL = /^(localhost|127\.0\.0\.1)$/.test(location.hostname);
  if (!PREVIEW && !LOCAL && B.pixelId) {
    !function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version="2.0";n.queue=[];t=b.createElement(e);t.async=!0;t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,document,"script","https://connect.facebook.net/en_US/fbevents.js");
    fbq('set', 'autoConfig', false, B.pixelId);
    fbq('init', B.pixelId);
    fbq('track', 'PageView');
  }
})();
