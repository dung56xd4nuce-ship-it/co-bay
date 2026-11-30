// ============ 🎖️ (7.1) TƯỚNG CẦM QUÂN + 🏳️ THẺ THÔNG TIN QUỐC GIA ============
// · Tướng mang vào trận đóng ở KINH ĐÔ. Người chơi chạm chân dung tướng (hàng nút góc trái dưới) rồi chạm một đạo quân / cứ điểm của ta → tướng sang chỉ huy nơi đó.
// · Tài năng chỉ có hiệu lực ở nơi tướng đang ở (Tiến công, Hành quân, Dẫn đường, Quân y: đạo quân ông cầm; Thủ thành: cứ điểm ông giữ; Tầm nhìn: quanh ông).
//   Chiêu mộ và Ngân khố vẫn có hiệu lực toàn cõi.
// · Đạo quân của tướng nhập vào đạo khác / vào trại → tướng đi theo. Đạo quân tan / cứ điểm mất → tướng chạy về trại gần nhất (không chết).
// · Đổi chỗ xong phải chờ BW.genMoveCd giây mới đổi tiếp (không nhảy tướng Tiến công từ trận này sang trận khác liên tục).
// · Chạm vào đạo quân / cứ điểm của nước khác: hiện thẻ quốc gia (tên nước, văn minh, quan hệ với ta, quân số, binh chủng tinh nhuệ, số trại/cứ điểm).
BW.genMoveCd=20;
BigWar.prototype.genPlace=function(){ const F=this.localFid, cap=this.nodes.find(n=>n.capOf===F&&n.owner===F)||this.nodes.find(n=>n.camp&&n.owner===F)||this.nodes.find(n=>n.owner===F);
  for(const g of this.gens){ g.at=cap||null; g.cd=0; }
  this.genSync();
  if(this.gens.length&&cap) this.note('🎖️ '+this.gens.map(g=>g.name).join(' & ')+(this.gens.length>1? ' wait' : ' waits')+' at your capital — tap '+(this.gens.length>1? 'a portrait' : 'the portrait')+' (bottom left), then an army to give command',cap.x,cap.y,'🎖️'); };
// ghi lại trên từng nơi đóng quân: _gb = hiệu lực tài năng, _gl = danh sách mã tướng (chỉ số và chuỗi — lưu ván an toàn)
BigWar.prototype.genSync=function(){ for(const n of this.nodes) if(n._gb||n._gl){ n._gb=null; n._gl=null; } for(const a of this.armies) if(a._gb||a._gl){ a._gb=null; a._gl=null; }
  for(const g of this.gens||[]){ const h=g.at; if(!h) continue; const D=BW_GEN_BY[g.skill]; if(!D) continue; const v=D.val(g.lv);
    const gb=h._gb||(h._gb={}); gb[g.skill]= g.skill==='guide'? Math.max(gb.guide||0,v) : (gb[g.skill]||0)+v; (h._gl||(h._gl=[])).push(g.id); }
  this._visT=0; };
BigWar.prototype.genAlive=function(h){ const F=this.localFid; if(!h) return false; return h.id!=null&&this.nodes[h.id]===h? h.owner===F : (!h.done&&h.count>0&&h.owner===F&&this.armies.includes(h)); };
BigWar.prototype.genName=function(h){ if(!h) return 'nowhere'; const isN=h.id!=null&&this.nodes[h.id]===h;
  if(isN) return h.capOf===this.localFid? 'your capital' : h.camp? 'a camp' : 'a post';
  return `an army of ${bwN(h.count)}`; };
