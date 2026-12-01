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
  if(this.gens.length&&cap) this.note('🎖️ '+this.gens.map(g=>g.name).join(' & ')+(this.gens.length>1? ' wait' : ' waits')+' at your capital — tap 🎖️ (bottom left), pick '+(this.gens.length>1? 'a general' : 'him')+', then tap an army to give command',cap.x,cap.y,'🎖️'); };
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
// (7.2) cứ điểm có tướng xuất quân: đạo quân mang đi từ nửa số quân trở lên thì tướng đi theo (Thủ thành chỉ đi khi trại trống hẳn).
{ const SD=BigWar.prototype.send; BigWar.prototype.send=function(from,to,opt){ const top=!this._sending, F=this.localFid, hasG=top&&from&&from._gl&&from._gl.length&&from.owner===F&&from.id!=null&&this.nodes[from.id]===from&&this.gens;
    const before= hasG? from.count : 0, r=SD.call(this,from,to,opt);
    if(hasG&&r&&this._lastSent&&this._lastSent.length){ let tot=0, big=null; for(const a of this._lastSent){ tot+=a.count; if(!big||a.count>big.count) big=a; }
      if(big&&tot>=before*0.5-0.5){ let mv=0; for(const g of this.gens){ if(g.at!==from) continue; if(g.skill==='warden'&&from.count>0) continue; g.at=big; mv++; } if(mv) this.genSync(); } }
    return r; }; }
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
function bwGenBadge(c,x,y,r,ids0,tm){ const more=ids0.length>2? ids0.length-1 : 0, ids= more? ids0.slice(0,1) : ids0;   /* (7.2) quá 2 tướng một chỗ: 1 chân dung + số */
  if(more){ const cx=x-r*1.85; c.fillStyle='#e8453c'; c.beginPath(); c.arc(cx,y,r*0.8,0,7); c.fill(); c.strokeStyle='#ffd54a'; c.lineWidth=Math.max(2,r*0.14); c.stroke(); c.fillStyle='#fff'; c.font=`800 ${Math.round(r*0.9)}px "Baloo 2",system-ui`; c.textAlign='center'; c.fillText('+'+more,cx,y+r*0.32); }
  ids.forEach((id,i)=>{ const cx=x-i*r*1.3, im=BW.genImg(id), H=BW_HERO[id]||{};
    c.save(); c.globalAlpha=0.35; c.fillStyle='#000'; c.beginPath(); c.arc(cx+2,y+3,r,0,7); c.fill(); c.restore();
    if(im) c.drawImage(im,cx-r,y-r,r*2,r*2); else { c.fillStyle='#3b2a14'; c.beginPath(); c.arc(cx,y,r,0,7); c.fill(); c.font=`${Math.round(r*1.1)}px system-ui`; c.textAlign='center'; c.fillText('🎖️',cx,y+r*0.4); }
    c.strokeStyle='#ffd54a'; c.lineWidth=Math.max(2,r*0.16); c.beginPath(); c.arc(cx,y,r,0,7); c.stroke(); }); }
{ const DA=BigWar.prototype.drawArmy, DN=BigWar.prototype.drawNode;
  BigWar.prototype.drawArmy=function(c,a,tm){ DA.call(this,c,a,tm); if(a._gl&&a._gl.length&&a.owner===this.localFid){ const r=Math.max(22,16/(this.scale||1)); bwGenBadge(c,a.x-62-r,a.y-34-r,r,a._gl,tm); } };   /* chân dung luôn ≥ 32 điểm ảnh trên màn hình, kể cả khi thu nhỏ bản đồ */
  BigWar.prototype.drawNode=function(c,n,tm){ DN.call(this,c,n,tm); if(n._gl&&n._gl.length&&n.owner===this.localFid){ const r=Math.max(n.camp? 26 : 22,16/(this.scale||1)); bwGenBadge(c,n.x+(n.camp? 44 : 22)+r,n.y-(n.camp? 66 : 40)-r,r,n._gl,tm); } }; }
