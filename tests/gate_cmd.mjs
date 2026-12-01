// (7.1–7.2) TƯỚNG CẦM QUÂN + THẺ QUỐC GIA — chạm thật như người chơi, trên Android/iOS ngang và dọc
import { launch, open, ok, finish, DEVICES, PORTRAIT } from './lib.mjs';
const b=await launch();
const over=(R)=>{ const k=Object.keys(R), bad=[]; for(let i=0;i<k.length;i++) for(let j=i+1;j<k.length;j++){ const a=R[k[i]], c=R[k[j]]; if(/băng/.test(k[i]+k[j])) continue; if(a.x<c.x+c.w-1&&c.x<a.x+a.w-1&&a.y<c.y+c.h-1&&c.y<a.y+a.h-1) bad.push(k[i]+' × '+k[j]); } return bad; };
for(const [devName,dev] of [...DEVICES,...PORTRAIT]){ console.log(devName); const T=await open(b,dev), {p}=T;
  // có sẵn 3 tướng Đại Việt (Tiến công, Hành quân, Thủ thành), đang mở 2 ô; 1000 xu để mở ô thứ 3
  const ids=await T.ev(()=>{ const L=BW_HEROES_OF.daiviet, pick=(k,ex)=>L.find(h=>h.skill===k&&!ex.includes(h.id))||L.find(h=>!ex.includes(h.id)); const a=pick('vanguard',[]), r=pick('rider',[a.id]), w=pick('warden',[a.id,r.id]);
    save.civ='daiviet'; save.xu=1000; save.gen={own:{[a.id]:0,[r.id]:0,[w.id]:0},on:{daiviet:[a.id,r.id]},slot2:1}; Save.set(save); return [a.id,r.id,a.name,r.name,w.id,w.name,w.skill]; });
  const nm=(k)=>ids[[2,3,5][k]];
  // 1) hộp BATTLE có hàng 🎖️ GENERALS; vào màn tướng mở ô thứ 3, mang tướng thứ 3; Back về hộp BATTLE
  let r=await T.tapEl('#bBW'); await p.waitForTimeout(350);
  const row=await T.ev(()=>document.getElementById('genPickTxt').textContent);
  ok(r.ok&&await T.vis('#bGenPick')&&row.includes(ids[2])&&row.includes(ids[3])&&await T.ev(()=>document.querySelectorAll('#genPickImg img').length===2),`hộp BATTLE: hàng "🎖️ GENERALS" hiện 2 chân dung + tên (${row})`);
  r=await T.tapEl('#bGenPick'); ok(r.ok&&await T.vis('#gens')&&/Up to 5 slots/.test(await T.ev(()=>document.querySelector('#gens .note').textContent)),'chạm → màn Generals, dòng hướng dẫn mới (chạm 🎖️ · tối đa 5 ô)');
  const tapIn=async(sel)=>{ await T.ev((q)=>document.querySelector(q).scrollIntoView({block:'center'}),sel); await p.waitForTimeout(120); return T.tapEl(sel); };
  ok(await T.ev(()=>!!document.querySelector('#genList [data-genbuy="slot3"]')&&/slot 3 of 5/.test(document.querySelector('#genList [data-gen="slot3"]').textContent)),'màn Generals có thẻ "General slot 3 of 5"');
  r=await tapIn('#genList [data-genbuy="slot3"]'); await p.waitForTimeout(250);
  r=await tapIn(`#genList [data-genbtn="${ids[4]}"]`); await p.waitForTimeout(250);
  ok(await T.ev(()=>save.gen.slots===3&&save.xu<300&&save.gen.on.daiviet.length===3&&/3\/3/.test(document.getElementById('genSlots').textContent)),'mua ô 3 (800 xu) rồi chạm mang tướng thứ 3: "bringing 3/3"');
  ok(await T.ev(()=>!!document.querySelector('#genList [data-genbuy="slot4"]')),'tiếp theo mở được ô 4 (lên tới 5)');
  await T.ev(()=>document.querySelector('#gens [data-back]').scrollIntoView({block:'center'})); r=await T.tapEl('#gens [data-back]');
  ok(r.ok&&await T.vis('#bossPick')&&await T.ev(()=>document.querySelectorAll('#genPickImg img').length===3),'Back → hộp BATTLE, hàng GENERALS có 3 chân dung');
  await T.ev(()=>{ document.getElementById('bossPick').classList.add('hidden'); });
  // 2) vào trận: 3 tướng ở kinh đô, chỉ MỘT nút 🎖️ gọn có số 3
  await T.hookDraw(); await T.startBattle({civ:'daiviet',map:3},2); await T.settle();
  let s=await T.ev(()=>{ const bw=__ltm.bw, cap=bw.nodes.find(n=>n.capOf===bw.localFid); return {n:bw.gens.length, atCap:bw.gens.every(g=>g.at===cap), gl:(cap._gl||[]).length, note:bw.notes.map(x=>x.text).join('|'), btn:!!bw._genBtn, keys:Object.keys(bw.hudRects()).filter(k=>/tướng/.test(k))}; });
  if(process.env.DBG) console.log(JSON.stringify(s), await T.ev(()=>JSON.stringify(save.gen)));
  ok(s.n===3&&s.atCap&&s.gl===3&&/wait at your capital — tap 🎖️/.test(s.note)&&s.btn&&s.keys.join()==='nút tướng',`vào trận: 3 tướng ở kinh đô, HUD chỉ có 1 nút 🎖️ (${s.keys.join()})`);
  ok((await T.drawn('^3$')).length>0,'nút 🎖️ có số "3" (số tướng)');
  ok(over(await T.ev(()=>__ltm.bw.hudRects())).length===0,`nút tướng không đè nút HUD nào: ${over(await T.ev(()=>__ltm.bw.hudRects())).join(', ')}`);
  const btn=async()=>{ await p.waitForTimeout(150); const q=await T.ev(()=>{ const r=__ltm.bw._genBtn; return r? [r.x+r.w/2,r.y+r.h/2] : null; }); await T.tap(q[0],q[1]); await p.waitForTimeout(200); };
  const row2=async(k,find)=>{ const q=await T.ev(([k,f])=>{ const P=__ltm.bw._genPanel; if(!P) return null; const r=f? P.rows[k].find : P.rows[k]; return [r.x+r.w/2,r.y+r.h/2]; },[k,!!find]); if(!q) return false; await T.tap(q[0],q[1]); await p.waitForTimeout(200); return true; };
  // 3) chạm 🎖️: bảng danh sách 3 tướng (tên + đang ở đâu); chạm ra ngoài thì đóng
  await btn(); s=await T.ev(()=>{ const bw=__ltm.bw; return {open:bw.genOpen, rows:bw._genPanel&&bw._genPanel.rows.length, R:bw._genPanel&&bw._genPanel.box}; });
  ok(s.open&&s.rows===3&&(await T.drawn('at your capital')).length>=3&&(await T.drawn(nm(2))).length>0,`chạm 🎖️: mở bảng 3 tướng, mỗi dòng ghi tên + "at your capital"`);
  ok(s.R&&s.R.y>=0&&s.R.x>=0&&s.R.x+s.R.w<=await T.ev(()=>__ltm.bw.lastVw),'bảng tướng nằm gọn trong màn hình');
  { const q=await T.ev(()=>{ const bw=__ltm.bw, B=bw._genPanel.box; return [Math.min(bw.lastVw-100,B.x+B.w+60),bw.lastVh*0.45]; }); await T.tap(q[0],q[1]); await p.waitForTimeout(200); }   /* chạm vào bản đồ ngoài bảng */
  ok(await T.ev(()=>!__ltm.bw.genOpen&&!__ltm.bw.sel&&!__ltm.bw.menu),'chạm ra ngoài: bảng đóng, không ra lệnh nhầm');
  // 4) xuất ÍT quân (30%) từ kinh đô → tướng ở lại; giao Tiến công cho đạo đó bằng chạm
  const capXY=await T.ev(()=>{ const bw=__ltm.bw, cap=bw.nodes.find(n=>n.capOf===bw.localFid); cap.count=Math.max(cap.count,1000); const dx=BW.W/2-cap.x, dy=BW.H/2-cap.y, L=Math.hypot(dx,dy)||1; const a=bw.send(cap,{x:cap.x+dx/L*320,y:cap.y+dy/L*320,id:-1},{frac:0.3}); a.prep=0; window.__A=a; return [cap.x,cap.y,dx/L,dy/L]; });
  ok(await T.ev(()=>__ltm.bw.gens.every(g=>g.at&&g.at.capOf===__ltm.bw.localFid)),'xuất 30% quân: tướng vẫn ở kinh đô (đạo nhỏ không kéo tướng theo)');
  await p.waitForTimeout(1500);
  await btn(); await row2(0);
  ok(await T.ev(()=>__ltm.bw.genPick===__ltm.bw.gens[0]&&!__ltm.bw.genOpen)&&(await T.drawn('Tap one of your armies')).length>0,`chọn dòng ${nm(0)}: vào chế độ giao quân, hiện dòng "Tap one of your armies or posts…"`);
  let ax=await T.ev(()=>{ const a=window.__A; return [a.x,a.y-28]; }); let sp=await T.aim(ax[0],ax[1]); await T.settle(); sp=await T.scr(ax[0],ax[1]); await T.tap(sp[0],sp[1]); await p.waitForTimeout(250);
  s=await T.ev(()=>{ const bw=__ltm.bw, a=window.__A, g=bw.gens[0]; return {at:g.at===a, gb:a._gb&&a._gb.vanguard, gl:(a._gl||[]).join(), cd:g.cd, pick:!!bw.genPick}; });
  ok(s.at&&s.gb>0&&s.gl===ids[0]&&s.cd>0&&!s.pick,`chạm đạo quân: ${nm(0)} sang cầm đạo đó (Tiến công +${Math.round((s.gb||0)*100)}%), chờ ${Math.round(s.cd)}s mới đổi tiếp`);
  ok((await T.drawn('now leads this army')).length>0,'chữ nổi "… now leads this army"');
  // tướng ĐI THEO đạo quân khi đạo quân di chuyển
  const p0=await T.ev(()=>{ const a=window.__A; a.tx=a.x+500*Math.sign(BW.W/2-a.x||1); a.ty=a.y; a.to=-1; a.camped=false; a.prep=0; return [a.x,a.y]; }); await p.waitForTimeout(2500);
  s=await T.ev((p0)=>{ const bw=__ltm.bw, a=window.__A; return {same:bw.gens[0].at===a, moved:Math.hypot(a.x-p0[0],a.y-p0[1])}; },p0);
  ok(s.same&&s.moved>40,`đạo quân hành quân ${Math.round(s.moved)}px: tướng vẫn đi cùng đạo đó (chân dung vẽ theo đạo quân)`);
  sp=await T.aim(...await T.ev(()=>[window.__A.x,window.__A.y-28])); await T.settle(); sp=await T.scr(...await T.ev(()=>[window.__A.x,window.__A.y-28])); await T.tap(sp[0],sp[1]); await p.waitForTimeout(200);
  ok((await T.drawn('🎖️ '+nm(0))).length>0,`chọn đạo quân: thẻ dưới đáy ghi "🎖️ ${nm(0)} · …"`);
  await T.ev(()=>{ const bw=__ltm.bw; bw.sel=bw.selA=null; bw.selG=null; bw.menu=null; });
  // 5) đang chờ: chọn lại Tiến công rồi chạm kinh đô → không đổi
  await btn(); await row2(0); let cs=await T.aim(capXY[0],capXY[1]); await T.settle(); cs=await T.scr(capXY[0],capXY[1]); await T.tap(cs[0],cs[1]); await p.waitForTimeout(200);
  ok(await T.ev(()=>__ltm.bw.gens[0].at===window.__A),'chưa hết thời gian chờ: tướng không nhảy chỗ (báo "still riding")');
  // 6) xuất ĐẠI QUÂN (70%) từ kinh đô → Hành quân đi theo, Thủ thành ở lại giữ kinh đô
  s=await T.ev(()=>{ const bw=__ltm.bw, cap=bw.nodes.find(n=>n.capOf===bw.localFid); cap.count=Math.max(cap.count,1000); const a=bw.send(cap,{x:cap.x+(BW.W/2-cap.x)*0.1,y:cap.y+(BW.H/2-cap.y)*0.1+200,id:-1},{frac:0.7}); window.__B=a; return {rider:bw.gens[1].at===a, warden:bw.gens[2].at===cap, gl:(a._gl||[]).join()}; });
  if(process.env.DBG) console.log('D6',JSON.stringify(s), await T.ev(()=>{ const bw=__ltm.bw; return JSON.stringify({ls:(bw._lastSent||[]).map(a=>a.count), at:bw.gens.map(g=>g.at&&[g.at.id,g.at.count,g.at===window.__B])}); }));
  ok(s.rider&&s.warden&&s.gl===ids[1],`xuất 70% quân khỏi kinh đô: ${nm(1)} đi theo đạo quân, ${nm(2)} (Thủ thành) ở lại giữ kinh đô`);
  // 📍 trong bảng = nhảy tới tướng
  await T.ev(()=>{ const bw=__ltm.bw; bw.camX=0; bw.camY=0; }); await T.settle(); await btn(); await row2(1,true); await p.waitForTimeout(1200); await T.settle();
  ok(await T.ev(()=>{ const bw=__ltm.bw, a=window.__B, sc=bw.scale0*bw.zoom, x=(a.x-bw.camX)*sc, y=(a.y-bw.camY)*sc; return x>0&&x<bw.lastVw&&y>0&&y<bw.lastVh&&!bw.genOpen; }),'chạm 📍 trên dòng tướng: máy quay nhảy tới đạo quân của tướng');
  // 7) đạo quân có tướng VÀO một cứ điểm rồi cứ điểm xuất hết quân → tướng đi theo ra
  s=await T.ev(()=>{ const bw=__ltm.bw, F=bw.localFid, a=window.__A, n=bw.nodes.filter(q=>q.owner===F&&!q.capOf).sort((p,q)=>Math.hypot(p.x-a.x,p.y-a.y)-Math.hypot(q.x-a.x,q.y-a.y))[0]; a.x=n.x+10; a.y=n.y; a.to=n.id; a.tx=a.ty=undefined; a.prep=0; a.camped=false; a.idle=false; for(let i=0;i<30&&!a.done;i++) bw.update(0.05);
    window.__dbg=JSON.stringify({done:a.done,cnt:a.count,a:[a.x,a.y,a.to,a.camped,a.prep],n:[n.id,n.x,n.y,n.count],at:bw.gens[0].at&&[bw.gens[0].at.id,bw.gens[0].at.x,bw.gens[0].at.y,bw.gens[0].at===a],gA:bw.gens[0].at===window.__A,A:window.__A===a});
    const inN=bw.gens[0].at===n; const o=bw.send(n,{x:n.x+(BW.W/2-n.x)*0.05,y:n.y+300,id:-1}); return {inN, out:bw.gens[0].at===o, gl:o&&(o._gl||[]).join()}; });
  if(process.env.DBG) console.log(await T.ev(()=>window.__dbg));
  ok(s.inN,'đạo quân có tướng vào cứ điểm: tướng vào cứ điểm cùng quân');
  ok(s.out&&s.gl===ids[0],'cứ điểm xuất quân đi: tướng ra theo đạo quân (không bị bỏ lại ở chỗ cũ)');
  // 8) nhập đạo / bị diệt
  s=await T.ev(()=>{ const bw=__ltm.bw, g=bw.gens[0], a=g.at; { let best=null,bd=0; for(let x=300;x<BW.W-300;x+=150) for(let y=300;y<BW.H-300;y+=150){ let d=1e9; for(const q of bw.nodes) d=Math.min(d,Math.hypot(q.x-x,q.y-y)); for(const q of bw.armies) if(q!==a) d=Math.min(d,Math.hypot(q.x-x,q.y-y)); if(d>bd){ bd=d; best=[x,y]; } } a.x=best[0]; a.y=best[1]; }   /* đưa ra chỗ trống, xa mọi đạo quân khác */
    const b2={owner:bw.localFid,type:a.type,count:300,x:a.x+60,y:a.y,food:100}; bw.armies.push(b2); b2.count+=a.count; a.count=0; a.done=true; bw.update(0.05);
    window.__dbg2=JSON.stringify({a:[a.x,a.y,a.done,a.count,bw.armies.includes(a)], b2:[b2.x,b2.y,b2.done,b2.count,bw.armies.includes(b2)], at:g.at&&[g.at.x,g.at.y,g.at.id,g.at===a,g.at.count]});
    const ok1=g.at===b2; b2.count=0; b2.done=true; bw.update(0.05); const at=g.at; return {ok1, node:!!(at&&at.id!=null&&at.owner===bw.localFid), note:bw.notes.map(x=>x.text).join('|')}; });
  if(process.env.DBG) console.log(await T.ev(()=>window.__dbg2));
  ok(s.ok1,'đạo quân nhập vào đạo bên cạnh: tướng sang đạo mới');
  ok(s.node&&/escaped and fell back/.test(s.note),'đạo quân bị diệt: tướng thoát về cứ điểm gần nhất, có thông báo');
  // 9) lưu / tải ván giữ đúng chỗ tướng
  s=await T.ev(()=>{ const bw=__ltm.bw, a={owner:bw.localFid,type:'spear',count:400,x:bw.nodes[0].x+500,y:bw.nodes[0].y+100,food:100}; bw.armies.push(a); bw.gens[0].cd=0; bw.genAssign(bw.gens[0],a); const sv=JSON.parse(JSON.stringify(bw.saveState()));
    const w=new BigWar(bw.lv,bw.cfg); w.genSetup(bw.gens.map(g=>({id:g.id,lv:g.lv}))); w.loadState(sv); const k=bw.armies.indexOf(a); return {j:true, same:w.gens[0].at===w.armies[k], gb:!!(w.armies[k]._gb&&w.armies[k]._gb.vanguard), cap:!!(w.gens[2].at&&bw.gens[2].at&&w.gens[2].at.id===bw.gens[2].at.id)}; });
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
await finish('🎖️ Tướng cầm quân · 🏳️ thẻ quốc gia (7.2)',b);