// tìm nơi mới cho tướng khi nơi cũ không còn (đạo quân nhập đạo khác, vào trại, tan; cứ điểm bị chiếm)
BigWar.prototype.genSweep=function(){ if(!this.gens||!this.gens.length) return; const F=this.localFid; let ch=false;
  for(const g of this.gens){ if(g.cd>0) g.cd=Math.max(0,g.cd-(this._gDt||0)); if(this.genAlive(g.at)) continue; const h=g.at, x=h? h.x : null, y=h? h.y : null; let to=null, lost=false;
    if(h&&h.to>=0&&h.id==null){ const nd=this.nodes[h.to]; if(nd&&nd.owner===F&&hyp(nd.x-h.x,nd.y-h.y)<90) to=nd; }   /* đạo quân vào trại / cứ điểm của ta */
    if(!to&&h){ let bd=170; for(const a of this.armies){ if(a.done||a.count<=0||a.owner!==F) continue; const d=hyp(a.x-x,a.y-y); if(d<bd){ bd=d; to=a; } } }   /* nhập vào đạo quân bên cạnh / tàn quân rút chạy */
    if(!to&&h){ let bd=170; for(const n of this.nodes){ if(n.owner!==F) continue; const d=hyp(n.x-x,n.y-y); if(d<bd){ bd=d; to=n; } } if(to) lost=true; }
    if(!to){ lost=!!h&&h.owner===F||!!h&&h.id!=null; let bd=1e12; const px=x??BW.W/2, py=y??BW.H/2; for(const n of this.nodes){ if(n.owner!==F||!n.camp) continue; const d=hyp(n.x-px,n.y-py); if(d<bd){ bd=d; to=n; } }
      if(!to) for(const n of this.nodes){ if(n.owner!==F) continue; const d=hyp(n.x-px,n.y-py); if(d<bd){ bd=d; to=n; } } }
    if(to===h) continue; g.at=to; ch=true;
    if(lost&&to) this.note(`🎖️ ${g.name} escaped and fell back to ${this.genName(to)}`,to.x,to.y,'🎖️'); }
  if(ch) this.genSync(); };
BigWar.prototype.genAssign=function(g,h){ if(!g||!h||h===g.at) return false; g.at=h; g.cd=BW.genMoveCd; this.genSync(); const D=BW_GEN_BY[g.skill];
  const where=h.id!=null&&this.nodes[h.id]===h? (h.camp? 'holds this camp' : 'holds this post') : 'now leads this army', lim= D.at==='post'&&!(h.id!=null&&this.nodes[h.id]===h)? ' (his Defence talent only works in a camp or post)' : D.at==='realm'? ' (his talent works for the whole realm)' : '';
  this.texts.push({x:h.x,y:h.y-110,s:`🎖️ ${g.name} ${where}${lim}`,col:'#ffd54a',t:0,max:2.4,big:1}); audio.order&&audio.order(); return true; };
// ---------- vòng lặp: theo dõi tướng mỗi khung hình ----------
{ const U=BigWar.prototype.update; BigWar.prototype.update=function(dt){ const r=U.call(this,dt); this._gDt=dt; if(this.gens&&this.gens.length) this.genSweep(); if(this.infoC&&this.infoC.ref&&(this.infoC.ref.done||this.infoC.ref.count<=0&&this.infoC.kind==='army')) this.infoC=null; return r; }; }
// ---------- lưu / tải ván ----------
{ const S=BigWar.prototype.saveState, L=BigWar.prototype.loadState;
  BigWar.prototype.saveState=function(){ const o=S.call(this); o.cmd=(this.gens||[]).map(g=>{ const h=g.at; return {id:g.id,cd:g.cd||0,a:h? this.armies.indexOf(h) : -1,n:h&&h.id!=null&&this.nodes[h.id]===h? h.id : -1}; }); return o; };
  BigWar.prototype.loadState=function(sv){ const r=L.call(this,sv); for(const n of this.nodes){ n._gb=null; n._gl=null; } for(const a of this.armies){ a._gb=null; a._gl=null; }
    if(this.gens&&this.gens.length){ const C=sv.cmd||[]; let any=false;
      for(const g of this.gens){ const c=C.find(q=>q.id===g.id); g.cd=c? c.cd||0 : 0; g.at= c? (c.a>=0? this.armies[c.a] : c.n>=0? this.nodes[c.n] : null) : null; if(g.at) any=true; }
      if(!any) this.genPlace(); else { this.genSync(); this.genSweep(); } }
    return r; }; }
// ---------- chân dung tướng cho canvas ----------
BW._gImg={};
BW.genImg=function(id){ let im=BW._gImg[id]; if(im) return im.complete&&im.naturalWidth? im : null; const H=typeof BW_HERO!=='undefined'&&BW_HERO[id]; if(!H||typeof genPortrait!=='function') return null;
  im=BW._gImg[id]=new Image(); try{ im.src=genPortrait(H,96); }catch(e){} return im.complete&&im.naturalWidth? im : null; };
