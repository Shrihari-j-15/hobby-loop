// Hobby Loop – helpers, data store, routing and app shell
// ---------- helpers ----------
const $=(s,r=document)=>r.querySelector(s);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const inr=n=>'₹'+Math.round(Number(n)||0).toLocaleString('en-IN');
const nid=p=>p+Date.now().toString(36)+Math.random().toString(36).slice(2,7);
const pad=n=>String(n).padStart(2,'0');
const ymd=d=>d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate());
const today=()=>ymd(new Date());
const parseD=s=>{const [y,m,d]=String(s).split('-').map(Number);return new Date(y,(m||1)-1,d||1)};
const addDays=(s,n)=>{const d=parseD(s);d.setDate(d.getDate()+n);return ymd(d)};
const diffDays=(a,b)=>Math.round((parseD(b)-parseD(a))/864e5);
const fmtD=s=>s?parseD(s).toLocaleDateString('en-IN',{day:'numeric',month:'short',year:'numeric'}):'';
const fmtT=t=>t?new Date(t).toLocaleString('en-IN',{day:'numeric',month:'short',hour:'numeric',minute:'2-digit'}):'';
const otp6=()=>String(Math.floor(100000+Math.random()*900000));
const otp4=()=>String(Math.floor(1000+Math.random()*9000));
const clone=o=>JSON.parse(JSON.stringify(o??null));
const isObj=v=>v&&typeof v==='object'&&!Array.isArray(v);
const deepMerge=(a,b)=>{const o={...(a||{})};for(const k in b){o[k]=isObj(b[k])&&isObj(o[k])?deepMerge(o[k],b[k]):b[k]}return o};
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const LS={get(k,d){try{const v=localStorage.getItem(k);return v==null?d:JSON.parse(v)}catch(e){return d}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v));return true}catch(e){return false}}};
const SS={get(k){try{return sessionStorage.getItem(k)}catch(e){return null}},set(k,v){try{v==null?sessionStorage.removeItem(k):sessionStorage.setItem(k,v)}catch(e){}}};

// ---------- icons ----------
const IP={menu:'M4 6h16M4 12h16M4 18h16',search:'M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14zM20 20l-4-4',bell:'M6 16V11a6 6 0 0 1 12 0v5l2 2H4zM10 20a2 2 0 0 0 4 0',dots:'M12 5.5v.01M12 12v.01M12 18.5v.01',heart:'M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z',back:'M15 5l-7 7 7 7',x:'M6 6l12 12M18 6L6 18',home:'M4 11l8-7 8 7v9h-5v-6H9v6H4z',box:'M4 8l8-4 8 4v8l-8 4-8-4zM4 8l8 4 8-4M12 12v8',user:'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4 21a8 8 0 0 1 16 0',truck:'M3 6h11v10H3zM14 10h4l3 3v3h-7M7 19a2 2 0 1 0 0-4 2 2 0 0 0 0 4zM17 19a2 2 0 1 0 0-4 2 2 0 0 0 0 4z',shield:'M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z',plus:'M12 5v14M5 12h14',camera:'M4 8h3l2-3h6l2 3h3v11H4zM12 17a4 4 0 1 0 0-8 4 4 0 0 0 0 8z',star:'M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z',phone:'M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a1 1 0 0 1-1 1A16 16 0 0 1 4 5a1 1 0 0 1 1-1z',mail:'M3 6h18v12H3zM3 7l9 6 9-6',flag:'M5 21V4h11l-1 4 1 4H5',tag:'M3 12V4h8l9 9-8 8zM8 8.5v.01',list:'M8 6h12M8 12h12M8 18h12M4 6v.01M4 12v.01M4 18v.01',compass:'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM15.5 8.5l-2 5-5 2 2-5z',lock:'M6 11h12v9H6zM8 11V8a4 4 0 0 1 8 0v3',key:'M14 10a4 4 0 1 0-4 4l1 1h2v2h2v2h3v-3l-5-5z',users:'M9 11a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7zM2 20a7 7 0 0 1 14 0M16 4a3.5 3.5 0 0 1 0 7M18 14a6 6 0 0 1 4 6',out:'M10 4H5v16h5M14 8l4 4-4 4M18 12H9',check:'M5 12l5 5 9-10',info:'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 11v6M12 7.5v.01',rupee:'M7 4h10M7 9h10M7 4c6 0 6 10 0 10l8 7',chat:'M4 5h16v11H9l-5 4z',grid:'M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z',edit:'M4 20h4L19 9l-4-4L4 16zM13 7l4 4',trash:'M5 7h14M10 7V4h4v3M7 7l1 13h8l1-13',clock:'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 7v5l3 2',refresh:'M20 11a8 8 0 0 0-14-5L4 8M4 4v4h4M4 13a8 8 0 0 0 14 5l2-2M20 20v-4h-4'};
const I=(n,cls='')=>`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="${cls}" aria-hidden="true"><path d="${IP[n]||''}"/></svg>`;
const LOGO=`<svg viewBox="0 0 64 64" aria-hidden="true"><circle cx="24" cy="32" r="15" fill="none" stroke="#e64a2e" stroke-width="8"/><circle cx="40" cy="32" r="15" fill="none" stroke="#ffc23d" stroke-width="8" stroke-dasharray="70 25" transform="rotate(-30 40 32)"/><path d="M50 15l5 4-6 2z" fill="#ffc23d"/></svg>`;

