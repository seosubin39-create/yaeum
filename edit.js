// 야음점 페이지 편집기. 고친 내용은 이 브라우저에 임시 저장되고, "content.js 내려받기"로 받은 파일을 GitHub에 올려야 실제 페이지가 바뀐다.
(function () {
  var RENEW = window.EDIT_FILE === 'renew';
  var KEY = RENEW ? 'bemove_renew_draft' : 'bemove_site_draft';
  var PAGE = RENEW ? 'renew.html' : 'index.html';
  var FILE = RENEW ? 'renew-content.js' : 'content.js';
  document.getElementById('title').textContent = RENEW ? '재등록 페이지 편집기' : '신규 신청 페이지 편집기';
  document.getElementById('switch').textContent = RENEW ? '→ 신규 신청 페이지 고치기' : '→ 재등록 페이지 고치기';
  document.getElementById('switch').href = RENEW ? 'edit.html' : 'edit.html?file=renew';
  document.getElementById('btn-save').textContent = FILE + ' 내려받기';
  document.getElementById('btn-load').textContent = FILE + ' 불러오기';
  var PUBLISHED = JSON.stringify(window.SITE || {});
  var data;
  try { data = JSON.parse(localStorage.getItem(KEY) || PUBLISHED); } catch (e) { data = JSON.parse(PUBLISHED); }
  var view = 'month', mi = currentIndex();
  var $ = function (s) { return document.querySelector(s); };
  var formEl = $('#form'), frame = $('#frame');

  // ---------- 필드 정의 ----------
  var TILE = [{ k: 'en', t: 'text', l: '영어 큰 글자', h: '예: FREE, DUO, SOLO' }, { k: 'text', t: 'text', l: '한 줄 설명' }];
  var PLAN = [
    { k: 'chip', t: 'text', l: '위 작은 딱지', h: '예: 12월 무료 (비우면 안 나옴)' },
    { k: 'name', t: 'text', l: '회원권 이름' },
    { k: 'value', t: 'text', l: '신청 시트·텔레그램에 적힐 이름', h: '예: 헬스 + 유산소 회원권. 한번 정하면 되도록 그대로 두세요.' },
    { k: 'items', t: 'lines', l: '설명 줄 (한 줄에 하나)' }
  ];
  var CHAP = [
    { k: 'en', t: 'text', l: '영어 큰 글자' }, { k: 'tag', t: 'text', l: '옆 작은 글자', h: '예: 12월 한정' },
    { k: 'title', t: 'area', l: '제목 (줄바꿈 그대로)' }, { k: 'body', t: 'area', l: '설명' },
    { k: 'img', t: 'img', l: '사진' }, { k: 'alt', t: 'text', l: '사진 설명 (화면엔 안 보임)' },
    { k: 'cap', t: 'text', l: '사진 아래 글', h: '렌더링 사진이면 "완공 예상 렌더링", 구영점 사진이면 "구영점 수업 모습"을 꼭 적기' }
  ];
  var MONTH = [
    { s: '기간 · 이벤트 코드', f: [
      { k: 'label', t: 'text', l: '이름 (편집기에서만 보임)', h: '예: 1월' },
      { k: 'start', t: 'dt', l: '시작', sec: '00', h: '이 시각부터 페이지가 자동으로 이 달 내용으로 바뀝니다.' },
      { k: 'end', t: 'dt', l: '마감', sec: '59', h: '카운트다운이 여기서 끝나고 아래 "마감 뒤 문구"로 바뀝니다.' },
      { k: 'slug', t: 'text', l: '이벤트 코드 (영어·숫자·-)', h: '달마다 새 코드. 선착순 남은 자리와 메타 신청 기록이 이 코드로 따로 셉니다. 12월은 yaeum-dec 그대로 두세요.' }
    ] },
    { s: '검색·공유될 때 제목', f: [
      { k: 'title', t: 'text', l: '페이지 제목' }, { k: 'description', t: 'area', l: '한두 문장 설명' }
    ] },
    { s: '첫 화면', f: [
      { k: 'hero.title', t: 'area', l: '큰 제목 (두 줄, 마지막 줄이 주황색)' },
      { k: 'hero.branchLine', t: 'text', l: '제목 위 작은 글자' },
      { k: 'hero.openLine', t: 'text', l: '영어 한 줄', h: '예: 2026.12.04 RENEWAL OPEN' },
      { k: 'hero.fine', t: 'text', l: '부담 없애는 한 줄' },
      { k: 'hero.img', t: 'img', l: '배경 사진 (휴대폰용, 세로)' },
      { k: 'hero.imgL', t: 'img', l: '배경 사진 (PC용, 가로)' },
      { k: 'hero.pos', t: 'text', l: '사진 위치', h: 'center 30% 처럼. 숫자가 작을수록 사진 윗부분이 보임' },
      { k: 'hero.renderNote', t: 'text', l: '사진 구석 표기', h: '렌더링 사진이면 "완공 예상 렌더링" 필수. 실사진이면 비우세요.' }
    ] },
    { s: '선착순 · 마감', f: [
      { k: 'seats', t: 'num', l: '선착순 인원', h: '0이면 선착순 줄이 아예 안 나옵니다. 숫자는 실제 신청 수로만 줄어듭니다. 실제로 그 인원까지만 혜택을 줄 때만 쓰세요.' },
      { k: 'deadlineText', t: 'text', l: '마감 글자', h: '예: 1월 31일까지' },
      { k: 'clockLabel', t: 'text', l: '카운트다운 위 글자', h: '예: 1월 혜택 마감까지' },
      { k: 'endedText', t: 'text', l: '마감 뒤 문구 (긴 것)' },
      { k: 'endedShort', t: 'text', l: '마감 뒤 문구 (짧은 것, 버튼용)' }
    ] },
    { s: '혜택 요약 (3칸)', f: [
      { k: 'offers.title', t: 'area', l: '제목' }, { k: 'offers.body', t: 'area', l: '설명' },
      { k: 'offers.tiles', t: 'list', l: '혜택 칸', of: TILE, add: { en: '', text: '' }, name: 'text' }
    ] },
    { s: '회원권', f: [
      { k: 'plansTitle', t: 'text', l: '제목' }, { k: 'plansBody', t: 'area', l: '설명' },
      { k: 'planPrice', t: 'text', l: '가격 자리 글자', h: '가격은 쓰지 않고 "가격은 상담 때 안내"' },
      { k: 'planButton', t: 'text', l: '카드 버튼 글자' },
      { k: 'plans', t: 'list', l: '회원권 카드', of: PLAN, add: { chip: '', name: '', value: '', items: [] }, name: 'name' }
    ] },
    { s: '혜택 자세히 (혜택 하나당 한 칸)', f: [
      { k: 'chapters', t: 'list', l: '혜택 설명', of: CHAP, add: { en: '', tag: '', title: '', body: '', img: '', alt: '', cap: '' }, name: 'title' }
    ] },
    { s: '혼자 와도 (짝 연결)', f: [
      { k: 'match.show', t: 'check', l: '이 칸 보이기' },
      { k: 'match.tab', t: 'text', l: '위쪽 탭 이름' }, { k: 'match.en', t: 'text', l: '영어 큰 글자' }, { k: 'match.tag', t: 'text', l: '옆 작은 글자' },
      { k: 'match.title', t: 'area', l: '제목' }, { k: 'match.body', t: 'area', l: '설명' },
      { k: 'match.steps', t: 'list', l: '단계', of: [{ k: 't', t: 'text', l: '단계 이름' }, { k: 'd', t: 'text', l: '설명' }], add: { t: '', d: '' }, name: 't' }
    ] },
    { s: '자주 묻는 질문', f: [
      { k: 'faq', t: 'list', l: '질문', of: [{ k: 'q', t: 'text', l: '질문' }, { k: 'a', t: 'area', l: '답' }], add: { q: '', a: '' }, name: 'q' }
    ] },
    { s: '마무리 · 버튼 · 신청 창', f: [
      { k: 'close.eyebrow', t: 'text', l: '맨 아래 작은 글자', h: '예: 1월 이벤트' },
      { k: 'close.big', t: 'text', l: '맨 아래 큰 글자' },
      { k: 'cta.float', t: 'text', l: '아래 고정 버튼 글자' },
      { k: 'cta.sheetTitle', t: 'text', l: '신청 창 제목' },
      { k: 'cta.submit', t: 'text', l: '신청 버튼 글자' },
      { k: 'cta.sub', t: 'text', l: '신청 버튼 아래 글자' },
      { k: 'cta.request', t: 'text', l: '신청 종류 (텔레그램·Formula X에 찍힘)', h: '예: 야음 1월 이벤트' },
      { k: 'cta.doneTitle', t: 'text', l: '신청 완료 제목' },
      { k: 'cta.doneBody', t: 'area', l: '신청 완료 설명' },
      { k: 'cta.askPeople', t: 'check', l: '신청 창에 "몇 명이서 오세요?" 묻기' }
    ] }
  ];
  var COMMON = [
    { s: '지점 정보', f: [
      { k: 'branch.name', t: 'text', l: '지점 이름 (머리)' }, { k: 'branch.fullName', t: 'text', l: '지점 전체 이름 (바닥)' },
      { k: 'branch.owner', t: 'text', l: '대표자' }, { k: 'branch.address', t: 'text', l: '주소 (바닥)' }, { k: 'branch.hours', t: 'text', l: '운영 시간' },
      { k: 'common.infoTitle', t: 'text', l: '위치 칸 제목' }, { k: 'common.info', t: 'lines', l: '위치 칸 줄 (한 줄에 하나)' },
      { k: 'common.mapUrl', t: 'text', l: '네이버 지도 링크' }
    ] },
    { s: '흐르는 영어 띠', f: [{ k: 'common.marquee', t: 'text', l: '띠 글자 (비우면 안 나옴)' }] },
    { s: '미리보기 사진 (옆으로 넘기는 사진)', f: [
      { k: 'common.tourTitle', t: 'text', l: '제목' },
      { k: 'common.tour', t: 'list', l: '사진', of: [{ k: 'img', t: 'img', l: '사진' }, { k: 'alt', t: 'text', l: '사진 설명' }, { k: 'cap', t: 'text', l: '사진 위 글자', h: '지금 모습 / 완공 예상' }], add: { img: '', alt: '', cap: '지금 모습' }, name: 'alt' }
    ] },
    { s: '시설', f: [
      { k: 'common.zonesTitle', t: 'area', l: '큰 제목' },
      { k: 'common.zones', t: 'list', l: '시설 묶음', name: 'n', add: { n: '', title: '', cards: [] }, of: [
        { k: 'n', t: 'text', l: '번호 · 영어', h: '예: 1 / WEIGHT' }, { k: 'title', t: 'area', l: '제목' },
        { k: 'cards', t: 'list', l: '사진 카드', name: 'text', add: { img: '', alt: '', en: '', text: '' }, of: [{ k: 'img', t: 'img', l: '사진' }, { k: 'alt', t: 'text', l: '사진 설명' }, { k: 'en', t: 'text', l: '영어 작은 글자' }, { k: 'text', t: 'text', l: '한 줄' }] }
      ] }
    ] },
    { s: '트레이너 회원 변화', f: [
      { k: 'common.changesTitle', t: 'text', l: '제목' },
      { k: 'common.changes', t: 'list', l: '사진', of: [{ k: 'img', t: 'img', l: '사진', h: '회원 동의받은 사진만' }, { k: 'name', t: 'text', l: '트레이너 이름' }], add: { img: '', name: '' }, name: 'name' },
      { k: 'common.changesNote', t: 'text', l: '아래 안내' }
    ] }
  ];
  var CONNECT = [
    { s: '신청 연결 (본사 시트·텔레그램·Formula X) — 바꾸지 마세요', f: [
      { k: 'connect.alertUrl', t: 'text', l: '알림 스크립트 주소 (시트·텔레그램·선착순 숫자)' },
      { k: 'connect.formId', t: 'text', l: 'Formula X 폼 id' },
      { k: 'connect.url', t: 'text', l: 'Formula X 저장 주소' },
      { k: 'connect.key', t: 'text', l: 'Formula X 공개 키' },
      { k: 'branch.id', t: 'text', l: '지점 코드', h: '텔레그램 방을 고르는 값. yaeum 그대로' },
      { k: 'branch.pixelId', t: 'text', l: '메타 픽셀 번호', h: '야음점DB 4384406568547909' }
    ] }
  ];

  // ---------- 도구 ----------
  function get(o, p) { return p.split('.').reduce(function (a, k) { return a == null ? a : a[k]; }, o); }
  function set(o, p, v) { var ks = p.split('.'), last = ks.pop(); ks.forEach(function (k) { if (o[k] == null || typeof o[k] !== 'object') o[k] = {}; o = o[k]; }); o[last] = v; }
  function el(tag, attrs, kids) {
    var e = document.createElement(tag);
    Object.keys(attrs || {}).forEach(function (k) { if (k === 'text') e.textContent = attrs[k]; else if (k.slice(0, 2) === 'on') e.addEventListener(k.slice(2), attrs[k]); else e.setAttribute(k, attrs[k]); });
    (kids || []).forEach(function (c) { if (c) e.appendChild(typeof c === 'string' ? document.createTextNode(c) : c); });
    return e;
  }
  function clone(o) { return JSON.parse(JSON.stringify(o)); }
  function sortMonths() { data.months.sort(function (a, b) { return new Date(a.start) - new Date(b.start); }); }
  function currentIndex() {
    var ms = (data.months || []), now = Date.now(), idx = 0;
    ms.forEach(function (m, i) { if (new Date(m.start) <= now) idx = i; });
    return idx;
  }
  function knownImages() {
    var set1 = {};
    (function walk(v) { if (typeof v === 'string') { if (/^\.?\/?assets\/.+\.(jpe?g|png|webp|gif)$/i.test(v)) set1[v] = 1; } else if (v && typeof v === 'object') Object.keys(v).forEach(function (k) { walk(v[k]); }); })(data);
    return Object.keys(set1).sort();
  }

  var timer;
  function changed(rebuild) {
    localStorage.setItem(KEY, JSON.stringify(data));
    showState();
    if (rebuild) build();
    else showWarnings();
    clearTimeout(timer); timer = setTimeout(reloadPreview, 500);
  }
  function showState() {
    var dirty = JSON.stringify(data) !== PUBLISHED;
    $('#state').textContent = dirty ? '● 아직 안 올린 수정이 있어요 (내려받아 GitHub에 올려야 실제 페이지에 반영)' : '실제 페이지와 같음';
  }
  function reloadPreview() {
    var m = data.months[mi];
    var url = PAGE + '?preview=1' + (m ? '&month=' + String(m.start).slice(0, 7) : '');
    var y = 0; try { y = frame.contentWindow.scrollY; } catch (e) {}
    frame.onload = function () { try { frame.contentWindow.scrollTo(0, y); } catch (e) {} };
    frame.src = url + '&t=' + Date.now();
    $('#prev-label').textContent = '미리보기: ' + (m ? (m.label || '') + ' 내용' : '') + ' (휴대폰 화면 · 신청은 저장되지 않음)';
  }

  // ---------- 입력칸 만들기 ----------
  function field(f, obj, path) {
    var v = get(obj, f.k), wrap;
    var hint = f.h ? el('small', { text: f.h }) : null;
    function on(fn) { return function (e) { set(obj, f.k, fn(e.target)); changed(false); }; }
    if (f.t === 'check') {
      var c = el('input', { type: 'checkbox' }); c.checked = !!v;
      c.addEventListener('change', function () { set(obj, f.k, c.checked); changed(false); });
      return el('label', { 'class': 'chk' }, [c, f.l]);
    }
    if (f.t === 'list') return listField(f, obj);
    var input;
    if (f.t === 'area' || f.t === 'lines') {
      input = el('textarea', { rows: f.t === 'lines' ? 3 : 2 });
      input.value = f.t === 'lines' ? (v || []).join('\n') : (v || '');
      input.addEventListener('input', on(function (t) { return f.t === 'lines' ? t.value.split('\n').map(function (s) { return s.trim(); }).filter(Boolean) : t.value; }));
    } else if (f.t === 'num') {
      input = el('input', { type: 'number', min: '0' }); input.value = v == null ? '' : v;
      input.addEventListener('input', on(function (t) { return Number(t.value) || 0; }));
    } else if (f.t === 'dt') {
      input = el('input', { type: 'datetime-local' }); input.value = String(v || '').slice(0, 16);
      input.addEventListener('change', function () { if (!input.value) return; set(obj, f.k, input.value + ':' + f.sec + '+09:00'); sortMonths(); mi = data.months.indexOf(obj); changed(true); });
    } else {
      input = el('input', { type: 'text' }); input.value = v || '';
      input.addEventListener('input', on(function (t) { return t.value; }));
    }
    if (f.t === 'img') {
      input.setAttribute('list', 'imgs');
      var pic = el('img', { alt: '' }); pic.src = v || '';
      input.addEventListener('input', function () { pic.src = input.value; });
      return el('label', { 'class': 'f' }, [el('span', { text: f.l }), el('div', { 'class': 'img' }, [pic, input]), hint || el('small', { text: '목록에서 고르거나, GitHub의 assets/yaeum 폴더에 올린 새 사진 이름을 ./assets/yaeum/파일이름.jpg 로 적으세요.' })]);
    }
    return el('label', { 'class': 'f' }, [el('span', { text: f.l }), input, hint]);
  }

  function listField(f, obj) {
    var arr = get(obj, f.k);
    if (!Array.isArray(arr)) { arr = []; set(obj, f.k, arr); }
    var box = el('div', { 'class': 'list' });
    arr.forEach(function (item, i) {
      var title = String(item[f.name] || '').split('\n')[0] || '(비어 있음)';
      var head = el('div', { 'class': 'item-h' }, [
        el('b', { text: (i + 1) + '. ' + title }),
        el('button', { 'class': 'sm', type: 'button', text: '↑', title: '위로', onclick: function () { if (i) { arr.splice(i - 1, 0, arr.splice(i, 1)[0]); changed(true); } } }),
        el('button', { 'class': 'sm', type: 'button', text: '↓', title: '아래로', onclick: function () { if (i < arr.length - 1) { arr.splice(i + 1, 0, arr.splice(i, 1)[0]); changed(true); } } }),
        el('button', { 'class': 'sm', type: 'button', text: '복사', onclick: function () { arr.splice(i + 1, 0, clone(item)); changed(true); } }),
        el('button', { 'class': 'sm del', type: 'button', text: '삭제', onclick: function () { if (confirm('이 항목을 지울까요?')) { arr.splice(i, 1); changed(true); } } })
      ]);
      var it = el('div', { 'class': 'item' }, [head]);
      f.of.forEach(function (sf) { it.appendChild(field(sf, item)); });
      box.appendChild(it);
    });
    box.appendChild(el('div', {}, [el('button', { type: 'button', text: '+ ' + f.l + ' 추가', onclick: function () { arr.push(clone(f.add)); changed(true); } })]));
    return el('div', { 'class': 'f' }, [el('span', { text: f.l }), box]);
  }

  function sections(defs, obj, parent) {
    defs.forEach(function (sec) {
      var card = el('div', { 'class': 'card' }, [el('h2', { text: sec.s })]);
      sec.f.forEach(function (f) { card.appendChild(field(f, obj)); });
      parent.appendChild(card);
    });
  }

  // ---------- 달 관리 ----------
  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function addMonth() {
    sortMonths();
    var base = data.months[data.months.length - 1];
    var y = Number(String(base.end).slice(0, 4)), m = Number(String(base.end).slice(5, 7)) + 1;
    if (m > 12) { m = 1; y++; }
    var last = new Date(y, m, 0).getDate();
    var nm = clone(base);
    nm.label = m + '월';
    nm.start = y + '-' + pad(m) + '-01T00:00:00+09:00';
    nm.end = y + '-' + pad(m) + '-' + pad(last) + 'T23:59:59+09:00';
    nm.slug = (data.branch && data.branch.id || 'yaeum') + '-' + y + '-' + pad(m);
    data.months.push(nm); sortMonths(); mi = data.months.indexOf(nm); view = 'month';
    changed(true);
    alert(nm.label + '을 ' + (base.label || '지난달') + ' 내용 그대로 복사해서 만들었어요.\n\n위쪽 "글자 한꺼번에 바꾸기"로 "' + (base.label || '') + '" → "' + nm.label + '"부터 바꾸고, 혜택 내용을 고치세요.\n' + nm.start.slice(0, 10) + ' 0시가 되면 페이지가 자동으로 ' + nm.label + ' 내용으로 바뀝니다.');
  }
  function replaceAll(obj, from, to) {
    var n = 0;
    (function walk(o) {
      Object.keys(o).forEach(function (k) {
        if (k === 'start' || k === 'end' || k === 'slug' || k === 'img' || k === 'imgL') return;
        var v = o[k];
        if (typeof v === 'string' && v.indexOf(from) >= 0) { n += v.split(from).length - 1; o[k] = v.split(from).join(to); }
        else if (v && typeof v === 'object') walk(v);
      });
    })(obj);
    return n;
  }

  // ---------- 검사 ----------
  var BANNED = ['반값', '50%', '사전등록', '39,000', '3만 9천', '100명', '최저가', '11월'];
  function warnings() {
    var w = [], m = data.months[mi];
    if (!m) return w;
    var txt = JSON.stringify(m);
    BANNED.forEach(function (b) { if (txt.indexOf(b) >= 0) w.push('"' + b + '" — 끝난 혜택이나 쓰면 안 되는 표현이에요. 맞는지 확인하세요.'); });
    if (!(new Date(m.end) > new Date(m.start))) w.push('마감이 시작보다 빨라요.');
    data.months.forEach(function (o, i) { if (i !== mi && o.slug === m.slug) w.push('이벤트 코드 "' + m.slug + '"를 ' + (o.label || '다른 달') + '도 쓰고 있어요. 달마다 다르게 해 주세요.'); });
    data.months.forEach(function (o, i) { if (i !== mi && new Date(o.start) <= new Date(m.end) && new Date(m.start) <= new Date(o.end)) w.push((o.label || '다른 달') + '과 기간이 겹쳐요. 겹치면 늦게 시작하는 달이 보여요.'); });
    if (/\/r-[^/]*$/.test((m.hero || {}).img || '') && !(m.hero || {}).renderNote) w.push('첫 화면이 렌더링 사진(r-)인데 "완공 예상 렌더링" 표기가 비어 있어요.');
    if (Number(m.seats) > 0) w.push('선착순 ' + m.seats + '명이 보입니다. 실제로 ' + m.seats + '명까지만 혜택을 주는지 확인하세요 (모두에게 주면 표시광고법 위험).');
    var label = m.label || '';
    var mnum = Number(String(m.start).slice(5, 7));
    var prev = (mnum === 1 ? 12 : mnum - 1) + '월';
    if (txt.indexOf(prev) >= 0) w.push('"' + prev + '" 글자가 남아 있어요 (지난달 문구일 수 있음).');
    return w;
  }
  function showWarnings() {
    var box = document.getElementById('warns');
    if (!box) return;
    var w = view === 'month' ? warnings() : [];
    box.innerHTML = '';
    if (!w.length) { box.hidden = true; return; }
    box.hidden = false;
    box.appendChild(el('b', { text: '확인할 것' }));
    var ul = el('ul'); w.forEach(function (x) { ul.appendChild(el('li', { text: x })); }); box.appendChild(ul);
  }

  // ---------- 화면 ----------
  function build() {
    var y = formEl.scrollTop;
    formEl.innerHTML = '';
    var dl = el('datalist', { id: 'imgs' }); knownImages().forEach(function (s) { dl.appendChild(el('option', { value: s })); }); formEl.appendChild(dl);

    var tabs = el('div', { 'class': 'tabs2' });
    [['month', '달별 혜택'], ['common', '지점·시설 (모든 달 같음)'], ['connect', '신청 연결'], ['help', '올리는 법']].forEach(function (x) {
      tabs.appendChild(el('button', { type: 'button', 'aria-pressed': String(view === x[0]), text: x[1], onclick: function () { view = x[0]; build(); } }));
    });
    formEl.appendChild(tabs);

    if (view === 'month') {
      var ms = el('div', { 'class': 'months' });
      var now = Date.now();
      data.months.forEach(function (m, i) {
        var live = new Date(m.start) <= now && now <= new Date(m.end);
        ms.appendChild(el('button', { type: 'button', 'aria-pressed': String(i === mi), text: (m.label || String(m.start).slice(0, 7)) + (live ? ' (지금 보이는 중)' : new Date(m.start) > now ? ' (예약)' : ' (끝남)'), onclick: function () { mi = i; build(); reloadPreview(); } }));
      });
      ms.appendChild(el('button', { type: 'button', text: '+ 다음 달 만들기', onclick: addMonth }));
      formEl.appendChild(ms);
      var m = data.months[mi];
      if (!m) { formEl.appendChild(el('p', { text: '달이 없어요. "+ 다음 달 만들기"를 누르세요.' })); return; }

      var from = el('input', { type: 'text', placeholder: '바꿀 글자 (예: 12월)' }), to = el('input', { type: 'text', placeholder: '새 글자 (예: 1월)' });
      formEl.appendChild(el('div', { 'class': 'card' }, [
        el('h2', { text: '글자 한꺼번에 바꾸기 (이 달 안에서만)' }),
        el('div', { 'class': 'row' }, [from, to, el('button', { type: 'button', text: '모두 바꾸기', onclick: function () {
          if (!from.value) return;
          var n = replaceAll(m, from.value, to.value);
          alert(n + '곳을 바꿨어요.'); changed(true);
        } })]),
        el('small', { text: '날짜·이벤트 코드·사진 이름은 바꾸지 않아요. 바꾼 뒤 미리보기로 문장이 자연스러운지 꼭 읽어 보세요.' })
      ]));
      formEl.appendChild(el('div', { 'class': 'note warns', id: 'warns' }));
      sections(MONTH, m, formEl);
      formEl.appendChild(el('div', { 'class': 'card' }, [el('h2', { text: '이 달 지우기' }), el('button', { 'class': 'del', type: 'button', text: (m.label || '') + ' 지우기', onclick: function () {
        if (data.months.length < 2) return alert('달이 하나뿐이라 지울 수 없어요.');
        if (confirm((m.label || '이 달') + ' 내용을 지울까요? (내려받아 올리기 전까지 실제 페이지는 그대로예요)')) { data.months.splice(mi, 1); mi = Math.max(0, mi - 1); changed(true); }
      } })]));
      showWarnings();
    } else if (view === 'common') {
      sections(COMMON, data, formEl);
    } else if (view === 'connect') {
      formEl.appendChild(el('div', { 'class': 'note', text: '이 값들은 신청이 본사 구글 시트·야음 텔레그램 방·Formula X·메타 픽셀로 들어가게 하는 연결입니다. 본사가 바꾸라고 할 때만 고치세요.' }));
      var d = el('details', {}, [el('summary', { text: '연결 값 보기 / 고치기' })]);
      sections(CONNECT, data, d);
      formEl.appendChild(d);
    } else {
      formEl.appendChild(help());
    }
    formEl.scrollTop = y;
  }

  function help() {
    var h = el('div', { 'class': 'card' });
    h.innerHTML =
      '<h2>고친 내용을 실제 페이지에 올리는 법 (2분)</h2>' +
      '<ol>' +
      '<li>여기서 글·사진·혜택을 고치고 오른쪽 미리보기로 확인합니다. (고친 내용은 이 컴퓨터 브라우저에 자동 임시저장)</li>' +
      '<li>위쪽 주황 버튼 <b>' + FILE + ' 내려받기</b> → 다운로드 폴더에 <code>' + FILE + '</code>가 생깁니다. (이름이 <code>' + FILE.replace('.js', ' (1).js') + '</code>처럼 바뀌었으면 원래 이름으로 고치세요)</li>' +
      '<li>GitHub에서 페이지 저장소(github.com/seosubin39-create/yaeum)를 엽니다 → <b>Add file</b> → <b>Upload files</b> → <code>' + FILE + '</code>를 끌어다 놓기 → 아래 초록 <b>Commit changes</b>.</li>' +
      '<li>1~2분 뒤 실제 페이지를 새로고침해서 바뀌었는지 확인합니다.</li>' +
      '</ol>' +
      '<h2>달마다 바꾸는 법</h2>' +
      '<ol>' +
      '<li><b>달별 혜택</b> 탭 → <b>+ 다음 달 만들기</b> (지난달 내용이 그대로 복사됨)</li>' +
      '<li><b>글자 한꺼번에 바꾸기</b>로 "12월" → "1월" 등을 바꾸고, 혜택 칸·FAQ·신청 종류를 새 혜택에 맞게 고칩니다.</li>' +
      '<li>미리 올려 두면 <b>시작 시각(1일 0시)</b>에 페이지가 자동으로 새 달로 바뀝니다. 실제 페이지 주소 뒤에 <code>?month=2027-01</code>을 붙이면 미리 볼 수 있어요.</li>' +
      '<li>새 달이 준비 안 됐으면, 지난달 화면에 "마감됐어요" 문구가 보이고 신청은 계속 받습니다.</li>' +
      '</ol>' +
      '<h2>새 사진 넣는 법</h2>' +
      '<ol>' +
      '<li>사진은 가로 1200px 이하 JPG로 줄입니다 (휴대폰 사진 그대로면 느려요). 파일 이름은 영어·숫자로 (예: <code>hero-jan.jpg</code>).</li>' +
      '<li>GitHub 저장소 → <code>assets</code> → <code>yaeum</code> 폴더 → <b>Add file → Upload files</b> → 사진 올리기 → Commit.</li>' +
      '<li>편집기의 사진 칸에 <code>./assets/yaeum/hero-jan.jpg</code>처럼 적습니다. (올리기 전엔 미리보기에 안 보일 수 있어요)</li>' +
      '</ol>' +
      '<h2>지키기</h2>' +
      '<ul>' +
      '<li>가짜 선착순·남은 자리, 정가 부풀리기·줄 그은 정가, "최저가" 쓰지 않기</li>' +
      '<li>끝난 혜택 문구(50%·반값·사전등록·11월 무료·39,000원) 다시 쓰지 않기</li>' +
      '<li>렌더링 사진엔 "완공 예상", 구영점 GX 사진엔 "구영점 수업 모습" 표기</li>' +
      '<li>올린 뒤 시험 신청 1건 → 텔레그램·시트 도착 확인 → 시험 건 삭제</li>' +
      '</ul>';
    return h;
  }

  // ---------- 위쪽 버튼 ----------
  $('#btn-save').addEventListener('click', function () {
    var text = '// ' + (RENEW ? '재등록 페이지(renew.html)' : '신규 신청 페이지(index.html)') + '의 글·사진·혜택이 다 들어 있습니다.\n// 편집기에서 고친 뒤 "' + FILE + ' 내려받기"로 받은 파일을 GitHub에 올리세요.\n// 저장: ' + new Date().toLocaleString('ko-KR') + '\nwindow.SITE = ' + JSON.stringify(data, null, 2) + ';\n';
    var a = el('a', { href: URL.createObjectURL(new Blob([text], { type: 'text/javascript' })), download: FILE });
    document.body.appendChild(a); a.click(); a.remove();
  });
  $('#btn-reset').addEventListener('click', function () {
    if (!confirm('고친 내용을 버리고 지금 올라가 있는 content.js 내용으로 돌아갈까요?')) return;
    localStorage.removeItem(KEY); data = JSON.parse(PUBLISHED); mi = currentIndex(); changed(true);
  });
  $('#btn-load').addEventListener('click', function () { $('#file').click(); });
  $('#file').addEventListener('change', function (e) {
    var file = e.target.files[0]; if (!file) return;
    file.text().then(function (t) {
      try {
        var j = JSON.parse(t.slice(t.indexOf('{'), t.lastIndexOf('}') + 1));
        if (!j.months) throw new Error();
        data = j; mi = currentIndex(); changed(true);
      } catch (err) { alert('이 파일은 읽을 수 없어요. 편집기에서 내려받은 content.js 인지 확인하세요.'); }
    });
    e.target.value = '';
  });

  if (!data.months) data.months = [];
  showState(); build(); reloadPreview();
})();
