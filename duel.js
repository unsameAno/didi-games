/* DIDI Games — 2인 대결 게임 공통 틀 (오목 · 오델로 · 사과게임 대결 · 숫자야구 · 배틀십). common.js → badges.js → party.js 다음에 불러온다.
   party.js 위에 얹어서 대결 상단 카드(나 vs 상대), 차례 넘기기, 시간 초과, 기권승, 상대 전적, 결과 화면을 처리한다.
   NG.duel({ game, turnSec, paths, fresh, start, move, host, side, mid, draw, after, why, key, tick, still, ended })
     start(base)       시작 상태. base.first = 먼저 하는 사람 (첫 판은 무작위, 다음 판부터 번갈아)
     move(st, v)       방장: 차례인 사람이 P.send(v)로 보낸 수를 판정 → P.next(...) 또는 P.finish(...). 잘못된 수면 false
     resign            true면 P.resign()으로 언제든(상대 차례에도) 기권할 수 있음. 버튼은 게임이 그린다 (오델로)
     can(st, uid)      (선택) 그 사람이 둘 수 있는지. false면 시간이 지나도 차례를 넘기지 않음 (오델로)
     host(st)          방장: 차례제가 아닌 단계(phase !== 'run')의 판정
     side(st, uid)     상단 카드의 이름 아래에 넣을 HTML
     after(view, st)   결과 카드 아래에 붙일 내용 · why(st) 결과 설명 문구
   차례제 상태: turn(uid), n(수 번호), skip{uid: 연속 시간 초과}, tally{uid: 이 방에서 이긴 횟수}, win(uid 또는 ''), why */