// ---------- hobby art ----------
const HOB={Music:'#ffe1d6',Photography:'#dde6ff',Painting:'#fff0c4',Sports:'#dff3e6',Astronomy:'#1e2452',Skating:'#ffdcec','Board Games':'#efe6d6',Cooking:'#ffe7c7',Gardening:'#e2f2d9',Other:'#ece8f1'};
const ART={
guitar:`<g transform="rotate(-28 100 78)"><rect x="96" y="8" width="10" height="70" rx="3" fill="#7a4a24"/><rect x="92" y="2" width="18" height="16" rx="4" fill="#4b2c14"/><circle cx="101" cy="112" r="30" fill="#e0812f"/><circle cx="101" cy="80" r="22" fill="#e0812f"/><circle cx="101" cy="96" r="9" fill="#3b2410"/><rect x="88" y="120" width="26" height="6" rx="2" fill="#3b2410"/><path d="M98 18v104M101 18v104M104 18v104" stroke="#f6e8d2" stroke-width=".9"/></g>`,
keys:`<rect x="22" y="52" width="156" height="56" rx="10" fill="#2a2433"/><rect x="30" y="60" width="140" height="10" rx="3" fill="#4a4257"/><circle cx="40" cy="65" r="3" fill="#ffc23d"/><circle cx="52" cy="65" r="3" fill="#e64a2e"/>${Array.from({length:14},(_,i)=>`<rect x="${30+i*10}" y="74" width="9" height="28" rx="1.5" fill="#fff"/>`).join('')}${[0,1,3,4,5,7,8,10,11,12].map(i=>`<rect x="${36+i*10}" y="74" width="6" height="17" rx="1" fill="#1d1726"/>`).join('')}`,
camera:`<rect x="40" y="46" width="120" height="74" rx="12" fill="#2a2433"/><rect x="58" y="36" width="36" height="16" rx="5" fill="#2a2433"/><circle cx="100" cy="84" r="28" fill="#4a4257"/><circle cx="100" cy="84" r="19" fill="#1d1726"/><circle cx="100" cy="84" r="10" fill="#3d5afe"/><circle cx="95" cy="79" r="3.5" fill="#fff" opacity=".8"/><rect x="136" y="54" width="14" height="8" rx="2" fill="#ffc23d"/><rect x="40" y="62" width="120" height="6" fill="#4a4257"/>`,
paint:`<path d="M60 128l30-96h20l30 96" stroke="#9a6a3a" stroke-width="6" fill="none"/><rect x="62" y="40" width="76" height="58" rx="3" fill="#fff" stroke="#9a6a3a" stroke-width="4"/><path d="M70 88c12-20 22-6 30-18s18-14 30-2v20H70z" fill="#3d5afe" opacity=".85"/><circle cx="118" cy="58" r="8" fill="#ffc23d"/><ellipse cx="150" cy="118" rx="26" ry="16" fill="#f3d9b1"/><circle cx="140" cy="114" r="4" fill="#e64a2e"/><circle cx="152" cy="110" r="4" fill="#3d5afe"/><circle cx="162" cy="118" r="4" fill="#1f9d6b"/>`,
racket:`<g transform="rotate(-35 90 75)"><ellipse cx="90" cy="48" rx="26" ry="34" fill="none" stroke="#e64a2e" stroke-width="6"/><path d="M70 30h40M66 42h48M66 54h48M70 66h40M78 18v62M90 15v67M102 18v62" stroke="#fff" stroke-width="1.5" opacity=".9"/><rect x="87" y="82" width="6" height="34" fill="#4a4257"/><rect x="84" y="112" width="12" height="28" rx="4" fill="#2a2433"/></g><g transform="translate(140 96)"><path d="M0 0l-12-30h24z" fill="#fff" stroke="#c9c2b6" stroke-width="1.5"/><circle cx="0" cy="4" r="8" fill="#ffc23d"/></g>`,
telescope:`${[[30,24],[60,40],[150,20],[170,58],[120,14],[40,70]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="2" fill="#fff"/>`).join('')}<circle cx="160" cy="34" r="12" fill="#ffc23d" opacity=".9"/><g transform="rotate(-25 100 70)"><rect x="50" y="58" width="100" height="22" rx="6" fill="#e9e5f2"/><rect x="140" y="54" width="16" height="30" rx="4" fill="#e64a2e"/><rect x="40" y="63" width="14" height="12" rx="3" fill="#a8a0b3"/></g><path d="M100 82l-26 54M100 82l26 54M100 82v56" stroke="#a8a0b3" stroke-width="4"/>`,
skate:`<rect x="30" y="68" width="140" height="18" rx="9" fill="#e64a2e"/><rect x="38" y="68" width="124" height="5" rx="2" fill="#2a2433" opacity=".35"/><rect x="58" y="86" width="20" height="6" fill="#a8a0b3"/><rect x="122" y="86" width="20" height="6" fill="#a8a0b3"/><circle cx="60" cy="100" r="9" fill="#ffc23d"/><circle cx="80" cy="100" r="9" fill="#ffc23d"/><circle cx="120" cy="100" r="9" fill="#ffc23d"/><circle cx="140" cy="100" r="9" fill="#ffc23d"/>`,
chess:`${Array.from({length:16},(_,i)=>`<rect x="${50+(i%4)*25}" y="${60+Math.floor(i/4)*16}" width="25" height="16" fill="${(i+Math.floor(i/4))%2?'#7a5a3a':'#f3e3c4'}"/>`).join('')}<path d="M95 58c-8 0-10-6-6-12-6-2-6-10 2-12-2-6 4-10 9-10s11 4 9 10c8 2 8 10 2 12 4 6 2 12-6 12z" fill="#1d1726"/><rect x="92" y="14" width="16" height="4" fill="#1d1726"/><rect x="98" y="8" width="4" height="12" fill="#1d1726"/>`
};
const artSvg=(key,hobby)=>{const bg=HOB[hobby]||HOB.Other;return `<svg viewBox="0 0 200 150" preserveAspectRatio="xMidYMid slice" class="art-bg" role="img" aria-label="${esc(hobby)} illustration"><rect width="200" height="150" fill="${bg}"/><circle cx="170" cy="130" r="50" fill="#fff" opacity=".18"/>${ART[key]||`<circle cx="100" cy="75" r="34" fill="#e64a2e" opacity=".85"/><path d="M84 75h32M100 59v32" stroke="#fff" stroke-width="6" stroke-linecap="round"/>`}</svg>`};
const HOBBIES=[
 {k:'Music',art:'guitar',b:['Improves memory and focus','Relieves stress','Builds discipline through daily practice']},
 {k:'Photography',art:'camera',b:['Trains you to notice detail','Gets you outdoors','Creative skill you can earn from']},
 {k:'Painting',art:'paint',b:['Calms the mind','Builds patience and colour sense','Lets you express ideas without words']},
 {k:'Sports',art:'racket',b:['Improves fitness and stamina','Teaches teamwork','Better sleep and mood']},
 {k:'Astronomy',art:'telescope',b:['Sparks curiosity about science','A quiet, mindful night activity','Great with family and friends']},
 {k:'Skating',art:'skate',b:['Improves balance and coordination','Builds leg strength','Fun way to commute short distances']},
 {k:'Board Games',art:'chess',b:['Sharpens strategic thinking','Improves concentration','Social and screen-free']}];

// ---------- state & store ----------
const COLLS=['users','products','orders','notifications','messages','reports','settings'];
const S={};COLLS.forEach(c=>S[c]={});
let MODE='local',DB=null,USERCAP=null,NET='',LOCALPH={};
const PH={};
const SEED=window.HL_SEED;
function saveLocal(){if(MODE!=='local')return;const ok=LS.set('hl_local_v1',{...S})&&LS.set('hl_local_ph_v1',LOCALPH);if(!ok)toast('This device is out of storage space for photos.')}
function startLocal(){const d=LS.get('hl_local_v1',null);if(d&&d.users&&Object.keys(d.users).length){COLLS.forEach(c=>S[c]=d[c]||{})}else{COLLS.forEach(c=>S[c]=clone(SEED[c]||{}));saveLocal()}LOCALPH=LS.get('hl_local_ph_v1',{})}
function startShared(){return new Promise(res=>{const pend=new Set(COLLS);let done=false;const fin=()=>{if(!done){done=true;clearTimeout(t);res()}};const t=setTimeout(()=>{NET='Cloud data is slow to arrive. It may be out of date.';fin()},10000);
 COLLS.forEach(c=>{DB.collection(c).onSnapshot(snap=>{const o={};snap.docs.forEach(d=>{o[d.id]=d.data()});S[c]=o;if(!snap.metadata.fromCache){pend.delete(c);if(!pend.size){NET='';fin()}}onData()},err=>{pend.delete(c);if(!pend.size)fin();NET='Live sync stopped ('+(err&&err.code)+'). Close and reopen the app to reconnect.';onData()})})})}
function errMsg(e){const c=e&&e.code;if(c==='permission-denied')return 'Not saved: the Firebase security rules blocked this. Check the Firestore rules.';if(c==='unavailable')return 'No internet connection. Your change will sync when you are back online.';if(c==='quota_exceeded')return 'Storage is full. Ask the owner to clear old demo orders.';if(c==='resource_exhausted')return 'Too many actions at once. Wait a moment and try again.';return 'Could not save ('+(c||e&&e.message||'error')+'). Try again.'}
async function put(c,id,data){if(MODE==='shared'){await DB.collection(c).doc(id).set(data)}else{S[c]={...S[c],[id]:data};saveLocal();onData()}}
async function patch(c,id,p){if(MODE==='shared'){await DB.collection(c).doc(id).set(p,{merge:true})}else{S[c]={...S[c],[id]:deepMerge(S[c][id],p)};saveLocal();onData()}}
async function del(c,id){if(MODE==='shared'){await DB.collection(c).doc(id).delete()}else{const o={...S[c]};delete o[id];S[c]=o;saveLocal();onData()}}
async function savePhoto(d){const id=nid('ph');if(MODE==='shared')await DB.collection('photos').doc(id).set({d,at:Date.now()});else{LOCALPH[id]=d;saveLocal()}PH[id]=d;return id}
async function loadPhoto(id){if(PH[id]!=null)return PH[id];if(MODE==='local')return PH[id]=LOCALPH[id]||'';try{const s=await DB.collection('photos').doc(id).get();PH[id]=s.exists?s.data().d:''}catch(e){PH[id]=''}return PH[id]}
function hydrate(root){root.querySelectorAll('img[data-ph]').forEach(async im=>{if(im.dataset.done)return;im.dataset.done='1';const d=await loadPhoto(im.dataset.ph);if(d)im.src=d})}
function compress(file,max=720,q=.62){return new Promise((res,rej)=>{const r=new FileReader();r.onload=()=>{const im=new Image();im.onload=()=>{const s=Math.min(1,max/Math.max(im.width,im.height));const c=document.createElement('canvas');c.width=Math.round(im.width*s);c.height=Math.round(im.height*s);c.getContext('2d').drawImage(im,0,0,c.width,c.height);res(c.toDataURL('image/jpeg',q))};im.onerror=()=>rej(new Error('Not an image'));im.src=r.result};r.onerror=rej;r.readAsDataURL(file)})}
async function hashPw(email,pw){const s=`hobbyloop|${String(email).trim().toLowerCase()}|${pw}`;const b=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(s));return [...new Uint8Array(b)].map(x=>x.toString(16).padStart(2,'0')).join('')}

// ---------- domain helpers ----------
let ME=null;
const me=()=>S.users[ME]||null;
const U=id=>S.users[id]||{name:'Unknown user'};
const first=n=>String(n||'?').trim().split(/\s+/)[0];
const avatar=(u,cls='av')=>u&&u.avatar?`<span class="${cls}"><img data-ph="${esc(u.avatar)}" alt=""></span>`:`<span class="${cls}">${esc(String(u&&u.name||'?').trim()[0]||'?').toUpperCase()}</span>`;
const set_=()=>S.settings.app||{deliveryCharge:100,contactPhone:'',contactEmail:'',ownerName:'Hobby Loop Owners',defaultPlatformFee:15};
const admins=()=>Object.keys(S.users).filter(k=>S.users[k].roles&&S.users[k].roles.admin);
const isAdmin=()=>!!(me()&&me().roles&&me().roles.admin);
const isDelivery=()=>!!(me()&&me().roles&&me().roles.delivery);
const perDay=p=>Math.round((p.pricePerDay||0)*(1-(p.discount||0)/100)+(p.platformFee||0));
function quote(p,days,offer){const base=offer&&offer.pricePerDay!=null?Number(offer.pricePerDay):p.pricePerDay;const rent=base*days;const discountAmt=Math.round(rent*(p.discount||0)/100);const platform=(p.platformFee||0)*days;const manualFee=p.manual?(p.manualFee||0):0;const delivery=set_().deliveryCharge||0;const deposit=p.deposit||0;return {base,rent,discountAmt,platform,manualFee,delivery,deposit,total:rent-discountAmt+platform+manualFee+delivery+deposit}}
const title=p=>`${p.hobby} - ${p.title}`;
const thumb=p=>p&&p.photos&&p.photos.length?`<img data-ph="${esc(p.photos[0])}" alt="${esc(title(p))}">`:artSvg(p&&p.art,p&&p.hobby);
const stars=n=>'★★★★★'.slice(0,Math.round(n))+'☆☆☆☆☆'.slice(0,5-Math.round(n));
const rating=p=>p.ratingCount?`<span class="stars">★</span> ${(p.ratingSum/p.ratingCount).toFixed(1)}`:'';
const ST={PAYMENT_PENDING:['Verifying payment','warn',0],PAYMENT_REJECTED:['Payment rejected','bad',0],CONFIRMED:['Confirmed','info',1],OUT_FOR_DELIVERY:['Out for delivery','info',2],ON_RENT:['On rent','ok',3],RETURN_SCHEDULED:['Return scheduled','warn',4],RETURNED:['Returned','ok',5],COMPLETED:['Completed','muted',6]};
const pill=s=>{const x=ST[s]||[s,'muted'];return `<span class="pill p-${x[1]}">${esc(x[0])}</span>`};
const STEPS=['Paid','Confirmed','Out for delivery','On rent','Return','Returned'];
const stepper=s=>{const i=(ST[s]||[0,0,0])[2];return `<div class="steps">${STEPS.map((n,k)=>`<div class="${k<=Math.min(i,5)&&s!=='PAYMENT_REJECTED'?'on':''}"><i></i>${n}</div>`).join('')}</div>`};
const SLOTS=['Morning 9 am – 12 pm','Afternoon 12 – 4 pm','Evening 4 – 8 pm'];
async function notify(to,title_,body,extra={}){const list=to==='admins'?admins():[to];for(const t of list){if(!t)continue;await put('notifications',nid('n'),{to:t,title:title_,body,read:false,at:Date.now(),...extra})}}
const histPush=(o,s,by)=>[...(o.history||[]),{s,at:Date.now(),by:by||ME}];
const liveProducts=()=>Object.entries(S.products).filter(([k,p])=>p.status==='live'&&!(S.users[p.lenderId]&&S.users[p.lenderId].banned));

// ---------- UI primitives ----------
function toast(msg,cls=''){const t=document.createElement('div');t.className='toast '+cls;t.innerHTML=msg;$('#toasts').appendChild(t);setTimeout(()=>t.remove(),cls==='sms'?9000:3800)}
function sms(channel,dest,code){toast(`<div class="xs" style="opacity:.85">DEMO ${channel==='email'?'EMAIL':'SMS'} to ${esc(dest)}</div>Your Hobby Loop OTP is <b>${code}</b>`,'sms')}
let SHEETCB=null;
function sheet(html,onClose){SHEETCB=onClose||null;$('#sheetRoot').innerHTML=`<div class="sheetwrap" data-act="sheetBg"><div class="sheet" role="dialog" aria-modal="true"><div class="grab"></div>${html}</div></div>`;hydrate($('#sheetRoot'));const f=$('#sheetRoot input,#sheetRoot textarea');if(f)f.focus()}
function closeSheet(){$('#sheetRoot').innerHTML='';const cb=SHEETCB;SHEETCB=null;if(cb)cb()}
function ask(msg,ok='Confirm',danger){return new Promise(r=>{sheet(`<h2>${esc(msg)}</h2><div class="row" style="margin-top:18px"><button class="btn ghost f1" data-act="askNo">Cancel</button><button class="btn f1 ${danger?'badb':''}" data-act="askYes">${esc(ok)}</button></div>`,()=>r(false));ACT.askYes=()=>{SHEETCB=null;closeSheet();r(true)};ACT.askNo=()=>closeSheet()})}
async function run(fn,okMsg){try{await fn();if(okMsg)toast(okMsg)}catch(e){console.error(e);toast(esc(errMsg(e)))}}

// ---------- routing ----------
let V={n:'splash',p:{}};const HIST=[];let DRAWER=false;
function go(n,p={},opt={}){if(!opt.replace&&V.n!=='splash')HIST.push(V);V={n,p};DRAWER=false;render(true);window.scrollTo(0,0)}
function back(){V=HIST.pop()||{n:ME?'home':'open',p:{}};DRAWER=false;render(true)}
let rq=false;function onData(){if(rq)return;rq=true;requestAnimationFrame(()=>{rq=false;checkMe();render(false)})}
function checkMe(){if(ME&&(!S.users[ME]||S.users[ME].banned)&&Object.keys(S.users).length){const b=S.users[ME]&&S.users[ME].banned;ME=null;SS.set('hl_me',null);HIST.length=0;V={n:'open',p:{}};toast(b?'This account was permanently removed after 3 copyright warnings.':'Signed out.')}}
const SHELLLESS=['splash','open','login','terms','signup','forgot'];
function render(full){const app=$('#app');
 const vals={};let foc=null,sy=window.scrollY;
 if(!full){app.querySelectorAll('input[id],textarea[id],select[id]').forEach(e=>{if(e.type!=='file')vals[e.id]=e.type==='checkbox'||e.type==='radio'?e.checked:e.value});if(document.activeElement&&document.activeElement.id)foc=document.activeElement.id}
 const fn=VIEWS[V.n]||VIEWS.home;let body;try{body=fn(V.p)}catch(e){console.error(e);body=`<div class="empty">Something went wrong showing this screen.<br><button class="btn" data-act="home">Go home</button></div>`}
 if(SHELLLESS.includes(V.n)||!ME){app.innerHTML=(V.n==='splash'?'':MODE==='local'?`<div class="modebar">Single-device demo mode · data stays on this phone (Firebase not set up)</div>`:NET?`<div class="modebar">${esc(NET)}</div>`:'')+body}
 else app.innerHTML=shell(body);
 if(!full){for(const k in vals){const e=document.getElementById(k);if(!e)continue;if(e.type==='checkbox'||e.type==='radio')e.checked=vals[k];else e.value=vals[k]}if(foc){const e=document.getElementById(foc);if(e){e.focus();try{const l=e.value.length;e.setSelectionRange&&e.type!=='number'&&e.type!=='date'&&e.setSelectionRange(l,l)}catch(x){}}}window.scrollTo(0,sy)}
 hydrate(app);if(AFTER){const a=AFTER;AFTER=null;a()}}
let AFTER=null;
function shell(body){const u=me();const unread=Object.values(S.notifications).filter(n=>n.to===ME&&!n.read).length;
 const nav=[['home','Home','home'],['kits','Hobby Kits','box'],['discover','Discover Hobbies','compass'],['account','My Account','user'],['lender','Lender Account','tag'],['orders','Borrower Account','list'],['status','Delivery Status','truck'],['favs','Favourites','heart'],['notifs','Notifications','bell'],['contact','Contact Owners','phone']];
 if(isDelivery())nav.splice(7,0,['delivery','Delivery Tasks','truck']);
 if(isAdmin())nav.push(['admin','Owner Admin Panel','shield']);
 const tabs=[['home','Home','home'],['kits','Kits','box'],['orders','Rentals','list'],isDelivery()?['delivery','Tasks','truck']:['lender','Lend','tag'],isAdmin()?['admin','Admin','shield']:['account','Account','user']];
 const cur=V.n==='home'&&V.p.filter==='kit'?'kits':V.n;
 return `<header class="top"><button class="ib" data-act="drawer" aria-label="Open menu">${I('menu')}</button>
 <form class="search" data-form="search" role="search">${I('search')}<input id="q" name="q" type="search" placeholder="Search hobbies or items" value="${esc(V.n==='home'?V.p.q||'':'')}" enterkeyhint="search" autocomplete="off"></form>
 <button class="ib" data-act="go" data-v="notifs" aria-label="Notifications">${I('bell')}${unread?`<span class="dot">${unread>9?'9+':unread}</span>`:''}</button>
 <button class="ib" data-act="acctMenu" aria-label="Account">${avatar(u)}</button></header>
 ${MODE==='local'?`<div class="modebar">Single-device demo mode · data stays on this phone (Firebase not set up)</div>`:NET?`<div class="modebar">${esc(NET)}</div>`:''}
 <main id="main">${body}</main>
 <nav class="bottom" aria-label="Main">${tabs.map(([v,l,i])=>`<button class="${cur===v?'on':''}" data-act="go" data-v="${v}">${I(i)}${l}</button>`).join('')}</nav>
 <div class="drawer ${DRAWER?'open':''}"><div class="scrim" data-act="drawer"></div><nav aria-label="Sidebar"><div class="brandrow"><span style="width:38px;height:38px;display:block">${LOGO}</span><span class="ttl" style="font-size:22px;font-weight:700">Hobby <em style="font-style:normal;color:var(--brand)">Loop</em></span></div>
 ${nav.map(([v,l,i])=>`<button class="${cur===v?'on':''}" data-act="go" data-v="${v}">${I(i)}${l}</button>`).join('')}<hr><button data-act="logout">${I('out')}Log out</button></nav></div>`}