function bwGenBadge(c,x,y,r,ids,tm){ ids.forEach((id,i)=>{ const cx=x-i*r*1.3, im=BW.genImg(id), H=BW_HERO[id]||{};
    c.save(); c.globalAlpha=0.35; c.fillStyle='#000'; c.beginPath(); c.arc(cx+2,y+3,r,0,7); c.fill(); c.restore();
    if(im) c.drawImage(im,cx-r,y-r,r*2,r*2); else { c.fillStyle='#3b2a14'; c.beginPath(); c.arc(cx,y,r,0,7); c.fill(); c.font=`${Math.round(r*1.1)}px system-ui`; c.textAlign='center'; c.fillText('🎖️',cx,y+r*0.4); }
    c.strokeStyle='#ffd54a'; c.lineWidth=Math.max(2,r*0.16); c.beginPath(); c.arc(cx,y,r,0,7); c.stroke(); }); }
{ const DA=BigWar.prototype.drawArmy, DN=BigWar.prototype.drawNode;
  BigWar.prototype.drawArmy=function(c,a,tm){ DA.call(this,c,a,tm); if(a._gl&&a._gl.length&&a.owner===this.localFid){ const r=Math.max(22,16/(this.scale||1)); bwGenBadge(c,a.x-62-r,a.y-34-r,r,a._gl,tm); } };   /* chân dung luôn ≥ 32 điểm ảnh trên màn hình, kể cả khi thu nhỏ bản đồ */
  BigWar.prototype.drawNode=function(c,n,tm){ DN.call(this,c,n,tm); if(n._gl&&n._gl.length&&n.owner===this.localFid){ const r=Math.max(n.camp? 26 : 22,16/(this.scale||1)); bwGenBadge(c,n.x+(n.camp? 44 : 22)+r,n.y-(n.camp? 66 : 40)-r,r,n._gl,tm); } }; }