// ---------- (7.2) NÚT TƯỚNG GỌN: 1 ô 🎖️ cạnh 📣/🎒; chạm mở bảng danh sách tướng (chân dung · tên · đang ở đâu · 📍 tìm) ----------
function bwClip(c,t,w,wt,fs,mn){ bwFit(c,t,w,wt,fs,mn); if(c.measureText(t).width<=w) return t; let u=t; while(u.length>1&&c.measureText(u+'…').width>w) u=u.slice(0,-1); return u+'…'; }   /* vừa khung: thu nhỏ chữ, vẫn dài thì cắt dấu ba chấm */
BigWar.prototype.genBarOn=function(){ return !!(this.gens&&this.gens.length&&!this.over&&!this.rallyOpen&&!this.rallyPick&&!this.gearOpen&&!this._retreatBtn&&!(this.tut&&!this.tut.done)); };
BigWar.prototype.genBtnRect=function(L){ const R=L.rally; let x=R.x+R.w+8; if(this.gearHudOn&&this.gearHudOn()) x+=R.w+8; return {x,y:R.y,w:R.w,h:R.h}; };
BigWar.prototype.genWhere=function(g){ const h=g.at; if(!h) return 'in exile';
  if(h.id!=null&&this.nodes[h.id]===h) return h.capOf===this.localFid? 'at your capital' : h.camp? 'holding a camp' : h.eco? 'at a training ground' : 'holding a post';
  return `leading ${bwN(h.count)} ${bwTypeName(h.type,h.count)}`; };
