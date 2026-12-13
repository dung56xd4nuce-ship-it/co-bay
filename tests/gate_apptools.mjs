// (7.5) Nút ⭐ Đánh giá, 📤 Chia sẻ và nút Back Android — chạy như người chơi trên máy giả lập Android + iOS (ngang và dọc).
import { launch, open, ok, finish, DEVICES, PORTRAIT } from './lib.mjs';
const SHOT=process.argv.includes('--shot');
const STORE='https://play.google.com/store/apps/details?id=com.dungnt.loanthememe';
// ghi lại lời gọi chia sẻ / mở trang / plugin gốc thay vì thật sự mở
const spyWeb=()=>{ window.__spy=[]; navigator.share=(o)=>{ window.__spy.push(['share',o.text+' '+(o.url||'')]); return Promise.resolve(); }; window.open=(u)=>{ window.__spy.push(['open',u]); return null; }; };
// (chuỗi mã, không phải hàm: addInitScript chỉ chép thân hàm nên biến bên ngoài như plat sẽ mất)
const spyNative=(plat)=>`(function(){ window.__spy=[]; const rec=(m)=>(o)=>{ window.__spy.push([m,(o&&o.text)||'']); return Promise.resolve(); };
  window.Capacitor={ isNativePlatform:()=>true, getPlatform:()=>'${plat}', Plugins:{ AppTools:{ share:rec('nshare'), rate:rec('nrate'), exit:rec('nexit') } } }; })();`;