// ---------- hàng chân dung tướng (góc trái dưới, cạnh nút 📣 và 🎒) ----------
BigWar.prototype.genBarOn=function(){ return !!(this.gens&&this.gens.length&&!this.over&&!this.rallyOpen&&!this.rallyPick&&!this.gearOpen&&!this._retreatBtn&&!(this.tut&&!this.tut.done)); };
BigWar.prototype.genBtnRects=function(L){ const R=L.rally, n=(this.gens||[]).length; let x=R.x+R.w+8; if(this.gearHudOn&&this.gearHudOn()) x+=R.w+8; const out=[];
  for(let i=0;i<n;i++) out.push({x:x+i*(R.w+8),y:R.y,w:R.w,h:R.h,g:this.gens[i]}); return out; };
{ const DH=BigWar.prototype.drawHud;
  BigWar.prototype.drawHud=function(c,vw,vh,tm){ DH.call(this,c,vw,vh,tm); const L=this._L; this._genBtns=null; this._genHint=null; this._infoBox=null; if(!L) return;
    const FONT='"Baloo 2",system-ui';
    if(this.genBarOn()){ const rs=this.genBtnRects(L); this._genBtns=rs;
      for(const r of rs){ const g=r.g, pick=this.genPick===g, cx=r.x+r.w/2, cy=r.y+r.h/2, rad=r.w/2;
        c.fillStyle= pick? 'rgba(255,213,74,0.95)' : 'rgba(30,24,54,0.85)'; rr(c,r.x,r.y,r.w,r.h,24); c.fill();
        const im=BW.genImg(g.id); c.globalAlpha= g.at? 1 : 0.4; if(im) c.drawImage(im,r.x+3,r.y+3,r.w-6,r.h-6); else { c.font='24px system-ui'; c.textAlign='center'; c.fillText('🎖️',cx,cy+8); } c.globalAlpha=1;
        c.strokeStyle= pick? '#fff' : '#ffd54a'; c.lineWidth= pick? 3+Math.sin(tm*8) : 2; rr(c,r.x,r.y,r.w,r.h,24); c.stroke();
        if(g.cd>0){ c.strokeStyle='rgba(20,12,36,0.85)'; c.lineWidth=5; c.beginPath(); c.arc(cx,cy,rad-3,-Math.PI/2,-Math.PI/2+Math.PI*2*(g.cd/BW.genMoveCd)); c.stroke(); } }
      if(this.genPick){ const g=this.genPick, last=rs[rs.length-1], side=L.X1-66-(last.x+last.w+10)-24>=170, x0= side? last.x+last.w+10 : L.X0+10, xR=L.X1-66, maxW=xR-x0-24;   /* máy dọc hẹp: dòng gợi ý nằm phía trên hàng nút */
        const t=g.cd>0? `🎖️ ${g.name} is still riding — ready in ${Math.ceil(g.cd)}s` : `🎖️ Tap one of your armies or posts for ${g.name} to command · tap his portrait again to find him`;
        let fs=15, lines=null; for(;fs>=12;fs--){ c.font=`800 ${fs}px ${FONT}`; if(c.measureText(t).width<=maxW){ lines=[t]; break; } }
        if(!lines){ fs=12; c.font=`800 ${fs}px ${FONT}`; lines=bwWrap(c,t,Math.max(80,maxW),3); }
        let tw=0; for(const s of lines) tw=Math.max(tw,c.measureText(s).width); const bw3=Math.ceil(tw)+24, bh3=12+lines.length*17, hy= side? last.y+last.h-bh3 : last.y-8-bh3;
        if(maxW>=80){ this._genHint={x:x0,y:hy,w:bw3,h:bh3}; c.fillStyle='rgba(25,15,45,0.92)'; rr(c,x0,hy,bw3,bh3,9); c.fill(); c.strokeStyle='#ffd54a'; c.lineWidth=1.5; rr(c,x0,hy,bw3,bh3,9); c.stroke();
          c.fillStyle='#ffd54a'; c.textAlign='left'; lines.forEach((s,i)=>c.fillText(s,x0+12,hy+18+i*17)); c.textAlign='center'; }
        const h=g.at; if(h){ const sc=this.scale||1, sx=(h.x-this.camX)*sc, sy=(h.y-(this.camY||0))*sc; c.strokeStyle='#ffd54a'; c.lineWidth=3; c.setLineDash([8,6]); c.beginPath(); c.arc(sx,sy-30*sc,Math.max(26,80*sc),0,7); c.stroke(); c.setLineDash([]); } } }
    else this.genPick=null;
    // 🏳️ thẻ quốc gia (chạm vào quân / cứ điểm nước khác khi không chọn gì)
    const I=this.infoC; if(I&&(this.sel||this.selA||this.menu||this.rallyOpen||this.rallyPick||this.over||performance.now()-I.t>7000)) this.infoC=null;
    if(this.infoC){ const lines=this.natLines(I.ref,I.kind); if(!lines){ this.infoC=null; return; }
      const up=L.narrow&&L.vh>L.vw, x0= up? L.X0+10 : L.amb.x+L.amb.w+10, bottom= up? L.rally.y-8 : L.Y1-10, maxW=Math.min(560,L.X1-66-x0-20);
      if(maxW<140) return; const f1=bwFit(c,lines[0],maxW,800,16,11), w1=c.measureText(lines[0]).width; c.font=`700 12px ${FONT}`; const rest=[]; for(const q of lines.slice(1)) rest.push(...bwWrap(c,q,maxW,2)); let w2=0; for(const q of rest) w2=Math.max(w2,c.measureText(q).width);
      const bw3=Math.ceil(Math.max(w1,w2))+24, bh3=14+20+rest.length*16, by3=bottom-bh3; this._infoBox={x:x0,y:by3,w:bw3,h:bh3};
      const col= I.ref.owner===2? '#b9b29c' : BW.facPal(I.ref.owner).color;
      c.fillStyle='rgba(25,15,45,0.9)'; rr(c,x0,by3,bw3,bh3,10); c.fill(); c.strokeStyle=col; c.lineWidth=2.5; rr(c,x0,by3,bw3,bh3,10); c.stroke();
      c.fillStyle=col; rr(c,x0,by3,8,bh3,4); c.fill();
      c.textAlign='left'; c.font=`800 ${f1}px ${FONT}`; c.fillStyle='#ffe9c9'; c.fillText(lines[0],x0+14,by3+21);
      c.font=`700 12px ${FONT}`; c.fillStyle='#d6d0ee'; rest.forEach((q,i)=>c.fillText(q,x0+14,by3+38+i*16)); c.textAlign='center'; } }; }