BigWar.prototype.genPanelRects=function(L,b){ const n=this.gens.length, rh=54, w=Math.min(320,L.X1-66-L.X0-20), x=Math.max(L.X0+10,Math.min(b.x,L.X1-66-w-10)), h=n*rh+12, y=Math.max(L.Y0+70,b.y-8-h); const rows=[];   /* máy dọc hẹp: bảng dịch sang trái cho đủ rộng */
  for(let i=0;i<n;i++){ const ry=y+6+i*rh; rows.push({x,y:ry,w:w-50,h:rh-4,g:this.gens[i]}); rows[i].find={x:x+w-48,y:ry+3,w:42,h:rh-10,g:this.gens[i]}; }
  return {box:{x,y,w,h},rows}; };
{ const DH=BigWar.prototype.drawHud;
  BigWar.prototype.drawHud=function(c,vw,vh,tm){ DH.call(this,c,vw,vh,tm); const L=this._L; this._genBtn=null; this._genPanel=null; this._genHint=null; this._infoBox=null; if(!L) return;
    const FONT='"Baloo 2",system-ui';
    if(this.genBarOn()){ const r=this.genBtnRect(L), g0=this.genPick||this.gens[0], cx=r.x+r.w/2, cy=r.y+r.h/2; this._genBtn=r;
      c.fillStyle= this.genPick||this.genOpen? 'rgba(255,213,74,0.95)' : 'rgba(30,24,54,0.85)'; rr(c,r.x,r.y,r.w,r.h,24); c.fill();
      const im=BW.genImg(g0.id); if(im) c.drawImage(im,r.x+3,r.y+3,r.w-6,r.h-6); else { c.font='24px system-ui'; c.textAlign='center'; c.fillText('🎖️',cx,cy+8); }
      c.strokeStyle= this.genPick? '#fff' : '#ffd54a'; c.lineWidth= this.genPick? 3+Math.sin(tm*8) : 2; rr(c,r.x,r.y,r.w,r.h,24); c.stroke();
      if(this.gens.length>1){ c.fillStyle='#e8453c'; c.beginPath(); c.arc(r.x+r.w-4,r.y+5,10,0,7); c.fill(); c.strokeStyle='#fff'; c.lineWidth=1.5; c.stroke(); c.font=`800 12px ${FONT}`; c.fillStyle='#fff'; c.textAlign='center'; c.fillText(String(this.gens.length),r.x+r.w-4,r.y+9.5); }
      if(this.genOpen&&!this.genPick){ const P=this.genPanelRects(L,r); this._genPanel=P; const B=P.box;
        c.fillStyle='rgba(25,15,45,0.95)'; rr(c,B.x,B.y,B.w,B.h,12); c.fill(); c.strokeStyle='#ffd54a'; c.lineWidth=2; rr(c,B.x,B.y,B.w,B.h,12); c.stroke();
        for(const q of P.rows){ const g=q.g, im2=BW.genImg(g.id), D=BW_GEN_BY[g.skill]||{}; c.globalAlpha= g.at? 1 : 0.45;
          if(im2) c.drawImage(im2,q.x+6,q.y+2,q.h-4,q.h-4); c.globalAlpha=1;
          if(g.cd>0){ c.strokeStyle='rgba(255,213,74,0.9)'; c.lineWidth=3; c.beginPath(); c.arc(q.x+6+(q.h-4)/2,q.y+2+(q.h-4)/2,(q.h-4)/2,-Math.PI/2,-Math.PI/2+Math.PI*2*(1-g.cd/BW.genMoveCd)); c.stroke(); }
          const tx=q.x+q.h+8, tw=q.w-q.h-10; c.textAlign='left'; c.fillStyle='#ffe9c9'; c.fillText(bwClip(c,`${g.name} · Lv ${g.lv}`,tw,800,14,11),tx,q.y+19);
          c.fillStyle='#cfc6ea'; const w2=`${D.icon||''} ${D.skill||''} · ${g.cd>0? 'riding '+Math.ceil(g.cd)+'s' : this.genWhere(g)}`; c.fillText(bwClip(c,w2,tw,700,12,10),tx,q.y+38);
          const f=q.find, px=f.x+f.w/2, py=f.y+f.h/2-3; c.fillStyle='rgba(255,213,74,0.16)'; rr(c,f.x,f.y,f.w,f.h,10); c.fill();   /* nút ghim vị trí vẽ tay (không phụ thuộc phông emoji) */
          c.fillStyle='#ffd54a'; c.beginPath(); c.arc(px,py-2,8,Math.PI*0.85,Math.PI*2.15); c.lineTo(px,py+12); c.closePath(); c.fill(); c.fillStyle='rgba(25,15,45,0.95)'; c.beginPath(); c.arc(px,py-2,3.2,0,7); c.fill(); c.textAlign='center'; } } }
    else { this.genPick=null; this.genOpen=false; }
    if(this.genPick){ const g=this.genPick, b=this._genBtn||this.genBtnRect(L), side=L.X1-66-(b.x+b.w+10)-24>=170, x0= side? b.x+b.w+10 : L.X0+10, xR=L.X1-66, maxW=xR-x0-24;
      const t=`🎖️ Tap one of your armies or posts for ${g.name} to command · tap 🎖️ again to cancel`;
      let fs=15, lines=null; for(;fs>=12;fs--){ c.font=`800 ${fs}px ${FONT}`; if(c.measureText(t).width<=maxW){ lines=[t]; break; } }
      if(!lines){ fs=12; c.font=`800 ${fs}px ${FONT}`; lines=bwWrap(c,t,Math.max(80,maxW),3); }
      let tw=0; for(const s2 of lines) tw=Math.max(tw,c.measureText(s2).width); const bw3=Math.ceil(tw)+24, bh3=12+lines.length*17, hy= side? b.y+b.h-bh3 : b.y-8-bh3;
      if(maxW>=80){ this._genHint={x:x0,y:hy,w:bw3,h:bh3}; c.fillStyle='rgba(25,15,45,0.92)'; rr(c,x0,hy,bw3,bh3,9); c.fill(); c.strokeStyle='#ffd54a'; c.lineWidth=1.5; rr(c,x0,hy,bw3,bh3,9); c.stroke();
        c.fillStyle='#ffd54a'; c.textAlign='left'; lines.forEach((s2,i)=>c.fillText(s2,x0+12,hy+18+i*17)); c.textAlign='center'; }
      const h=g.at; if(h){ const sc=this.scale||1, sx=(h.x-this.camX)*sc, sy=(h.y-(this.camY||0))*sc; c.strokeStyle='#ffd54a'; c.lineWidth=3; c.setLineDash([8,6]); c.beginPath(); c.arc(sx,sy-30*sc,Math.max(26,80*sc),0,7); c.stroke(); c.setLineDash([]); } }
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
    if(this._genBtn&&!(this.tut&&!this.tut.done)){
      if(hit(this._genBtn,4)){ audio.click(); if(this.genPick){ this.genPick=null; this.genOpen=false; } else { this.genOpen=!this.genOpen; if(this.genOpen){ this.menu=null; this.infoC=null; } } return true; }
      if(this.genOpen&&this._genPanel){ const P=this._genPanel; for(const q of P.rows){ if(hit(q.find)){ audio.click(); this.genOpen=false; if(q.g.at) this.jumpTo(q.g.at.x,q.g.at.y,1.6); return true; }
          if(hit(q)){ audio.click(); this.genOpen=false; this.genPick=q.g; this.menu=null; this.sel=null; this.selA=null; this.selG=null; this.infoC=null; return true; } }
        if(hit(P.box)) return true; this.genOpen=false; return true; } }   /* chạm ra ngoài bảng: đóng bảng */
    if(this.genPick&&hit(this._genHint)){ this.genPick=null; return true; }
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
{ const HR=BigWar.prototype.hudRects; BigWar.prototype.hudRects=function(){ const R=HR.call(this); if(this._genBtn) R['nút tướng']=this._genBtn; if(this._genHint) R['gợi ý giao tướng']=this._genHint; if(this._infoBox) R['thẻ quốc gia']=this._infoBox; return R; }; }
