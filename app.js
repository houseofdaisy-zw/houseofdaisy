import {CONFIG} from './config.js';
let sb=null;
try{const {createClient}=await import('https://esm.sh/@supabase/supabase-js@2');sb=createClient(CONFIG.SUPABASE_URL,CONFIG.SUPABASE_ANON_KEY)}catch(e){console.error(e)}
const $=s=>document.querySelector(s),v=$('#view');
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const usd=n=>'$'+Number(n||0).toFixed(2);
const day=d=>d?new Date(d).toLocaleDateString():'';
const STATUS=['Awaiting Cash Payment','Paid','Purchasing','Preparing Shipment','In Transit','Arrived in Zimbabwe','Ready for Collection','Completed'];
let stale=false,staleAt=null;
async function q(key,build,cache=true){
  try{if(!navigator.onLine)throw 0;const r=await build(sb);if(r.error)throw r.error;
    if(cache)localStorage.setItem('d:'+key,JSON.stringify({t:Date.now(),d:r.data}));return r.data}
  catch(e){const c=localStorage.getItem('d:'+key);if(c){const j=JSON.parse(c);stale=true;staleAt=j.t;return j.d}console.error(e);return []}}
const staleBar=()=>stale?`<p class="badge warn">Offline – saved data from ${new Date(staleAt).toLocaleString()}. Prices, stock and statuses may be out of date.</p>`:'';
const user=async()=>(await sb.auth.getSession()).data.session?.user||null;
const PH='logo.png';
const DEMO={
ideas:t=>`Demo mode: live AI is busy, so this is built-in guidance.\n\nYour idea: "${t}"\n\n1. Define one clear customer (who, where, what problem).\n2. Start small: test with 5-10 units or one service before buying in bulk.\n3. Check local demand: ask 10 people, post on WhatsApp status, compare 3 competitor prices.\n4. Price = landed cost + shipping + 30-50% margin. Our Source for Me service can quote China prices.\n5. Plan 30 days: week 1 research, week 2 sample, week 3 sell, week 4 review.`,
market:t=>`Demo mode: built-in guidance.\n\nFor "${t}":\n- List 3 direct competitors in Harare and note their prices.\n- Identify your buyers: age, income, where they shop.\n- Note seasonal peaks (festive, school, back-to-work).\n- Find a gap: price, quality, delivery or service.\n- Test demand with a small first order.`,
plan:t=>`Demo mode: built-in guidance.\n\nBusiness plan outline for "${t}":\n1. Summary and goal\n2. Customers and problem\n3. Products and pricing\n4. Sourcing and shipping costs\n5. Marketing (WhatsApp, Facebook, Instagram)\n6. Startup budget (use the Startup Budget Planner)\n7. 90-day targets and review dates`,
products:t=>`Demo mode: built-in guidance.\n\nFor "${t}", good product traits: small and light, steady demand, 40%+ margin after shipping, few returns. Test 2-3 products in small quantities first, and use Group Buying to lower the cost per unit.`,
marketing:t=>`Demo mode: built-in guidance.\n\nMarketing ideas for "${t}":\n- Post clear photos with price and "ready stock" on WhatsApp status daily.\n- Share short videos showing the product in use.\n- Offer a small first-order discount or bundle.\n- Ask happy customers for photos and referrals.\n- Reply to messages within an hour.`};
const LOCAL=['harare-lamp-DWNj3Hrw.jpg','harare-carafe-DhF_IANX.jpg','campaign-tote--8rZP8u0.jpg','campaign-steamer-Drt20S35.jpg','campaign-lanterns-Bi8MqwIF.jpg','campaign-dinnerware-DhHmfgXO.jpg'];
const arr=a=>{if(typeof a==='string'){try{a=JSON.parse(a)}catch{a=a?[a]:[]}}return Array.isArray(a)?a:[]};
const base=p=>String(p||'').split('?')[0].split('/').pop();
const src=p=>{if(!p)return PH;const b=base(p);if(LOCAL.includes(b))return 'images/'+b;if(/^(https?:|data:)/.test(p))return p;if(p.startsWith('/'))return CONFIG.WEBSITE_URL+p;if(/^assets\//.test(p))return CONFIG.WEBSITE_URL+'/'+p;if(/^campaign-|^product-|^harare-/.test(p)&&!p.includes('/'))return CONFIG.WEBSITE_URL+'/assets/'+p;try{return sb.storage.from(CONFIG.IMAGE_BUCKET).getPublicUrl(p).data.publicUrl}catch{return PH}};
const guess=x=>{const n=String((x.name||x.title||'')+' '+(x.category||'')).toLowerCase();const k=LOCAL.find(f=>{let w=f.split('-')[1];w=w.replace(/s$/,'').replace(/er$/,'');return n.includes(w)});return k?'images/'+k:null};
const pics=x=>{const a=arr(x.images);const loc=a.find(i=>LOCAL.includes(base(i)));if(loc)return ['images/'+base(loc),...a.filter(i=>i!==loc).map(src)];const g=guess(x);if(g)return [g,...a.map(src)];return a.length?a.map(src):[PH]};
const pic=x=>esc(pics(x)[0]);
const OE='onerror="this.onerror=null;this.src=\'logo.png\'"';
const pct=c=>Math.min(100,Math.round(100*(c.confirmed_quantity||0)/(c.target_quantity||1)));
function offlineBar(){$('#offline').hidden=navigator.onLine}addEventListener('online',()=>{offlineBar();route()});addEventListener('offline',()=>{offlineBar();route()});offlineBar();
const camps=()=>q('camps',s=>s.from('group_campaigns').select('*').neq('status','Cancelled').order('closing_date'));
const prods=()=>q('prods',s=>s.from('products').select('*').eq('is_active',true).order('created_at',{ascending:false}));
const cCard=c=>`<div class="card" data-c="${c.id}"><img src="${pic(c)}" alt="" loading="lazy" ${OE}><b>${esc(c.title)}</b><div class="price">${usd(c.final_price_usd)} <small>landed</small></div>
<div class="bar"><i style="width:${pct(c)}%"></i></div><small>${c.confirmed_quantity||0}/${c.target_quantity} paid · ${esc(c.status)}<br>Closes ${day(c.closing_date)}</small></div>`;
const pCard=p=>`<div class="card" data-p="${p.id}"><img src="${pic(p)}" alt="" loading="lazy" ${OE}><b>${esc(p.name)}</b><div class="price">${usd(p.final_price_usd)}</div>
<span class="badge stock">READY STOCK IN HARARE</span><br><small>${p.stock_quantity>0?p.stock_quantity+' in stock':'Out of stock'}</small></div>`;
const web=(l='VISIT OUR WEBSITE')=>`<a class="btn" target="_blank" rel="noopener" href="${CONFIG.WEBSITE_URL}">${l}</a>`;
let ordTab='all';
const routes={
async home(){const [c,p]=await Promise.all([camps(),prods()]);
 v.innerHTML=`<div class="hero"><h2>HOUSE OF DAISY</h2><b>DISCOVER. JOIN. SAVE.</b><p>Shop together. Access better prices.</p></div>${staleBar()}
 <h3>Featured group buys</h3><div class="grid">${c.filter(x=>x.status==='Active').sort((a,b)=>b.is_featured-a.is_featured).slice(0,2).map(cCard).join('')||'<p>No active campaigns.</p>'}</div>
 <h3>Popular products</h3><div class="grid">${p.slice(0,4).map(pCard).join('')}</div>
 <a class="btn alt" href="#source">SOURCE FOR ME</a>
 <div class="card"><b>Daisy Business Hub</b><br><small>Your Ideas. Your Business. Our Support.</small><a class="btn" href="#hub">Open</a></div>${web()}`},
async group(){const c=await camps();v.innerHTML=`<h2>Group Buying</h2>${staleBar()}<div class="grid">${c.map(cCard).join('')||'<p>No campaigns.</p>'}</div>`},
async shop(){const p=await prods();v.innerHTML=`<h2>Shop</h2><p class="badge stock">READY STOCK IN HARARE</p><input id="s" placeholder="Search products"><a class="btn alt" href="#source">SOURCE A PRODUCT</a>${staleBar()}<div class="grid" id="pl">${p.map(pCard).join('')}</div>`;
 $('#s').oninput=e=>{const t=e.target.value.toLowerCase();$('#pl').innerHTML=p.filter(x=>(x.name+' '+(x.category||'')).toLowerCase().includes(t)).map(pCard).join('')}},
async source(){const u=await user();
 v.innerHTML=`<h2>Source for Me</h2><form id="sf"><input name="name" placeholder="Product name" required><input name="link" placeholder="Link (1688, Taobao, Pinduoduo...)"><textarea name="desc" placeholder="Describe the product"></textarea>
 <input name="size" placeholder="Size"><input name="color" placeholder="Colour"><input name="qty" type="number" min="1" placeholder="Quantity" required><label>Photos<input name="imgs" type="file" accept="image/*" multiple></label><button class="btn">Submit request</button></form><p id="msg"></p>${u?'':'<p class="badge warn">Sign in under My Account to submit.</p>'}`;
 $('#sf').onsubmit=async e=>{e.preventDefault();const u=await user();if(!u)return location.hash='account';const f=new FormData(e.target),m=$('#msg');m.textContent='Sending...';
 const paths=[];for(const file of f.getAll('imgs')){if(!file.size)continue;const p=`${u.id}/${Date.now()}-${file.name.replace(/[^\w.-]/g,'_')}`;
  const r=await sb.storage.from(CONFIG.STORAGE_BUCKET).upload(p,file);if(r.error){m.textContent='Image upload failed: '+r.error.message;return}paths.push(p)}
 const row={user_id:u.id,product_name:f.get('name'),description:f.get('desc'),preferred_size:f.get('size'),preferred_color:f.get('color'),quantity:+f.get('qty'),supplier_links:f.get('link')?[f.get('link')]:[],image_paths:paths};
 let r=await sb.from('sourcing_requests').insert(row);
 if(r.error&&/request_number/.test(r.error.message))r=await sb.from('sourcing_requests').insert({...row,request_number:'SR-'+Date.now().toString(36).toUpperCase()});
 m.textContent=r.error?r.error.message:'Request sent. Track your quotation in My Orders → Sourcing.'}},
async orders(){const u=await user();if(!u){v.innerHTML=`<h2>My Orders</h2><p>Sign in to see your orders.</p><a class="btn" href="#account">Sign in</a>`;return}
 const tabs=[['all','My Orders'],['group','Group Purchases'],['src','Sourcing Requests'],['pay','Payments & Receipts']];
 let h=`<h2>My Orders</h2><div class="tabs2">${tabs.map(t=>`<button data-t="${t[0]}" class="${ordTab===t[0]?'on':''}">${t[1]}</button>`).join('')}</div>`;
 if(ordTab==='src'){const s=await q('src',x=>x.from('sourcing_requests').select('*').eq('user_id',u.id).order('created_at',{ascending:false}));
  h+=staleBar()+(s.map(r=>`<div class="card"><div class="row"><b>${esc(r.product_name)}</b><span class="badge">${esc(r.status)}</span></div><small>#${esc(r.request_number)} · qty ${r.quantity}</small>
  ${r.quoted_final_price_usd!=null?`<div class="price">Quotation: ${usd(r.quoted_final_price_usd)}</div><small>${esc(r.quotation_notes||'')}</small>`:'<small><br>Awaiting quotation</small>'}</div>`).join('')||'<p>No sourcing requests.</p>')}
 else if(ordTab==='pay'){const p=await q('pay',x=>x.from('payments').select('*').eq('user_id',u.id).order('payment_date',{ascending:false}));
  h+=staleBar()+(p.map(r=>`<div class="card"><div class="row"><b>Receipt ${esc(r.receipt_number)}</b><span class="badge">${esc(r.status)}</span></div><div class="price">${usd(r.amount_usd)}</div><small>${esc(r.payment_method)} · ${day(r.payment_date)}</small><button class="btn alt" data-print="1">Print / save receipt</button></div>`).join('')||'<p>No payments confirmed yet.</p>')}
 else{let o=await q('ord',x=>x.from('orders').select('*').eq('user_id',u.id).order('created_at',{ascending:false}));if(ordTab==='group')o=o.filter(x=>x.order_type==='group_buy');
  h+=staleBar()+(o.map(x=>{const awaiting=x.payment_status==='Awaiting Cash Payment';const i=awaiting?0:Math.max(1,STATUS.findIndex(s=>s.toLowerCase()===String(x.tracking_status).toLowerCase()));
  return `<div class="card"><div class="row"><b>#${esc(x.order_number)}</b><span class="badge ${awaiting?'warn':''}">${esc(awaiting?'AWAITING CASH PAYMENT':String(x.payment_status).toUpperCase())}</span></div>
  <div>${esc(x.item_title)} × ${x.quantity}</div><div class="steps">${STATUS.map((_,k)=>`<i class="${k<=i?'d':''}"></i>`).join('')}</div>
  <small>${awaiting?'Pay cash at the Harare CBD shop':esc(x.tracking_status)} · ${usd(x.total_price_usd)} · ${day(x.created_at)}</small></div>`}).join('')||'<p>No orders yet.</p>')}
 v.innerHTML=h;v.querySelectorAll('.tabs2 button').forEach(b=>b.onclick=()=>{ordTab=b.dataset.t;route()});v.querySelectorAll('[data-print]').forEach(b=>b.onclick=()=>print())},
async account(){const u=await user();
 if(!u){v.innerHTML=`<h2>Sign in</h2><form id="lf"><input name="email" type="email" placeholder="Email" required><input name="password" type="password" placeholder="Password" required><button class="btn">Sign in</button><button type="button" class="btn alt" id="su">Create account</button></form><p id="msg"></p>${links()}`;
  const go=async mode=>{const f=new FormData($('#lf')),c={email:f.get('email'),password:f.get('password')};if(!c.email||!c.password)return;
   const r=mode==='in'?await sb.auth.signInWithPassword(c):await sb.auth.signUp(c);$('#msg').textContent=r.error?r.error.message:(mode==='up'&&!r.data.session?'Check your email to confirm your account.':'');if(!r.error&&r.data.session)route()};
  $('#lf').onsubmit=e=>{e.preventDefault();go('in')};$('#su').onclick=()=>go('up');return}
 const [pr]=await q('prof',s=>s.from('profiles').select('*').eq('id',u.id));const P=pr||{};
 v.innerHTML=`<h2>My Account</h2>${staleBar()}<form id="pf"><input name="full_name" placeholder="Full name" value="${esc(P.full_name)}"><input name="phone" placeholder="Phone" value="${esc(P.phone)}"><input name="city" placeholder="City" value="${esc(P.city)}"><input name="address" placeholder="Address" value="${esc(P.address)}"><button class="btn">Save profile</button></form><p id="msg"></p>
 <a class="btn" href="#rewards">Daisy Rewards</a><a class="btn" href="#notifs">Notifications</a><a class="btn" href="#hub">Daisy Business Hub</a><a class="btn" href="#orders" id="ph">Payment History</a>
 <a class="btn alt" href="#support">Customer Support</a>${links()}<button class="btn" id="so">Sign Out</button>`;
 $('#ph').onclick=()=>ordTab='pay';
 $('#pf').onsubmit=async e=>{e.preventDefault();const f=Object.fromEntries(new FormData(e.target));const r=await sb.from('profiles').update(f).eq('id',u.id);$('#msg').textContent=r.error?r.error.message:'Saved'};
 $('#so').onclick=async()=>{await sb.auth.signOut();route()}},
async rewards(){const u=await user();if(!u){location.hash='account';return}
 const [L,C]=await Promise.all([q('led',s=>s.from('rewards_ledger').select('*').eq('user_id',u.id).order('created_at',{ascending:false})),q('rc',s=>s.from('rewards_catalog').select('*').eq('is_active',true).order('points_required'))]);
 const bal=L.reduce((a,x)=>a+x.points,0),earned=L.filter(x=>x.points>0).reduce((a,x)=>a+x.points,0);
 v.innerHTML=`<h2>Daisy Rewards</h2>${staleBar()}<div class="hero"><h2>${bal}</h2>points balance<br><small>${earned} earned in total</small></div><h3>Available rewards</h3>
 ${C.map(r=>`<div class="card"><div class="row"><b>${esc(r.title)}</b><span class="badge">${r.points_required} pts</span></div><small>${esc(r.description)} · ${usd(r.discount_usd)} off</small>
 <button class="btn alt" data-rd="${r.id}" ${bal<r.points_required?'disabled':''}>${bal<r.points_required?'Not enough points':'Request redemption'}</button></div>`).join('')||'<p>No rewards available.</p>'}
 <h3>History</h3>${L.map(x=>`<div class="row card"><small>${esc(x.description||x.activity_type)}<br>${day(x.created_at)}</small><b>${x.points>0?'+':''}${x.points}</b></div>`).join('')||'<p>No activity yet.</p>'}<p id="msg"></p>`;
 v.querySelectorAll('[data-rd]').forEach(b=>b.onclick=async()=>{const r=C.find(x=>x.id===b.dataset.rd);const p=(await q('prof',s=>s.from('profiles').select('*').eq('id',u.id)))[0]||{};
  const e=await sb.from('support_messages').insert({user_id:u.id,name:p.full_name||'Customer',email:u.email,subject:'Rewards redemption request',message:`Please redeem: ${r.title} (${r.points_required} pts)`,source:'rewards_redemption'});
  $('#msg').textContent=e.error?e.error.message:'Redemption requested. Staff will confirm it and update your points.'})},
async notifs(){const u=await user();if(!u){location.hash='account';return}
 const n=await q('nt',s=>s.from('notifications').select('*').eq('user_id',u.id).order('created_at',{ascending:false}).limit(50));
 v.innerHTML=`<h2>Notifications</h2>${staleBar()}`+(n.map(x=>`<div class="card" data-n="${x.id}" style="${x.is_read?'':'border-color:#C2A46D'}"><b>${esc(x.title)}</b><br><small>${esc(x.message)}<br>${day(x.created_at)}</small></div>`).join('')||'<p>No notifications.</p>');
 v.querySelectorAll('[data-n]').forEach(c=>c.onclick=()=>{sb.from('notifications').update({is_read:true}).eq('id',c.dataset.n);c.style.borderColor='#e6dcc3'})},
async support(){const u=await user();v.innerHTML=`<h2>Customer Support</h2><a class="btn" target="_blank" href="${CONFIG.WHATSAPP}">Chat on WhatsApp</a><form id="mf"><input name="name" placeholder="Your name" required><input name="email" type="email" placeholder="Email" value="${esc(u?.email)}" required><textarea name="message" placeholder="How can we help?" required></textarea><button class="btn alt">Send message</button></form><p id="msg"></p>${links()}`;
 $('#mf').onsubmit=async e=>{e.preventDefault();const f=Object.fromEntries(new FormData(e.target));const r=await sb.from('support_messages').insert({...f,user_id:u?.id||null,source:'app'});$('#msg').textContent=r.error?r.error.message:'Message sent.'}},
async hub(){const u=await user();const items=[['Explore Business Ideas','ideas'],['Market Analysis','market'],['Create a Business Plan','plan'],['Startup Budget Planner','budget'],['Product Opportunities','products'],['Marketing Assistant','marketing']];
 const saved=u?await q('bp',s=>s.from('business_projects').select('*').eq('user_id',u.id).order('updated_at',{ascending:false})):[];
 v.innerHTML=`<h2>Daisy Business Hub</h2><small>Your Ideas. Your Business. Our Support.</small><div class="grid">${items.map(i=>`<div class="card hubc" data-h="${i[1]}"><b>${i[0]}</b><small><br>${i[1]==='budget'?'Available now':'AI assistant'}</small></div>`).join('')}</div><div id="hubp"></div>
 <a class="btn alt" href="#source">Source products via Source for Me</a><h3>Saved projects</h3>${saved.map(s=>`<div class="card"><b>${esc(s.title)}</b><br><small>${esc(s.tool)} · ${day(s.updated_at)}</small><pre style="white-space:pre-wrap">${esc(s.report||'')}</pre></div>`).join('')||'<p>No saved projects.</p>'}`;
 v.querySelectorAll('.hubc').forEach(c=>c.onclick=()=>{const p=$('#hubp');
  if(c.dataset.h!=='budget'){const name=c.querySelector('b').textContent,tool=c.dataset.h;
   p.innerHTML=`<h3>${esc(name)}</h3><textarea id="hq" placeholder="Describe your idea, budget and goals"></textarea><button class="btn" id="hg">Ask Daisy AI</button><div id="ho" class="card" style="white-space:pre-wrap"></div><button class="btn alt" id="hs" hidden>Save to my projects</button><p id="hm"></p><small>AI suggestions are estimates, not financial advice.</small>`;
   let out='';
   $('#hg').onclick=async()=>{const t=$('#hq').value.trim();if(!t)return;$('#ho').textContent='Thinking...';$('#hs').hidden=true;
    if(!CONFIG.AI_URL){out=(DEMO[tool]||DEMO.ideas)(t);$('#ho').textContent=out;$('#hs').hidden=false;return}
    try{const ac=new AbortController();setTimeout(()=>ac.abort(),25000);
     const r=await fetch(CONFIG.AI_URL,{method:'POST',signal:ac.signal,headers:{'Content-Type':'application/json'},body:JSON.stringify({tool,messages:[{role:'user',content:t}]})});
     const j=await r.json();out=j.reply||'';
     if(out){$('#ho').textContent=out}else{out=(DEMO[tool]||DEMO.ideas)(t);$('#ho').textContent=out}
     $('#hs').hidden=!out}
    catch(err){out=(DEMO[tool]||DEMO.ideas)(t);$('#ho').textContent=out;$('#hs').hidden=false}};
   $('#hs').onclick=async()=>{if(!u)return location.hash='account';
    const r=await sb.from('business_projects').insert({user_id:u.id,title:name+': '+$('#hq').value.slice(0,40),tool,brief:$('#hq').value,budget:{},report:out});
    $('#hm').textContent=r.error?r.error.message:'Saved.'};return}
  const F=['Initial stock','Product sourcing','Shipping','Rent','Equipment','Marketing','Packaging','Other expenses'];
  p.innerHTML='<h3>Startup Budget Planner</h3><input id="bn" placeholder="Project name">'+F.map(f=>`<label>${f} (USD)<input class="bf" type="number" min="0" value="0"></label>`).join('')+'<div class="card"><b>Estimated startup capital: <span id="bt">$0.00</span></b></div><small>Your own estimate – not financial advice.</small><button class="btn" id="bs">Save project</button><button class="btn alt" id="bp">Export as PDF</button><p id="bm"></p>';
  const vals=()=>[...p.querySelectorAll('.bf')].map(x=>+x.value||0);const tot=()=>vals().reduce((a,b)=>a+b,0);
  p.querySelectorAll('.bf').forEach(i=>i.oninput=()=>$('#bt').textContent=usd(tot()));
  $('#bp').onclick=()=>print();
  $('#bs').onclick=async()=>{if(!u)return location.hash='account';const b=Object.fromEntries(F.map((f,i)=>[f,vals()[i]]));
   const r=await sb.from('business_projects').insert({user_id:u.id,title:$('#bn').value||'Startup budget',tool:'budget',brief:'Startup budget',budget:b,report:F.map((f,i)=>`${f}: ${usd(vals()[i])}`).join('\n')+`\nTotal: ${usd(tot())}`});
   $('#bm').textContent=r.error?r.error.message:'Saved.'}})}
};
const IC={"wa": "<svg viewBox=\"0 0 24 24\"><path fill=\"currentColor\" d=\"M12 2a10 10 0 0 0-8.6 15L2 22l5.1-1.3A10 10 0 1 0 12 2zm5.2 14.2c-.2.6-1.300 1.200-1.800 1.200-.5.1-1 .2-3.300-.7-2.800-1.100-4.600-4-4.700-4.200-.1-.2-1.100-1.500-1.100-2.800s.7-2 1-2.300c.2-.3.5-.3.7-.3h.5c.2 0 .4 0 .6.500l.8 2c.1.200.1.300 0 .5l-.4.600-.4.400c-.1.100-.3.300-.1.600.2.300.8 1.300 1.700 2.100 1.200 1 2.100 1.300 2.400 1.500.3.100.5.100.6-.1l.9-1.100c.2-.3.4-.2.600-.1l1.900.9c.3.100.5.200.6.300.1.200.1.800-.1 1.400z\"/></svg>", "wc": "<svg viewBox=\"0 0 24 24\"><path fill=\"currentColor\" d=\"M9 3C5 3 2 5.600 2 9c0 1.900 1 3.600 2.600 4.700L4 16l2.600-1.300c.8.200 1.600.3 2.400.3h.5A5.500 5.500 0 0 1 9.400 13c0-3 2.800-5.400 6.100-5.400h.4C15.300 5 12.400 3 9 3zM6.500 7.200a1 1 0 1 1 0 2 1 1 0 0 1 0-2zm5 0a1 1 0 1 1 0 2 1 1 0 0 1 0-2zM22 13.300c0-2.800-2.700-5-6-5s-6 2.200-6 5 2.700 5 6 5c.7 0 1.400-.1 2-.3L20 19l-.5-1.900c1.500-.9 2.500-2.400 2.500-3.800zm-8-.8a.9.9 0 1 1 0-1.800.9.9 0 0 1 0 1.800zm4 0a.9.9 0 1 1 0-1.800.9.9 0 0 1 0 1.800z\"/></svg>", "ig": "<svg viewBox=\"0 0 24 24\"><path fill=\"currentColor\" d=\"M7 2h10a5 5 0 0 1 5 5v10a5 5 0 0 1-5 5H7a5 5 0 0 1-5-5V7a5 5 0 0 1 5-5zm0 2a3 3 0 0 0-3 3v10a3 3 0 0 0 3 3h10a3 3 0 0 0 3-3V7a3 3 0 0 0-3-3H7zm5 3.500a4.500 4.500 0 1 1 0 9 4.500 4.500 0 0 1 0-9zm0 2a2.500 2.500 0 1 0 0 5 2.500 2.500 0 0 0 0-5zm5.300-3.300a1.100 1.100 0 1 1 0 2.200 1.100 1.100 0 0 1 0-2.200z\"/></svg>", "fb": "<svg viewBox=\"0 0 24 24\"><path fill=\"currentColor\" d=\"M13.500 22v-8.200h2.800l.4-3.300h-3.200V8.400c0-.9.300-1.600 1.600-1.600h1.700V3.900c-.3 0-1.300-.1-2.400-.1-2.400 0-4.100 1.500-4.100 4.200v2.500H7.500v3.300h2.800V22h3.200z\"/></svg>"};
const socials=()=>`<div class="soc">
<a target="_blank" rel="noopener" href="${CONFIG.WHATSAPP}" aria-label="WhatsApp">${IC.wa}<span>WhatsApp</span></a>
<a href="#" id="wc" aria-label="WeChat">${IC.wc}<span>WeChat</span></a>
<a target="_blank" rel="noopener" href="${CONFIG.INSTAGRAM}" aria-label="Instagram">${IC.ig}<span>Instagram</span></a>
<a target="_blank" rel="noopener" href="${CONFIG.FACEBOOK}" aria-label="Facebook">${IC.fb}<span>Facebook</span></a></div>
<p class="wcid"><small>WeChat ID: <b>${esc(CONFIG.WECHAT_ID)}</b> (tap the icon to copy)</small></p>`;
function links(){return `${web('VISIT HOUSE OF DAISY WEBSITE')}<p><a target="_blank" href="${CONFIG.WEBSITE_URL}/privacy">Privacy Policy</a> · <a target="_blank" href="${CONFIG.WEBSITE_URL}/terms">Terms and Conditions</a></p>
${socials()}
<h3>Install on your phone</h3><p><small>Android Chrome: menu ⋮ → Install app. iPhone Safari: Share → Add to Home Screen.</small></p>`}
document.addEventListener('click',async e=>{const w=e.target.closest('#wc');if(w){e.preventDefault();try{await navigator.clipboard.writeText(CONFIG.WECHAT_ID);const l=w.querySelector('span');l.textContent='Copied!';setTimeout(()=>l.textContent='WeChat',2500)}catch{}}});
async function route(){stale=false;const r=(location.hash||'#home').slice(1);const t={rewards:'account',notifs:'account',support:'account',source:'shop',hub:'home'}[r]||r;
 document.querySelectorAll('#tabs a').forEach(a=>a.classList.toggle('on',a.dataset.r===t));
 try{await (routes[r]||routes.home)()}catch(e){console.error(e);v.innerHTML='<p>Something went wrong. Please try again.</p>'}if(!['account','support'].includes(r))v.insertAdjacentHTML('beforeend',`<footer>${web('VISIT HOUSE OF DAISY WEBSITE')}${socials()}</footer>`);scrollTo(0,0)}
addEventListener('hashchange',route);document.querySelectorAll('#tabs a').forEach(a=>a.onclick=()=>location.hash=a.dataset.r);
const sheet=h=>{const s=$('#sheet');s.hidden=false;s.innerHTML='<button id="x" class="btn alt">← Back</button>'+h;$('#x').onclick=()=>s.hidden=true};
const opts=a=>arr(a).map(x=>`<option>${esc(x)}</option>`).join('');
const specs=j=>j&&typeof j==='object'?Object.entries(j).map(([k,x])=>`<li>${esc(k)}: ${esc(typeof x==='object'?JSON.stringify(x):x)}</li>`).join(''):'';
async function place(rowBase,msgEl){const u=await user();if(!u){msgEl.textContent='Please sign in under My Account first.';return}
 let row={...rowBase,user_id:u.id,payment_status:'Awaiting Cash Payment'};let r=await sb.from('orders').insert(row).select().single();
 if(r.error&&/order_number/.test(r.error.message))r=await sb.from('orders').insert({...row,order_number:'HD-'+Date.now().toString(36).toUpperCase()}).select().single();
 msgEl.innerHTML=r.error?esc(r.error.message):`<span class="badge warn">AWAITING CASH PAYMENT</span><br>${esc(CONFIG.PAYMENT_NOTE)}<br><small>Order ${esc(r.data.order_number||'')}. Track it in My Orders.</small>`}
v.addEventListener('click',async e=>{const c=e.target.closest('[data-c]'),p=e.target.closest('[data-p]');
 if(c){const x=(await camps()).find(k=>k.id===c.dataset.c);const open=x.status==='Active'&&(!x.closing_date||new Date(x.closing_date)>new Date());
  sheet(`<h2>${esc(x.title)}</h2>${pics(x).slice(0,3).map(i=>`<img src="${esc(i)}" ${OE} style="width:100%;border-radius:12px;margin:4px 0">`).join('')}<div class="price">${usd(x.final_price_usd)} final landed price (USD)</div>
  <div class="bar"><i style="width:${pct(x)}%"></i></div><small>${x.confirmed_quantity||0} confirmed paid of ${x.target_quantity} · closes ${day(x.closing_date)} · est. arrival ${esc(x.estimated_arrival||'TBC')}</small><p>${esc(x.description||'')}</p><ul>${specs(x.specifications)}</ul>
  ${open?`<select id="sz">${opts(x.sizes)}</select><select id="co">${opts(x.colors)}</select><input id="qt" type="number" min="1" max="${x.max_per_customer||999}" value="1"><button class="btn" id="go">Join campaign</button>`:`<p class="badge warn">Campaign ${esc(x.status)}</p>`}<p id="jm"></p>`);
  if(open)$('#go').onclick=()=>{const n=Math.max(1,+$('#qt').value||1);place({order_type:'group_buy',campaign_id:x.id,item_title:x.title,selected_size:$('#sz').value||null,selected_color:$('#co').value||null,quantity:n,unit_price_usd:x.final_price_usd,total_price_usd:+(x.final_price_usd*n).toFixed(2)},$('#jm'))}}
 if(p){const x=(await prods()).find(k=>k.id===p.dataset.p);
  sheet(`<h2>${esc(x.name)}</h2>${pics(x).slice(0,3).map(i=>`<img src="${esc(i)}" ${OE} style="width:100%;border-radius:12px;margin:4px 0">`).join('')}<span class="badge stock">READY STOCK IN HARARE</span><div class="price">${usd(x.final_price_usd)}</div>
  <p>${x.stock_quantity>0?x.stock_quantity+' available':'Out of stock'}${stale?' (saved data – may be out of date)':''}</p><p>${esc(x.description||'')}</p><ul>${specs(x.specifications)}</ul>
  ${x.stock_quantity>0?`<select id="sz">${opts(x.sizes)}</select><select id="co">${opts(x.colors)}</select><input id="qt" type="number" min="1" max="${x.stock_quantity}" value="1"><button class="btn" id="go">Order</button>`:''}<p id="jm"></p>`);
  if(x.stock_quantity>0)$('#go').onclick=()=>{const n=Math.min(x.stock_quantity,Math.max(1,+$('#qt').value||1));place({order_type:'local_stock',product_id:x.id,item_title:x.name,selected_size:$('#sz').value||null,selected_color:$('#co').value||null,quantity:n,unit_price_usd:x.final_price_usd,total_price_usd:+(x.final_price_usd*n).toFixed(2)},$('#jm'))}}});
function addH(w,h){const d=document.createElement('div');d.className='m '+w;d.innerHTML=h;$('#msgs').append(d);$('#msgs').scrollTop=1e9}
const add=(w,t)=>addH(w,esc(t));
const lnk=(h,t)=>`<a href="${h}" onclick="document.getElementById('chat').hidden=true">${t}</a>`;
async function local(t){const s=t.toLowerCase(),u=await user();
 if(/human|agent|person|whatsapp|complain|call me|contact/.test(s))return `You can reach our team on <a target="_blank" href="${CONFIG.WHATSAPP}">WhatsApp</a>, or use ${lnk('#support','Customer Support')}.`;
 if(/order|track|status|receipt|where is/.test(s)){if(!u)return `Please ${lnk('#account','sign in')} so I can show your orders.`;
  const {data}=await sb.from('orders').select('*').eq('user_id',u.id).order('created_at',{ascending:false}).limit(3);
  if(!data?.length)return 'You have no orders yet.';
  return 'Your latest orders:<br>'+data.map(o=>`#${esc(o.order_number)} – ${esc(o.item_title)}: <b>${o.payment_status==='Awaiting Cash Payment'?'AWAITING CASH PAYMENT':esc(o.tracking_status||o.payment_status)}</b>`).join('<br>')+`<br>${lnk('#orders','See all in My Orders')}`}
 if(/reward|point|loyal/.test(s)){if(!u)return `Please ${lnk('#account','sign in')} to see your Daisy Rewards.`;
  const {data}=await sb.from('rewards_ledger').select('points').eq('user_id',u.id);return `Your Daisy Rewards balance is <b>${(data||[]).reduce((a,x)=>a+x.points,0)} points</b>. ${lnk('#rewards','View rewards')}`}
 if(/group|campaign|bulk|join/.test(s)){const {data}=await sb.from('group_campaigns').select('*').eq('status','Active').order('closing_date').limit(4);
  return data?.length?'Active group buys:<br>'+data.map(c=>`${esc(c.title)} – ${usd(c.final_price_usd)} – ${c.confirmed_quantity||0}/${c.target_quantity} paid, closes ${day(c.closing_date)}`).join('<br>')+`<br>${lnk('#group','Open Group Buying')}`:'There are no active group buys right now.'}
 if(/source|1688|taobao|pinduoduo|custom request/.test(s))return `Use ${lnk('#source','Source for Me')}: add a link or photo, quantity and details. We send a quotation you can see under My Orders.`;
 if(/pay|cash|deposit|ecocash|card/.test(s))return esc(CONFIG.PAYMENT_NOTE);
 if(/ship|deliver|arriv|how long|eta/.test(s))return `Each group buy and order shows its estimated arrival. For full shipping details, visit our <a target="_blank" href="${CONFIG.WEBSITE_URL}">website</a>.`;
 const words=s.split(/\W+/).filter(w=>w.length>2&&!['the','you','have','how','much','what','price','stock','any','for','and','are','your'].includes(w));
 const {data:P}=await sb.from('products').select('*').eq('is_active',true);
 const m=(P||[]).filter(p=>words.some(w=>(p.name+' '+(p.category||'')+' '+(p.description||'')).toLowerCase().includes(w)));
 if(m.length)return 'Ready stock in Harare:<br>'+m.slice(0,5).map(p=>`${esc(p.name)} – ${usd(p.final_price_usd)} – ${p.stock_quantity>0?p.stock_quantity+' in stock':'out of stock'}`).join('<br>')+`<br>${lnk('#shop','Open Shop')}`;
 if(/product|shop|buy|stock|price|harare/.test(s)&&P?.length)return 'Some products in Harare:<br>'+P.slice(0,4).map(p=>`${esc(p.name)} – ${usd(p.final_price_usd)}`).join('<br>')+`<br>${lnk('#shop','Open Shop')}`;
 return `I can help with ${lnk('#group','group buying')}, ${lnk('#shop','products in Harare')}, ${lnk('#source','sourcing')}, payments, order tracking and rewards. For anything else, chat to us on <a target="_blank" href="${CONFIG.WHATSAPP}">WhatsApp</a>.`}
$('#daisyFab').onclick=()=>{$('#chat').hidden=false;if(!$('#msgs').children.length)add('b',"Welcome to House of Daisy! I'm Daisy, your AI shopping assistant. How can I help you?")};
$('#chatClose').onclick=()=>$('#chat').hidden=true;$('#waLink').href=CONFIG.WHATSAPP;
$('#chatForm').onsubmit=async e=>{e.preventDefault();const t=$('#chatIn').value.trim();if(!t)return;$('#chatIn').value='';add('u',t);
 if(!navigator.onLine)return add('b','You are offline. Please reconnect, or use WhatsApp.');
 try{if(CONFIG.AI_URL){
   const ac=new AbortController();setTimeout(()=>ac.abort(),12000);
   const r=await fetch(CONFIG.AI_URL,{method:'POST',signal:ac.signal,headers:{'Content-Type':'application/json'},body:JSON.stringify({tool:'ideas',message:t,messages:[{role:'user',content:t}]})});
   if(r.ok){const j=await r.json();const x=j.reply||j.message||j.content;if(x)return add('b',x)}}
  addH('b',await local(t))}catch(err){console.error(err);addH('b',await local(t))}};
if('serviceWorker'in navigator)navigator.serviceWorker.register('sw.js');
route();
