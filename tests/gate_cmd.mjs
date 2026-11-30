// (7.1) TƯỚNG CẦM QUÂN + THẺ QUỐC GIA — chạm thật như người chơi, trên Android/iOS ngang và dọc
import { launch, open, ok, finish, DEVICES, PORTRAIT } from './lib.mjs';
const b=await launch();
const over=(R)=>{ const k=Object.keys(R), bad=[]; for(let i=0;i<k.length;i++) for(let j=i+1;j<k.length;j++){ const a=R[k[i]], c=R[k[j]]; if(/băng/.test(k[i]+k[j])) continue; if(a.x<c.x+c.w-1&&c.x<a.x+a.w-1&&a.y<c.y+c.h-1&&c.y<a.y+a.h-1) bad.push(k[i]+' × '+k[j]); } return bad; };
for(const [nm,dev] of [...DEVICES,...PORTRAIT]){ console.log(nm); const T=await open(b,dev), {p}=T;
  // có sẵn 2 tướng Đại Việt: Trần Hưng Đạo (Tiến công) + một vị Hành quân
  const ids=await T.ev(()=>{ const L=BW_HEROES_OF.daiviet, a=L.find(h=>h.skill==='vanguard')||L[0], r=L.find(h=>h.skill==='rider'&&h.id!==a.id)||L.find(h=>h.id!==a.id);
    save.civ='daiviet'; save.gen={own:{[a.id]:0,[r.id]:0},on:{daiviet:[a.id,r.id]},slot2:1}; Save.set(save); return [a.id,r.id,a.name,r.name]; });
  // 1) hộp BATTLE có hàng 🎖️ GENERALS ghi tên tướng; chạm mở màn tướng; "Back" quay lại hộp BATTLE
  let r=await T.tapEl('#bBW'); await p.waitForTimeout(350);
  const row=await T.ev(()=>document.getElementById('genPickTxt').textContent);
  ok(r.ok&&await T.vis('#bGenPick')&&row.includes(ids[2])&&row.includes(ids[3])&&await T.ev(()=>document.querySelectorAll('#genPickImg img').length===2),`hộp BATTLE: hàng "🎖️ GENERALS" hiện 2 chân dung + tên (${row})`);
  r=await T.tapEl('#bGenPick'); ok(r.ok&&await T.vis('#gens')&&/tap a portrait/.test(await T.ev(()=>document.querySelector('#gens .note').textContent)),'chạm → mở màn Generals, có dòng hướng dẫn "tap a portrait… then one of your armies"');
  await T.ev(()=>document.querySelector('#gens [data-back]').scrollIntoView({block:'center'})); r=await T.tapEl('#gens [data-back]'); ok(r.ok&&await T.vis('#bossPick'),'Back → về lại hộp BATTLE');
  await T.ev(()=>{ document.getElementById('bossPick').classList.add('hidden'); });
  // 2) vào trận: tướng đóng ở kinh đô, có chân dung ở hàng nút dưới trái
  await T.hookDraw(); await T.startBattle({civ:'daiviet',map:3},2); await T.settle();
  let s=await T.ev(()=>{ const bw=__ltm.bw, cap=bw.nodes.find(n=>n.capOf===bw.localFid); return {n:bw.gens.length, atCap:bw.gens.every(g=>g.at===cap), gl:(cap._gl||[]).length, note:bw.notes.map(x=>x.text).join('|'), btn:(bw._genBtns||[]).length}; });
  ok(s.n===2&&s.atCap&&s.gl===2&&/wait at your capital/.test(s.note)&&s.btn===2,`vào trận: 2 tướng ở kinh đô, thông báo hướng dẫn, 2 chân dung trên HUD`);
  ok(over(await T.ev(()=>__ltm.bw.hudRects())).length===0,`chân dung tướng không đè nút HUD nào: ${over(await T.ev(()=>__ltm.bw.hudRects())).join(', ')}`);
  // 3) xuất một đạo quân từ kinh đô ra đồng
  const aw=await T.ev(()=>{ const bw=__ltm.bw, cap=bw.nodes.find(n=>n.capOf===bw.localFid); cap.count=Math.max(cap.count,600); const dx=BW.W/2-cap.x, dy=BW.H/2-cap.y, L=Math.hypot(dx,dy)||1; const a=bw.send(cap,{x:cap.x+dx/L*300,y:cap.y+dy/L*300,id:-1}); a.prep=0; window.__A=a; return 0; });
  await p.waitForTimeout(1500);
  // chạm chân dung 1 → chế độ giao tướng (có dòng gợi ý) → chạm đạo quân
  await p.waitForTimeout(200); let pr=await T.ev(()=>{ const r=__ltm.bw._genBtns[0]; return [r.x+r.w/2,r.y+r.h/2]; }); await T.tap(pr[0],pr[1]); await T.settle();
  s=await T.ev(()=>({pick:!!__ltm.bw.genPick, hint:__ltm.bw._genHint}));
  const hintTxt=await T.drawn('Tap one of your armies');
  ok(s.pick&&(hintTxt.length>0||!s.hint),`chạm chân dung ${ids[2]}: vào chế độ giao quân, hiện dòng "Tap one of your armies or posts…"`);
  let ax=await T.ev((i)=>{ const a=window.__A; return [a.x,a.y-28]; },aw); let sp=await T.aim(ax[0],ax[1]); await T.settle(); sp=await T.scr(ax[0],ax[1]);
  // máy quay vừa dời: giữ nguyên chế độ chọn (không chạm gì khác)
  await T.tap(sp[0],sp[1]); await p.waitForTimeout(250);
  s=await T.ev((i)=>{ const bw=__ltm.bw, a=window.__A, g=bw.gens[0]; return {at:g.at===a, gb:a._gb&&a._gb.vanguard, gl:(a._gl||[]).join(), cd:g.cd, pick:!!bw.genPick}; },aw);
  ok(s.at&&s.gb>0&&s.gl===ids[0]&&s.cd>0&&!s.pick,`chạm đạo quân: ${ids[2]} sang cầm đạo đó (Tiến công +${Math.round((s.gb||0)*100)}%), bắt đầu thời gian chờ ${Math.round(s.cd)}s`);
  ok((await T.drawn('now leads this army')).length>0,'chữ nổi "… now leads this army" hiện trên bản đồ');
  // chọn đạo quân đó: thẻ binh chủng ghi tên tướng
  await T.tap(sp[0],sp[1]); await p.waitForTimeout(200);
  ok((await T.drawn('^🎖️ '+ids[2])).length>0||(await T.drawn(ids[2]+' ·')).length>0,`chọn đạo quân: thẻ dưới đáy ghi "🎖️ ${ids[2]} · …" — biết tướng đang ở đạo nào`);
  await T.ev(()=>{ const bw=__ltm.bw; bw.sel=bw.selA=null; bw.selG=null; bw.menu=null; });
  // 4) đang chờ: chạm chân dung rồi chạm kinh đô → không đổi, báo còn bao lâu
  await p.waitForTimeout(200); pr=await T.ev(()=>{ const r=__ltm.bw._genBtns[0]; return [r.x+r.w/2,r.y+r.h/2]; }); await T.tap(pr[0],pr[1]); await p.waitForTimeout(150);
  let cp=await T.ev(()=>{ const c=__ltm.bw.nodes.find(n=>n.capOf===__ltm.bw.localFid); return [c.x,c.y]; }); let cs=await T.aim(cp[0],cp[1]); await T.settle(); cs=await T.scr(cp[0],cp[1]);
  await T.tap(cs[0],cs[1]); await p.waitForTimeout(200);
  ok(await T.ev((i)=>__ltm.bw.gens[0].at===window.__A,aw),'chưa hết thời gian chờ: tướng không nhảy chỗ (báo "still riding")');
  // 5) tướng thứ 2 (Hành quân) cũng giao cho đạo đó → đạo đi nhanh hơn
  const v0=await T.ev((i)=>{ const bw=__ltm.bw, a=window.__A; return bw.mvSpeed(a,bw.mvProfile(a)); },aw);
  ax=await T.ev((i)=>{ const a=window.__A; return [a.x,a.y-28]; },aw);
  await p.waitForTimeout(200); pr=await T.ev(()=>{ const r=__ltm.bw._genBtns[1]; return [r.x+r.w/2,r.y+r.h/2]; }); await T.tap(pr[0],pr[1]); await p.waitForTimeout(150);
  sp=await T.aim(ax[0],ax[1]); await T.settle(); sp=await T.scr(ax[0],ax[1]); await T.tap(sp[0],sp[1]); await p.waitForTimeout(200);
  const v1=await T.ev((i)=>{ const bw=__ltm.bw, a=window.__A; return bw.mvSpeed(a,bw.mvProfile(a)); },aw);
  ok(await T.ev((i)=>__ltm.bw.gens[1].at===window.__A&&(window.__A._gl||[]).length===2,aw)&&v1>v0*1.05,`${ids[3]} (Hành quân) cũng cầm đạo đó: tốc độ ×${(v1/v0).toFixed(2)}, trên bản đồ có 2 chân dung`);
  // 6) chạm lần 2 vào chân dung = tìm tướng (máy quay nhảy tới)
  await T.ev(()=>{ const bw=__ltm.bw; bw.camX=0; bw.camY=0; }); await T.settle();
  if(process.env.DBG) await T.ev(()=>{ window.__c=[]; const bw=__ltm.bw, S=bw.tapScreen, TT=bw.tap; bw.tapScreen=function(x,y){ const r=S.call(this,x,y); window.__c.push(['S',x,y,r,!!this.genPick]); return r; }; bw.tap=function(x,y){ window.__c.push(['T',Math.round(x),Math.round(y)]); return TT.call(this,x,y); }; });
  await p.waitForTimeout(200); pr=await T.ev(()=>{ const r=__ltm.bw._genBtns[0]; return [r.x+r.w/2,r.y+r.h/2]; }); await T.tap(pr[0],pr[1]); await p.waitForTimeout(120);
  if(process.env.DBG) console.log(await T.ev((pr)=>{ const e=document.elementFromPoint(pr[0],pr[1]); return 'TOP '+JSON.stringify(window.__c)+' '+(e&&(e.id||e.className||e.tagName))+' '+JSON.stringify(__ltm.bw.hudRects()); },pr));
  if(process.env.DBG) console.log(await T.ev((pr)=>JSON.stringify({pick:!!__ltm.bw.genPick, on:__ltm.bw.genBarOn(), btn:__ltm.bw._genBtns, pr, sel:!!(__ltm.bw.sel||__ltm.bw.selA), menu:!!__ltm.bw.menu, rp:__ltm.bw.rallyPick, ro:__ltm.bw.rallyOpen, go:__ltm.bw.gearOpen}),pr));
  await T.tap(pr[0],pr[1]); await p.waitForTimeout(1200); await T.settle();
  s=await T.ev((i)=>{ const bw=__ltm.bw, a=window.__A, sc=bw.scale0*bw.zoom, x=(a.x-bw.camX)*sc, y=(a.y-bw.camY)*sc; return x>0&&x<bw.lastVw&&y>0&&y<bw.lastVh; },aw);
  if(process.env.DBG&&!s) console.log(await T.ev(()=>{ const bw=__ltm.bw, a=window.__A, g=bw.gens[0]; return JSON.stringify({at:g.at===a, gat:g.at&&[g.at.x,g.at.y,g.at.done,g.at.count], a:[a.x,a.y,a.done,a.count], cam:[bw.camX,bw.camY,bw.zoom], pick:!!bw.genPick, W:BW.W,H:BW.H}); }));
  ok(s,'chạm chân dung 2 lần: máy quay nhảy tới đạo quân của tướng');
  // 7) đạo quân nhập vào đạo bên cạnh → tướng đi theo; đạo quân tan → tướng chạy về trại
  s=await T.ev((i)=>{ const bw=__ltm.bw, a=window.__A, b2={owner:bw.localFid,type:a.type,count:300,x:a.x+60,y:a.y,food:100}; bw.armies.push(b2); b2.count+=a.count; a.count=0; a.done=true; bw.update(0.05);
    const ok1=bw.gens.every(g=>g.at===b2)&&(b2._gl||[]).length===2;
    b2.count=0; b2.done=true; bw.update(0.05); const at=bw.gens[0].at; return {ok1, camp:!!(at&&at.id!=null&&at.owner===bw.localFid), note:bw.notes.map(x=>x.text).join('|')}; },aw);
  ok(s.ok1,'đạo quân nhập vào đạo bên cạnh: cả 2 tướng sang đạo mới');
  ok(s.camp&&/escaped and fell back/.test(s.note),'đạo quân bị diệt: tướng thoát về trại / cứ điểm gần nhất, có thông báo');
  // 8) lưu / tải ván giữ đúng chỗ tướng
  s=await T.ev(()=>{ const bw=__ltm.bw, a={owner:bw.localFid,type:'spear',count:400,x:bw.nodes[0].x+500,y:bw.nodes[0].y+100,food:100}; bw.armies.push(a); bw.gens[0].cd=0; bw.genAssign(bw.gens[0],a); const sv=JSON.parse(JSON.stringify(bw.saveState()));
    const w=new BigWar(bw.lv,bw.cfg); w.genSetup(bw.gens.map(g=>({id:g.id,lv:g.lv}))); w.loadState(sv); const k=bw.armies.indexOf(a); return {j:true, same:w.gens[0].at===w.armies[k], gb:!!(w.armies[k]._gb&&w.armies[k]._gb.vanguard), cap:!!(w.gens[1].at&&bw.gens[1].at&&w.gens[1].at.id===bw.gens[1].at.id)}; });
  ok(s.same&&s.gb&&s.cap,'lưu rồi tải ván: tướng vẫn ở đúng đạo quân / trại cũ, tài năng vẫn có hiệu lực');
  // 9) THẺ QUỐC GIA: chạm cứ điểm địch (không chọn gì)
  const en=await T.ev(()=>{ const bw=__ltm.bw, F=bw.localFid, n=bw.nodes.filter(n=>n.owner!==F&&n.owner!==2&&n.camp)[0]; return n? [n.x,n.y,n.owner] : null; });
  await T.ev(()=>{ const bw=__ltm.bw; bw.sel=bw.selA=null; bw.selG=null; bw.menu=null; bw.genPick=null; });
  let es=await T.aim(en[0],en[1]); await T.settle(); es=await T.scr(en[0],en[1]); await T.tap(es[0],es[1]); await p.waitForTimeout(250);
  s=await T.ev(()=>{ const bw=__ltm.bw, I=bw.infoC; return I? {box:!!bw._infoBox, l:bw.natLines(I.ref,I.kind), nm:bw.natName(I.ref.owner)} : null; });
  ok(s&&s.box&&s.l[0].includes(s.nm)&&/enemy|fighting/.test(s.l[0]),`chạm trại địch: thẻ quốc gia "${s&&s.l[0]}"`);
  ok(s&&/Camp|Capital/.test(s.l[1])&&/camp/.test(s.l[2]),`thẻ ghi loại cứ điểm, quân số, số trại/cứ điểm và binh chủng tinh nhuệ: ${s&&s.l.slice(1).join(' / ')}`);
  ok((await T.drawn(s? s.nm.slice(0,6) : '@@')).length>0,'thẻ quốc gia thật sự vẽ trên màn hình');
  ok(over(await T.ev(()=>__ltm.bw.hudRects())).length===0,`thẻ quốc gia không đè nút HUD: ${over(await T.ev(()=>__ltm.bw.hudRects())).join(', ')}`);
  // chọn đạo quân ta rồi chạm trại địch: bảng lệnh có dòng tên nước
  s=await T.ev(()=>{ const bw=__ltm.bw, a=bw.gens[0].at; bw.infoC=null; bw.sel=null; bw.selA=a&&a.count!=null&&a.id==null? a : null; if(!bw.selA){ const n=bw.nodes.find(q=>q.owner===bw.localFid&&q.count>0); bw.sel=n; } return true; });
  es=await T.scr(en[0],en[1]); await T.tap(es[0],es[1]); await p.waitForTimeout(250);
  s=await T.ev(()=>{ const m=__ltm.bw.menu; return m&&m.who||''; }); const wdr=await T.drawn(s? s.slice(0,8).replace(/[.*+?^${}()|[\]\\]/g,'\\$&') : '@@');
  ok(await T.ev((o)=>{ const m=__ltm.bw.menu; return !!m&&!!m.who&&m.who.includes(__ltm.bw.natName(o)); },en[2])&&wdr.length>0,`có quân đang chọn → chạm trại địch: bảng lệnh có dòng tên nước "${s}" (vẽ trên màn hình)`);
  await T.ev(()=>{ const bw=__ltm.bw; bw.menu=null; bw.sel=bw.selA=null; });
  // 10) bản đồ Đại chiến nhiều nước: chạm quân nước khác → tên nước + văn minh
  await T.ev(()=>{ stopBigWar(false); }); await T.startBattle({royale:12,seed:5,civ:'daiviet',diff:1,bio:1},5); await T.settle();
  const fx=await T.ev(()=>{ const bw=__ltm.bw, F=bw.localFid, cap=bw.nodes.find(n=>n.capOf===F); const n=bw.nodes.filter(n=>n.owner>=3&&n.camp).sort((a,b)=>Math.hypot(a.x-cap.x,a.y-cap.y)-Math.hypot(b.x-cap.x,b.y-cap.y))[0]; const dx=BW.W/2-cap.x, dy=BW.H/2-cap.y, L=Math.hypot(dx,dy)||1; let P=null; for(let k=0;k<80&&!P;k++){ const rr=1300+k*40, x=cap.x+dx/L*rr+(k%2? 1 : -1)*k*25, y=cap.y+dy/L*rr; if(bw.nodes.every(q=>Math.hypot(q.x-x,q.y-y)>260)) P=[x,y]; } if(!P) P=[cap.x+dx/L*1300,cap.y+dy/L*1300]; bw.armies.push({owner:F,type:'spear',count:60,x:P[0],y:P[1]+300,food:100,camped:true}); bw._updateVision(); const a={owner:n.owner,type:bw.civType(n.owner),count:420,x:P[0],y:P[1],to:n.id,food:100,prep:999}; bw.armies.push(a); bw.time=Math.max(bw.time,20); return [a.x,a.y-28,n.owner]; });
  es=await T.aim(fx[0],fx[1]); await T.settle(); es=await T.scr(fx[0],fx[1]); await T.tap(es[0],es[1]); await p.waitForTimeout(250);
  if(process.env.DBG) console.log(await T.ev((P)=>{ const bw=__ltm.bw, a=bw.armies[bw.armies.length-1]; return JSON.stringify({info:bw.infoC&&bw.infoC.kind, sel:!!(bw.sel||bw.selA), menu:!!bw.menu, focus:bw.focusB, a:[a.x,a.y,a.owner,a.done,a.btl], vis:bw.visAt(a.x,a.y), scr:P, cam:[bw.camX,bw.camY,bw.zoom], intro:!!bw.intro, rp:bw.rallyPick}); },es));
  s=await T.ev((o)=>{ const bw=__ltm.bw, I=bw.infoC; return I&&I.kind==='army'? {l:bw.natLines(I.ref,I.kind), nm:bw.natName(o), civ:(bw.civOf(o)||{}).name} : null; },fx[2]);
  ok(s&&s.l[0].includes(s.nm)&&s.l[1].includes('×420')&&/→ home/.test(s.l[1]),`chạm đạo quân nước khác (Đại chiến): "${s&&s.l[0]}" · "${s&&s.l[1]}"`);
  ok(T.errs.length===0,'không lỗi console: '+T.errs.slice(0,3).join(' | '));
  await T.ctx.close(); }
await finish('🎖️ Tướng cầm quân · 🏳️ thẻ quốc gia (7.1)',b);
