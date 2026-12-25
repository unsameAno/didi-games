/* DIDI Games — 파티 게임 공통 틀 (밸런스 게임 · 진진가 · 딱 10초). common.js, badges.js 다음에 불러온다.
   상단바·대기실·시작 버튼·타이머 막대·게임 중단·방장 판정 주기·뱃지 1회 기록을 여기서 처리하고, 각 게임은 자기 화면과 규칙만 갖는다.
   모든 시간은 state.endAt(서버 시각) 기준이라 매초 state를 보내지 않는다. */
(() => {
  const NG = window.NG; if (!NG) return;
  const css = `
  body { display: flex; flex-direction: column; min-height: 100dvh; touch-action: manipulation; }
  .top { position: sticky; top: 0; z-index: 6; }
  .top h1 { font-size: 15px; } .top .pxi { margin: 0; }
  .top button { min-height: 36px; padding: 6px 12px; font-size: 13px; margin: 0; }
  .tbtns { margin-left: auto; display: flex; gap: 8px; }
  @media (max-width: 760px) { .top .logo-t, .top h1 .pxi { display: none; } .top button { padding: 6px 7px; font-size: 12px; } .top h1 { font-size: 14px; } .tbtns { gap: 7px; } }
  .wrap { flex: 1; width: 100%; max-width: 600px; margin: 0 auto; padding: 20px 15px 16px; display: flex; flex-direction: column; gap: 18px; }
  .qcard { text-align: center; padding: 18px 14px; display: flex; flex-direction: column; gap: 12px; align-items: center; }
  .qcard .pxi, .qcard .px { margin: 0; }
  .qcard .q { font-size: clamp(19px, 5.4vw, 25px); font-weight: 700; color: var(--yellow); line-height: 1.45; word-break: keep-all; overflow-wrap: anywhere; text-wrap: balance; text-shadow: 3px 3px 0 var(--ink); }
  .qcard .sub { font-size: 13px; color: var(--muted); line-height: 1.7; word-break: keep-all; text-wrap: balance; }
  .qcard .lbl { font-size: 13px; color: var(--text); font-weight: 700; display: flex; gap: 8px; align-items: center; justify-content: center; }
  .tbar { width: 100%; height: 10px; background: var(--ink); position: relative; flex-shrink: 0; }
  .tbar i { position: absolute; inset: 0 auto 0 0; background: var(--mint); } .tbar.hot i { background: var(--yellow); }
  .grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 14px 12px; padding: 3px; }
  .prow { display: flex; align-items: center; gap: 10px; padding: 9px 10px; min-height: 56px; background: var(--panel); font-size: 15px; font-weight: 700; min-width: 0; }
  .prow .nm { min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; flex: 1; text-align: left; }
  .prow .tag { font-size: 12px; background: var(--ink); color: var(--muted); padding: 2px 6px; white-space: nowrap; }
  .prow.me { --bc: var(--purple); } .prow.win { --bc: var(--yellow); }
  .list { display: flex; flex-direction: column; gap: 12px; padding: 3px; }
  .list .no { width: 26px; text-align: center; color: var(--muted); flex-shrink: 0; } .list .win .no { color: var(--yellow); }
  .list .val { color: var(--yellow); font-variant-numeric: tabular-nums; white-space: nowrap; }
  .note { text-align: center; color: var(--muted); font-size: 13px; line-height: 1.7; word-break: keep-all; }
  .acts { position: sticky; bottom: 0; z-index: 5; width: 100%; max-width: 600px; margin: 0 auto; padding: 12px 18px calc(14px + env(safe-area-inset-bottom)); background: var(--bg); display: flex; gap: 14px; align-items: center; }
  .acts button { flex: 1; font-size: 17px; padding: 13px 10px; display: inline-flex; align-items: center; justify-content: center; }
  .acts .msg2 { flex: 1; text-align: center; color: var(--muted); font-size: 14px; padding: 8px 4px; line-height: 1.6; word-break: keep-all; }`;
  const st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);

  NG.addT({
    ko: { ptWait: '친구를 기다리는 중…', ptWaitText: (c) => `친구에게 방 코드 「${c}」를 알려 주세요.<br>노란 코드를 누르면 복사돼요.`, ptPlayers: (n) => `참가자 ${n}명`,
      ptNeed: (n) => `${n}명부터 시작할 수 있어요`, ptHostWait: '방장이 시작하기를 기다리는 중…', ptStart: '게임 시작', ptAgain: '한 판 더', ptLobby: '로비로',
      ptNext: '다음으로', ptResult: '결과 보기', ptWatch: '지금은 구경 중이에요', ptAlone: '함께할 사람이 부족해서 게임을 마쳤어요' },
    ja: { ptWait: '友達を待っています…', ptWaitText: (c) => `友達に部屋コード「${c}」を教えてください。<br>黄色いコードを押すとコピーできます。`, ptPlayers: (n) => `参加者 ${n}人`,
      ptNeed: (n) => `${n}人から始められます`, ptHostWait: 'ホストの開始を待っています…', ptStart: 'ゲーム開始', ptAgain: 'もう一回', ptLobby: 'ロビーへ',
      ptNext: '次へ', ptResult: '結果を見る', ptWatch: '今は見学中です', ptAlone: '参加者が足りないため、ゲームを終了しました' },
  });

  NG.esc = NG.esc || ((s) => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])));
  const arr = (x) => (Array.isArray(x) ? x : Object.values(x || {})).filter(v => v != null);   // Firebase가 배열을 객체로 돌려줘도 안전하게
  NG.arr = NG.arr || arr;

  /* NG.party({ game, min, fresh, paths, start, host, draw, key, tick, pill, ended })
     fresh()          대기실 상태 (phase, gid, cands, ppl, endAt, dur은 자동으로 들어감)
     paths            판마다 비우는 임시 경로 (예: ['pick']). P.sub[경로]에 최신 값이 들어온다
     start(base)      방장: 시작 상태를 돌려줌
     host(st)         방장: 0.25초마다 판정. P.push(새 상태)
     draw[phase](view, acts, st)  화면 그리기 (key가 바뀔 때만)
     key(st)          화면을 다시 그려야 하는지 정하는 값
     still(st)        true면 사람이 드나들어도 다시 그리지 않음 (글 입력 중 보호)
     tick(st)         0.1초마다 부분 갱신
     quit(st, live)   사람이 min보다 적게 남았을 때. true를 돌려주면 직접 처리한 것(기권승 등), 없으면 무효로 끝남
     seats(ids)       시작할 때 참가할 사람을 직접 고름 (없으면 먼저 들어온 순서대로 max명)
     fast             true면 기록이 도착하는 즉시 host를 부른다 (번갈아 두는 게임)
     ended(st)        판이 정상으로 끝났을 때 한 번 (뱃지 기록) */
  NG.party = (o) => {
    const $ = (id) => document.getElementById(id), t = NG.t, esc = NG.esc, info = NG.game(o.game);
    const name = info.name[NG.ui]; document.title = `${name} · DIDI Games`;
    document.body.insertAdjacentHTML('afterbegin', `<div class="top"><span id="logoSlot"></span><h1>${NG.icon(info.icon, 16)}<span>${esc(name)}</span></h1><span class="code-chip" id="codeChip"></span><span class="pill hidden" id="roundPill"></span><span class="tbtns"><button class="btn-danger hidden" id="stopBtn"></button><button class="btn-ghost" id="leaveBtn" data-t="leave"></button></span></div><div class="wrap" id="view"></div><div class="acts" id="acts"></div><canvas id="confetti"></canvas>`);
    const code = NG.codeFromHash() || NG.genCode();
    try { history.replaceState(null, '', '#' + code.toLowerCase()); } catch {}
    const room = new NG.Room(o.game, code), me = NG.me.uid;
    const fresh = () => ({ phase: 'lobby', gid: 0, cands: [], ppl: {}, endAt: 0, dur: 0, ...o.fresh() });
    const busy = (ph) => ph !== 'lobby' && ph !== 'end';
    let lastKey = '', celebrated = 0;

    const P = { room, me, code, state: fresh(), sub: {},
      push: (s) => room.pushState(s),
      cands: (s) => arr((s || P.state).cands),
      isIn: () => P.cands().includes(me),
      here: (id) => room.present ? !!room.present(id, 20) : !!room.players[id],
      live: (s) => P.cands(s).filter(P.here),
      // 중간에 나간 사람도 이름과 캐릭터가 보이게 판을 시작할 때 저장해 둔 값을 쓴다
      name: (id) => { const p = (P.state.ppl || {})[id]; return (p && p.n) || room.nameOf(id); },
      // mood('happy' | 'sad')를 주면 표정이 바뀐 캐릭터
      av: (id, size, mood) => { const p = (P.state.ppl || {})[id], a = p ? p.a : room.avOf(id); return mood ? NG.moodSVG(a, size, mood) : NG.avatarSVG(a, size); },
      who: (ids, old) => { const r = { ...(old || {}) }; for (const id of ids) r[id] = { n: room.nameOf(id), a: room.avOf(id) }; return r; },
      left: () => Math.max(0, (P.state.endAt || 0) - NG.now()),
      over: (s, grace = 600) => NG.now() > s.endAt + grace,     // 늦게 도착하는 기록을 잠깐 기다림
      bar: () => '<div class="tbar"><i id="tbarFill"></i></div>',
      btn: (cls, text, fn, icon) => { const b = NG.el('button', cls); b.innerHTML = `${icon ? NG.icon(icon, 14) : ''}<span>${text}</span>`; b.addEventListener('click', fn); return b; },
      msg: (acts, text) => { const m = NG.el('div', 'msg2', text); m.id = 'actMsg'; acts.appendChild(m); return m; },
      party: (key) => { if (celebrated !== key) { celebrated = key; NG.confetti(); } },
      render: (force) => render(force),
    };

    $('logoSlot').outerHTML = NG.logoHTML(true);
    NG.applyText(); $('codeChip').textContent = code; NG.bindCodeChip($('codeChip'), code);
    NG.bindLogo(document, () => room.leave());
    const leave = async () => { try { await room.leave(); } catch {} location.href = 'index.html'; };
    $('leaveBtn').addEventListener('click', leave);

    const clean = () => (o.paths || []).forEach(p => room.ref.child(p).remove().catch(() => {}));
    function start() {
      const ids = o.seats ? o.seats(room.playerList().map(p => p.id)) : room.active().map(p => p.id); if (!room.isHost || ids.length < o.min) return;
      clean();
      const s = P.state, base = { ...fresh(), gid: Math.floor(NG.now()) % 1000000000, cands: ids, ppl: P.who(ids), lang: s.lang || NG.ui, langSet: true };
      P.push(o.start(base));
    }
    const stopper = NG.bindStop(room, { btn: $('stopBtn'), playing: () => busy(P.state.phase), stop: (keep) => { clean(); P.push({ ...fresh(), ...keep }); } });

    function lobby(view, acts) {
      const list = room.playerList(), ok = room.active().length >= o.min;
      view.insertAdjacentHTML('beforeend', `<div class="card qcard">${NG.icon(info.icon, 112)}<div class="q">${t('ptWait')}</div><div class="sub">${t('ptWaitText', code)}</div><div class="lbl">${NG.icon('people', 16)}<span>${t('ptPlayers', list.length)}</span></div></div>`);
      const g = NG.el('div', 'grid');
      for (const p of list) { const d = NG.el('div', 'prow pxb' + (p.id === me ? ' me' : '')); d.innerHTML = `${NG.avatarSVG(p.av, 36)}<span class="nm">${esc(room.nameOf(p.id))}</span>${p.id === room.hostId() ? `<span class="tag">${t('host')}</span>` : ''}`; g.appendChild(d); }
      view.appendChild(g);
      if (room.isHost && ok) acts.appendChild(P.btn('btn-main', t('ptStart'), start, 'play'));
      else P.msg(acts, ok ? t('ptHostWait') : t('ptNeed', o.min));
    }
    P.endActs = (acts) => {
      if (room.isHost) { const b = P.btn('btn-main', t('ptAgain'), start); b.disabled = room.active().length < o.min; acts.appendChild(b); }
      acts.appendChild(P.btn('btn-ghost', t('ptLobby'), leave));
    };

    function tick() {
      const s = P.state, bar = $('tbarFill');
      if (bar && s.dur) { const l = P.left(); bar.style.width = Math.min(100, l / s.dur * 100) + '%'; bar.parentElement.classList.toggle('hot', l <= 3000); }
      if (o.tick) o.tick(s);
    }
    function render(force) {
      const s = P.state; stopper.sync(s);
      const pt = o.pill && busy(s.phase) ? o.pill(s) : ''; $('roundPill').classList.toggle('hidden', !pt); $('roundPill').textContent = pt;
      const still = o.still && o.still(s);
      const key = [s.phase, s.gid, still ? '' : room.playerList().map(p => p.id + p.name).join(','), still ? '' : room.isHost, o.key ? o.key(s) : ''].join('|');
      if (!force && key === lastKey) { tick(); return; }
      lastKey = key;
      const view = $('view'), acts = $('acts'); view.innerHTML = ''; acts.innerHTML = '';
      (s.phase === 'lobby' ? lobby : o.draw[s.phase])(view, acts, s);
      tick();
    }

    let badgeGid = 0;
    room.on('state', (raw) => {
      const pp = P.state.phase, pg = P.state.gid, s = { ...fresh(), ...(raw || {}) };
      P.state = s;
      if (s.phase === 'end' && busy(pp) && pg === s.gid && badgeGid !== s.gid) { badgeGid = s.gid; if (P.isIn() && !s.aborted && o.ended) o.ended(s); }
      render();
    });
    room.on('players', () => render());
    const judge = () => {
      const s = room.state;
      if (room.isHost && s && busy(s.phase)) {
        const live = P.live(s), st = { ...fresh(), ...s };
        if (live.length < o.min) { if (!o.quit || !o.quit(st, live)) P.push({ ...s, phase: 'end', aborted: true }); } else o.host(st);
      }
    };
    setInterval(judge, 250);
    setInterval(tick, 100);
    room.join(fresh()).then(r => {
      if (r.error) { location.href = 'index.html?err=' + encodeURIComponent(r.error); return; }
      if (info.rank) NG.touchProfile(o.game);
      for (const p of (o.paths || []).concat(o.watch || [])) room.listen(room.ref.child(p), 'value', (s) => { P.sub[p] = s.val() || {}; render(); if (o.fast) judge(); });
      render(true);
    });
    Promise.resolve().then(() => render(true));             // 게임 쪽에서 P를 받은 다음에 첫 화면을 그린다
    return P;
  };
})();