// nội dung thẻ quốc gia
BigWar.prototype.natLines=function(ref,kind){ const F=this.localFid, o=ref.owner; if(o==null||o===F) return null;
  const isN=kind==='node', vis= isN? this.visNow(ref) : true;
  if(o===2){ const c= vis? bwN(ref.count) : ref.known? '~'+bwN(ref.known.count) : '?'; return [`🏳️ Neutral ${ref.eco==='farm'? 'farm' : ref.eco? 'training ground' : ref.camp? 'camp' : 'village'} · no nation`, `👥 ${c} troops · take it to make it yours`]; }
  const cv=this.civOf(o), nm=this.natName(o), civ= cv&&this.facName&&this.facName[o]&&!this.cfg.mp? ` (${cv.name})` : '';
  const rel= this.allied(F,o)? '🤝 your ally' : (this.natAtWar&&this.natAtWar(F,o))? '⚔️ fighting you now' : this.cfg.mp? '⚔️ rival player' : '⚔️ enemy';
  let camps=0, posts=0; for(const n of this.nodes){ if(n.owner!==o) continue; if(n.camp) camps++; else posts++; }
  const t= isN? (vis? ref.type : ref.known? ref.known.type : null) : ref.type, cnt= isN? (vis? bwN(ref.count) : ref.known? '~'+bwN(ref.known.count) : '? (hidden — scout it)') : bwN(ref.count);
  const l2= isN? `${ref.capOf===o? '👑 Capital' : ref.camp? '⛺ Camp' : '🏘️ Post'} · 👥 ${cnt}${t&&UNIT[t]? ' · '+UNIT[t].emoji+' '+bwTypeName(t,1) : ''}`
              : `${UNIT[t]? UNIT[t].emoji+' '+bwTypeName(t,1) : '⚔️ Army'} ×${cnt}`+(()=>{ const to= ref.to>=0? this.nodes[ref.to] : ref.hunt; if(!to) return ''; return ' · → '+(to.owner===F? (to.camp? 'YOUR camp' : 'your post') : to.count!=null&&to.id==null? 'chasing an army' : to.owner===o? 'home' : to.owner===2? 'a neutral village' : this.natName(to.owner)); })();
  const l3=`🏰 ${camps} camp${camps===1?'':'s'} · ${posts} post${posts===1?'':'s'}`+(cv&&cv.sig&&UNIT[cv.sig]? ` · ⭐ elite ${UNIT[cv.sig].emoji} ${bwTypeName(cv.sig,1)}` : '')+(cv&&cv.ter? ` · strong on ${BW.terIcon[cv.ter]||''} ${BW.terName[cv.ter]||cv.ter}` : '');
  return [`${cv? cv.icon : '🏳️'} ${nm}${civ} · ${rel}`, l2, l3]; };
