// ============ ⭐ (7.5) ĐÁNH GIÁ · 📤 CHIA SẺ · ↩ NÚT BACK ANDROID ============
// Góp ý đợt thử kín (Testers Community 8/12): thêm nút đánh giá, nút chia sẻ, và hỏi trước khi thoát khi bấm Back ở màn hình chính.
// Trên app Android: plugin gốc "AppTools" (MainActivity chặn nút Back và gọi window.__ltmBack()).
// Trên trình duyệt / iOS: chia sẻ bằng navigator.share, không có thì chép đường dẫn; đánh giá mở trang Google Play.
const STORE_URL='https://play.google.com/store/apps/details?id=com.dungnt.loanthememe';
const AppTools={
  nat:null,
  isNative(){ const C=window.Capacitor; return !!(C&&C.isNativePlatform&&C.isNativePlatform()); },
  platform(){ const C=window.Capacitor; try{ return C&&C.getPlatform? C.getPlatform() : 'web'; }catch(e){ return 'web'; } },
  native(){ try{ if(this.nat) return this.nat; const C=window.Capacitor; if(!this.isNative()||this.platform()!=='android') return null;
      if(C.Plugins&&C.Plugins.AppTools&&C.Plugins.AppTools.share) this.nat=C.Plugins.AppTools;
      else if(C.registerPlugin) this.nat=C.registerPlugin('AppTools');
      else if(C.nativePromise){ const P={}; for(const m of ['share','rate','exit']) P[m]=(o)=>C.nativePromise('AppTools',m,o||{}); this.nat=P; }
      return this.nat||null; }catch(e){ return null; } },
  shareText(){ return 'Loan The Meme: Chibi War — a chibi real-time strategy game with fog of war, ambushes and 8-player Wi-Fi battles. Free, offline, no ads. Get it on Google Play: '+STORE_URL; },
  async share(){ try{ audio.click(); }catch(e){}
    const N=this.native(); if(N){ try{ await N.share({title:'Share Loan The Meme',text:this.shareText()}); return 'native'; }catch(e){} }
    if(navigator.share){ try{ await navigator.share({title:'Loan The Meme: Chibi War',text:this.shareText(),url:STORE_URL}); return 'web'; }catch(e){ if(e&&e.name==='AbortError') return 'cancel'; } }
    try{ await navigator.clipboard.writeText(this.shareText()); toast('📋 Link copied — paste it to your friends!',3); return 'copy'; }catch(e){}
    toast('📤 Share this link: '+STORE_URL,5); return 'shown'; },
  async rate(){ try{ audio.click(); }catch(e){}
    const N=this.native(); if(N){ try{ await N.rate(); return 'native'; }catch(e){} }
    try{ window.open(STORE_URL,'_blank','noopener'); }catch(e){} return 'web'; },
  exit(){ const N=this.native(); if(N){ try{ N.exit(); }catch(e){} } }
};
// nút ⭐ chỉ có ý nghĩa khi game có trang trên Google Play: ẩn trên app iOS
(function(){ const r=$('bRate'), s=$('bShare'); if(r){ r.onclick=()=>AppTools.rate(); if(AppTools.isNative()&&AppTools.platform()==='ios') r.style.display='none'; } if(s) s.onclick=()=>AppTools.share(); })();
// Nút Back Android: đóng hộp thoại / quay lại màn trước / tạm dừng trận; ở màn hình chính thì HỎI trước khi thoát.
// Trả true = game đã xử lý (app không tự thoát).
function ltmBack(){
  const vis=(e)=>{ if(!e||e.classList.contains('hidden')) return false; const cs=getComputedStyle(e), b=e.getBoundingClientRect(); return cs.display!=='none'&&cs.visibility!=='hidden'&&b.width>0&&b.height>0; };
  if(vis($('ask'))){ $('askN').click(); return true; }
  const scr=[...document.querySelectorAll('.screen')].filter(e=>e.id!=='menu'&&e.id!=='ask'&&vis(e));
  if(scr.length){ scr.sort((a,b)=>(parseInt(getComputedStyle(a).zIndex)||0)-(parseInt(getComputedStyle(b).zIndex)||0)); const top=scr[scr.length-1];
    if(top.id==='pause'){ $('bResume').click(); return true; }
    const btns=[...top.querySelectorAll('button')].filter(vis);
    const back=btns.find(b=>b.hasAttribute('data-back'))||btns.find(b=>/(Back|Close|Leave)$/.test(b.id))||btns.find(b=>/^\s*(←|◀|✕|✖)/.test(b.textContent));
    if(back){ back.click(); return true; }
    return true; }   // màn không có nút quay lại (kết quả trận…): giữ nguyên, để người chơi chọn
  const inGame=(G.bw||G.world)&&!vis($('menu'));
  if(inGame){ if(!G.paused) bwSetPause(true); return true; }
  if(vis($('menu'))){ ask('Exit the game?','Your progress is saved on this device.','Exit',()=>AppTools.exit()); return true; }
  return false; }
window.__ltmBack=ltmBack;