const back=(T)=>T.ev(()=>window.__ltmBack());
const browser=await launch();
for(const [name,dev] of [...DEVICES,...PORTRAIT]){
  console.log('— '+name);
  const isIOS=/iOS/.test(name);
  // 1) bản web / PWA
  { const T=await open(browser,dev,{init:spyWeb}); const {p}=T;
    ok(await T.vis('#bRate')&&await T.vis('#bShare'),name+': thấy nút ⭐ và 📤 ở màn hình chính');
    const boxes=await T.ev(()=>['bMSound','bRate','bShare','bAch','ver'].map(id=>{ const b=document.getElementById(id).getBoundingClientRect(); return [id,b.left,b.top,b.right,b.bottom]; }));
    const hit=(a,b)=>a[1]<b[3]&&b[1]<a[3]&&a[2]<b[4]&&b[2]<a[4]; const bad=[];
    for(let i=0;i<boxes.length;i++) for(let j=i+1;j<boxes.length;j++) if(hit(boxes[i],boxes[j])) bad.push(boxes[i][0]+'/'+boxes[j][0]);
    ok(!bad.length,name+': các nút góc không đè nhau '+bad.join(','));
    const inside=boxes.every(b=>b[1]>=0&&b[2]>=0&&b[3]<=p.viewportSize().width+1&&b[4]<=p.viewportSize().height+1); ok(inside,name+': nút nằm trọn trong màn hình');
    // menu chính không bị che: nút BATTLE vẫn chạm được
    let r=await T.tapEl('#bShare'); ok(r.ok,name+': chạm được 📤 '+(r.why||''));
    await p.waitForTimeout(250); let spy=await T.ev(()=>window.__spy.slice());
    ok(spy.some(s=>s[0]==='share'&&s[1].includes(STORE)),name+': 📤 mở bảng chia sẻ kèm đường dẫn Google Play');
    r=await T.tapEl('#bRate'); ok(r.ok,name+': chạm được ⭐ '+(r.why||'')); await p.waitForTimeout(250); spy=await T.ev(()=>window.__spy.slice());
    ok(spy.some(s=>s[0]==='open'&&s[1]===STORE),name+': ⭐ mở trang Google Play của game');
    if(SHOT) await p.screenshot({path:`/tmp/shots/menu_${name.replace(/\W+/g,'_')}.png`});
    // nút Back trên màn hình chính → hỏi thoát; Back lần nữa → đóng hộp hỏi
    ok(await back(T)===true,name+': Back ở màn chính không thoát ngay');
    ok(await T.vis('#ask',2000),name+': hiện hộp hỏi "Exit the game?"');
    ok((await T.ev(()=>document.getElementById('askT').textContent))==='Exit the game?',name+': đúng câu hỏi thoát');
    if(SHOT) await p.screenshot({path:`/tmp/shots/exit_${name.replace(/\W+/g,'_')}.png`});
    await back(T); ok(!(await T.visible('#ask')),name+': Back lần nữa đóng hộp hỏi, vẫn ở menu'); ok(await T.visible('#menu'),name+': còn ở menu');
    // vào bảng chọn chế độ → Back quay về menu
    r=await T.tapEl('#bBW'); ok(r.ok,name+': chạm BATTLE'); ok(await T.vis('#bossPick'),name+': mở bảng chọn chế độ');
    await back(T); await p.waitForTimeout(300); ok(!(await T.visible('#bossPick'))&&await T.visible('#menu'),name+': Back đóng bảng chọn chế độ');
    // How to play → Back
    r=await T.tapEl('#bHelp'); ok(r.ok&&await T.vis('#help'),name+': mở How to play');
    await back(T); await p.waitForTimeout(300); ok(!(await T.visible('#help'))&&await T.visible('#menu'),name+': Back đóng How to play');
    // Armory → Back
    r=await T.tapEl('#bGear'); ok(r.ok&&await T.vis('#gear'),name+': mở Armory');
    await back(T); await p.waitForTimeout(300); ok(!(await T.visible('#gear'))&&await T.visible('#menu'),name+': Back đóng Armory');
    // trong trận: Back = tạm dừng, Back lần nữa = chơi tiếp
    await T.ev(()=>{ G.bwCfg={map:4,civ:'japan'}; startBigWar(2); __ltm.bw.skipIntro(); }); await p.waitForTimeout(1500);
    ok(!(await T.visible('#menu')),name+': đã vào trận');
    await back(T); ok(await T.vis('#pause',2000)&&await T.ev(()=>G.paused),name+': Back trong trận → tạm dừng (không thoát)');
    if(SHOT) await p.screenshot({path:`/tmp/shots/pause_${name.replace(/\W+/g,'_')}.png`});
    await back(T); await p.waitForTimeout(300); ok(!(await T.visible('#pause'))&&!(await T.ev(()=>G.paused)),name+': Back lần nữa → chơi tiếp');
    ok(!T.errs.length,name+': không có lỗi JS '+T.errs.slice(0,2).join(' | '));
    await T.ctx.close(); }
  // 2) bản app (giả lập Capacitor): Android dùng plugin gốc, iOS ẩn ⭐
  { const T=await open(browser,dev,{init:spyNative(isIOS?'ios':'android')}); const {p}=T;
    if(isIOS){ ok(!(await T.visible('#bRate')),name+': app iOS ẩn nút ⭐ (chưa có trên App Store)'); ok(await T.visible('#bShare'),name+': app iOS vẫn có 📤'); }
    else{
      let r=await T.tapEl('#bShare'); await p.waitForTimeout(250); let spy=await T.ev(()=>window.__spy.slice()); ok(r.ok&&spy.some(s=>s[0]==='nshare'&&s[1].includes(STORE)),name+': app Android: 📤 gọi bảng chia sẻ của máy');
      r=await T.tapEl('#bRate'); await p.waitForTimeout(250); spy=await T.ev(()=>window.__spy.slice()); ok(r.ok&&spy.some(s=>s[0]==='nrate'),name+': app Android: ⭐ mở ứng dụng Google Play');
      await back(T); ok(await T.vis('#ask',2000),name+': app Android: Back ở menu hỏi thoát');
      r=await T.tapEl('#askN'); await p.waitForTimeout(200); spy=await T.ev(()=>window.__spy.slice()); ok(r.ok&&!spy.some(s=>s[0]==='nexit')&&await T.visible('#menu'),name+': chọn Cancel thì ở lại game');
      await back(T); await T.vis('#ask',2000); r=await T.tapEl('#askY'); await p.waitForTimeout(200); spy=await T.ev(()=>window.__spy.slice()); ok(r.ok&&spy.some(s=>s[0]==='nexit'),name+': chọn Exit thì đóng game');
    }
    ok(!T.errs.length,name+': app: không có lỗi JS '+T.errs.slice(0,2).join(' | '));
    await T.ctx.close(); }
}
await finish('gate_apptools',browser);