BigWar.prototype.natShort=function(o){ if(o==null||o===this.localFid) return ''; if(o===2) return '🏳️ Neutral'; const cv=this.civOf(o); return `${cv? cv.icon : '🏳️'} ${this.natName(o)}${cv&&this.facName&&this.facName[o]&&!this.cfg.mp? ' ('+cv.name+')' : ''} · ${this.allied(this.localFid,o)? 'ally' : 'enemy'}`; };
// ---------- chạm ----------
{ const TS=BigWar.prototype.tapScreen, TP=BigWar.prototype.tap;
  BigWar.prototype.tapScreen=function(sx,sy){ const hit=(r,p=0)=>r&&sx>=r.x-p&&sx<=r.x+r.w+p&&sy>=r.y-p&&sy<=r.y+r.h+p;
    if(this._genBtns&&!(this.tut&&!this.tut.done)) for(const r of this._genBtns){ if(!hit(r,4)) continue;   /* chạm lệch mép vài điểm ảnh vẫn tính */ const g=r.g; audio.click();
      if(this.genPick===g){ this.genPick=null; if(g.at) this.jumpTo(g.at.x,g.at.y,1.6); }   /* chạm lần nữa: nhảy tới chỗ tướng đang ở */
      else { this.genPick=g; this.menu=null; this.sel=null; this.selA=null; this.selG=null; this.infoC=null; }
      return true; }
    if(this.genPick&&hit(this._genHint)){ const g=this.genPick; this.genPick=null; if(g.at) this.jumpTo(g.at.x,g.at.y,1.6); return true; }
    if(this.infoC&&hit(this._infoBox)){ const r=this.infoC.ref; this.infoC=null; this.jumpTo(r.x,r.y,1.6); return true; }
    return TS.call(this,sx,sy); };
  BigWar.prototype.tap=function(wx,wy){ const F=this.localFid; if(this._asRemote!=null) return TP.call(this,wx,wy);   /* lệnh của người chơi khác (chủ phòng chạy hộ) */
    if(this.genPick&&!this.over){ const g=this.genPick; this.genPick=null;
      let bA=null,bAd=1e9; for(const a of this.armies){ if(a.done||a.count<=0||a.owner!==F) continue; const nU= a.count<80?2 : a.count<300?3 : a.count<800?5 : a.count<2000?7 : a.count<5000?9 : 12, d=hyp(a.x-wx,(a.y-28)-wy); if(d<72+nU*3&&d<bAd){ bAd=d; bA=a; } }
      let bN=null,bd=1e9; for(const n of this.nodes){ if(n.owner!==F) continue; const d=hyp(n.x-wx,n.y-wy); if(d<95&&d<bd){ bd=d; bN=n; } }
      const h= bA&&(!bN||bAd<=bd*1.25+10)? bA : bN;
      if(!h){ this.texts.push({x:wx,y:wy-40,s:'🎖️ Not one of your armies or posts — cancelled',col:'#cde6ff',t:0,max:1.4}); return; }
      if(g.cd>0){ this.texts.push({x:wx,y:wy-40,s:`🎖️ ${g.name} is still riding — ready in ${Math.ceil(g.cd)}s`,col:'#ffd54a',t:0,max:1.6}); return; }
      if(h===g.at){ this.texts.push({x:wx,y:wy-40,s:`🎖️ ${g.name} is already here`,col:'#ffd54a',t:0,max:1.4}); return; }
      this.genAssign(g,h); return; }
    const pre= !this.sel&&!this.selA&&!this.menu&&!this.rallyPick&&!this.over? this.pickForeign(wx,wy) : null;
    this.infoC=null; const r=TP.call(this,wx,wy);
    if(pre&&!this.sel&&!this.selA&&!this.menu&&!this.focusB) this.infoC={ref:pre.ref,kind:pre.kind,t:performance.now()};
    const m=this.menu; if(m&&!m.who){ const tg=m.tgtArmy||m.tgtNode; if(tg&&tg.owner!==F){ const w=this.natShort(tg.owner); if(w) m.who=w; } }
    return r; };
  BigWar.prototype.pickForeign=function(wx,wy){ const F=this.localFid; let best=null,bd=1e9; for(const n of this.nodes){ const d=hyp(n.x-wx,n.y-wy); if(d<95&&d<bd){ bd=d; best=n; } }
    let bA=null,bAd=1e9; for(const a of this.armies){ if(a.done||a.count<=0) continue; if(a.owner!==F&&!this.visAt(a.x,a.y)) continue; const nU= a.count<80?2 : a.count<300?3 : a.count<800?5 : a.count<2000?7 : a.count<5000?9 : 12, d=hyp(a.x-wx,(a.y-28)-wy); if(d<72+nU*3&&d<bAd){ bAd=d; bA=a; } }
    if(bA&&(!best||bAd<=bd*1.25+10)) return bA.owner!==F? {ref:bA,kind:'army'} : null;
    return best&&best.owner!==F? {ref:best,kind:'node'} : null; }; }
// ô HUD mới cho bài kiểm tra bố cục
{ const HR=BigWar.prototype.hudRects; BigWar.prototype.hudRects=function(){ const R=HR.call(this); (this._genBtns||[]).forEach((r,i)=>R['tướng '+(i+1)]={x:r.x,y:r.y,w:r.w,h:r.h}); if(this._genHint) R['gợi ý giao tướng']=this._genHint; if(this._infoBox) R['thẻ quốc gia']=this._infoBox; return R; }; }