(() => {
  const NG = window.NG; if (!NG) return;
  const css = `
  .vs { display: flex; flex-direction: column; gap: 10px; padding: 10px 12px 12px; }
  .vs .rw { display: grid; grid-template-columns: minmax(0, 1fr) auto minmax(0, 1fr); align-items: center; gap: 8px; }
  .vs .p { display: flex; align-items: center; gap: 9px; min-width: 0; padding: 5px 6px; } .vs .p.r { flex-direction: row-reverse; text-align: right; }
  .vs .p.on { background: #3b3160; --bc: var(--yellow); } .vs .p:not(.on) { --bc: transparent; }
  .vs .tx { min-width: 0; flex: 1; display: flex; flex-direction: column; gap: 5px; } .vs .nm { font-size: 14px; font-weight: 700; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; line-height: 1.2; }
  .vs .sb { font-size: 12px; color: var(--muted); display: flex; align-items: center; gap: 5px; min-height: 16px; white-space: nowrap; } .vs .r .sb { justify-content: flex-end; }
  .vs .md { min-width: 44px; text-align: center; font-size: 20px; font-weight: 700; color: var(--yellow); font-variant-numeric: tabular-nums; line-height: 1; }
  .vs .pxi, .vs .px { margin: 0; }
  .duo { display: flex; align-items: center; justify-content: center; gap: 18px; } .duo .px { margin: 0; }
  .rsn { font-size: 14px; color: var(--text); line-height: 1.6; word-break: keep-all; text-wrap: balance; }
  .tally { display: flex; align-items: center; justify-content: center; gap: 10px; font-size: 14px; font-weight: 700; max-width: 100%; } .tally span { min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; } .tally b { font-size: 24px; color: var(--yellow); white-space: nowrap; }
  .acts:empty { display: none; }
  /* 아이폰 SE처럼 높이가 낮은 폰: 판이 잘리지 않게 위아래를 줄인다 */
  @media (max-height: 640px) and (max-width: 639px) {
    .wrap { gap: 11px !important; padding-top: 11px !important; padding-bottom: 6px !important; } .vs { padding: 4px 10px 9px; gap: 6px; } .vs .p { padding: 3px 5px; } .vs .p > .px, .vs .p > .px svg { width: 32px !important; height: 32px !important; }
    .acts { padding-top: 8px; padding-bottom: calc(9px + env(safe-area-inset-bottom)); } .acts .msg2 { padding: 4px; }
  }`;
  const st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);
  NG.addT({
    ko: { duMy: '내 차례예요', duFoe: (n) => `${n}님 차례예요`, duWin: (n) => `${n} 승리!`, duDraw: '무승부!', duQuit: (n) => `${n}님이 나가서 이겼어요`, duTime: (n) => `${n}님이 시간을 3번 연속 넘겼어요`, duResign: (n) => `${n}님이 기권했어요`, duSkip: '시간이 지나서 차례가 넘어갔어요', duNow: '차례', duSend: '보내는 중…', duFirst: (n) => `${n}님이 먼저 시작해요` },
    ja: { duMy: 'あなたの番です', duFoe: (n) => `${n}さんの番です`, duWin: (n) => `${n}の勝ち！`, duDraw: '引き分け！', duQuit: (n) => `${n}さんが退出したため勝ちました`, duTime: (n) => `${n}さんが3回連続で時間切れになりました`, duResign: (n) => `${n}さんが投了しました`, duSkip: '時間切れで番が移りました', duNow: '番', duSend: '送信中…', duFirst: (n) => `${n}さんが先攻です` },
  });
  // 도트 도형: inside(x,y)로 모양을 정하면 테두리를 한 칸씩 계산해서 끊기지 않게 그린다. flip이면 세로로 눕힘
  NG.pxShape = (w, h, inside, fill, line = '#2a1f3d', flip) => {
    let r = ''; const at = (x, y) => x >= 0 && y >= 0 && x < w && y < h && inside(x, y);
    const col = (x, y) => !at(x, y) ? '' : !at(x - 1, y) || !at(x + 1, y) || !at(x, y - 1) || !at(x, y + 1) ? line : fill(x, y);
    for (let y = 0; y < h; y++) for (let x = 0; x < w;) { const c = col(x, y); let n = 1; while (x + n < w && col(x + n, y) === c) n++; if (c) r += flip ? `<rect x="${y}" y="${x}" width="1" height="${n}" fill="${c}"/>` : `<rect x="${x}" y="${y}" width="${n}" height="1" fill="${c}"/>`; x += n; }
    return r;
  };
  NG.duel = (o) => {
    const t = NG.t, esc = NG.esc, LIMIT = 3, turnMs = (o.turnSec || 30) * 1000; let pend = {}, lastSkip = '';
    const mk = (s) => `${s.gid}_${s.n}`;
    const P = NG.party({
      ...o, min: 2, fast: true, paths: ['mv', ...(o.resign ? ['gu'] : []), ...(o.paths || [])],
      fresh: () => ({ turn: '', n: 0, first: '', skip: {}, tally: {}, win: '', why: '', skipped: '', ...o.fresh() }),
      // 새로고침한 사람이 구경하던 사람에게 자리를 뺏기지 않게, 방금 겨룬 두 사람을 먼저 앉힌다
      seats: (ids) => { const was = P.cands().filter(id => ids.includes(id)); return [...was, ...ids.filter(id => !was.includes(id))].slice(0, 2); },
      start: (b) => {
        const old = P.state, same = old.first && b.cands.includes(old.first), pair = b.cands.every(id => P.cands(old).includes(id));
        const first = same ? b.cands.find(id => id !== old.first) : b.cands[Math.floor(Math.random() * 2)];
        return o.start({ ...b, first, turn: first, tally: pair ? old.tally || {} : {} });
      },
      host: (s) => {
        if (s.phase !== 'run' || o.live) return o.host(s);
        const gu = o.resign && P.cands(s).find(id => ((P.sub.gu || {})[s.gid] || {})[id]);
        if (gu) return P.finish(s, P.foe(gu, s), 'resign');
        const m = (P.sub.mv || {})[mk(s)];
        if (m && m.u === s.turn && o.move(s, m.v) !== false) return;
        if (P.over(s, 900)) {
          const k = ((s.skip || {})[s.turn] || 0) + 1, skip = { ...(s.skip || {}), [s.turn]: k };
          if (k >= LIMIT) P.finish({ ...s, skip }, P.foe(s.turn, s), 'time');
          else { const foe = P.foe(s.turn, s), stay = o.can && !o.can(s, foe); P.push({ ...s, skip, n: s.n + 1, turn: stay ? s.turn : foe, skipped: stay ? '' : s.turn, endAt: NG.now() + turnMs, dur: turnMs }); }
        }
      },
      quit: (s, live) => { if (live.length !== 1 || !P.cands(s).includes(live[0])) return false; P.finish(s, live[0], 'quit'); return true; },
      key: (s) => [s.n, s.turn, pend[mk(s)] != null, o.key ? o.key(s) : ''].join('/'),
      tick: (s) => {
        const c = document.getElementById('vsClock'); if (c && !o.live && s.dur) c.textContent = Math.ceil(P.left() / 1000);
        if (s.phase === 'run' && s.skipped && lastSkip !== mk(s)) { lastSkip = mk(s); NG.toast(t('duSkip'), 1800); }
        if (o.tick) o.tick(s);
      },
      draw: { ...o.draw, end },
    });
    P.foe = (id, s) => P.cands(s).find(x => x !== id);
    P.left2 = () => P.isIn() ? P.me : P.cands()[0];                     // 상단 카드 왼쪽은 항상 나 (구경 중이면 첫 번째 사람)
    P.myTurn = (s) => P.isIn() && s.phase === 'run' && s.turn === P.me && pend[mk(s)] == null && P.left() > 0;
    P.pend = (s) => pend[mk(s)];
    P.send = (v) => { const s = P.state; if (!P.myTurn(s)) return; const k = mk(s); pend = { [k]: v }; P.room.ref.child('mv/' + k).set({ u: P.me, v }).catch(() => { pend = {}; P.render(true); }); P.render(); };
    P.resign = () => { const s = P.state; if (o.resign && P.isIn() && s.phase === 'run') P.room.ref.child(`gu/${s.gid}/${P.me}`).set(true).catch(() => {}); };
    P.next = (s, patch, again) => P.push({ ...s, ...patch, n: s.n + 1, turn: again ? s.turn : P.foe(s.turn, s), skipped: '', skip: { ...(s.skip || {}), [s.turn]: 0 }, endAt: NG.now() + turnMs, dur: turnMs });
    P.go = (s, patch) => ({ ...s, ...patch, phase: 'run', turn: s.first, endAt: NG.now() + turnMs + 1000, dur: turnMs });
    P.finish = (s, win, why, patch) => { const tally = { ...(s.tally || {}) }; if (win) tally[win] = (tally[win] || 0) + 1; P.push({ ...s, ...patch, phase: 'end', win: win || '', why, tally, endAt: 0, dur: 0 }); NG.recordTeam(o.game, P.cands(s), win ? [win] : []); };
    P.vs = (view, s) => {
      const a = P.left2(), b = P.foe(a), one = (id, r) => `<div class="p pxb${r ? ' r' : ''}${s.phase === 'run' && !o.live && s.turn === id ? ' on' : ''}">${P.av(id, 40)}<span class="tx"><span class="nm">${esc(P.name(id))}</span><span class="sb">${o.side ? o.side(s, id) : ''}</span></span></div>`;
      view.insertAdjacentHTML('beforeend', `<div class="card vs"><div class="rw">${one(a)}<div class="md" id="vsClock">VS</div>${one(b, 1)}</div>${P.bar()}</div>`);
    };
    P.turnMsg = (acts, s, mine) => P.msg(acts, !P.isIn() ? `${t('ptWatch')} · ${t('duFoe', P.name(s.turn))}` : P.pend(s) != null ? t('duSend') : s.turn === P.me ? mine || t('duMy') : t('duFoe', P.name(s.turn)));
    function end(view, acts, s) {
      const [a, b] = P.cands(s), win = s.win, lose = win && P.foe(win, s);
      if (s.aborted) view.insertAdjacentHTML('beforeend', `<div class="card qcard">${NG.icon(NG.game(o.game).icon, 128)}<div class="sub">${t('ptAlone')}</div></div>`);
      else {
        const why = s.why === 'quit' ? t('duQuit', P.name(lose)) : s.why === 'resign' ? t('duResign', P.name(lose)) : s.why === 'time' ? t('duTime', P.name(lose)) : o.why(s), tl = s.tally || {}, L = P.left2(), R = P.foe(L);
        view.insertAdjacentHTML('beforeend', `<div class="card qcard"><div class="duo">${win ? P.av(win, 128, 'happy') + P.av(lose, 80, 'sad') : P.av(a, 112, 'happy') + P.av(b, 112, 'happy')}</div><div class="q">${win ? t('duWin', esc(P.name(win))) : t('duDraw')}</div><div class="rsn">${why}</div><div class="tally"><span>${esc(P.name(L))}</span><b>${tl[L] || 0} : ${tl[R] || 0}</b><span>${esc(P.name(R))}</span></div></div>`);
        if (o.after) o.after(view, s);
        if (win === P.me) P.party(s.gid);
      }
      P.endActs(acts);
    }
    return P;
  };
})();
