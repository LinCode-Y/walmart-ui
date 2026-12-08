/* DMC: framework-free local collection workbench. */
"use strict";
const $ = s => document.querySelector(s);
const $$ = s => [...document.querySelectorAll(s)];
const paths = {
 layers:'<path d="m12 3 9 5-9 5-9-5 9-5Z"/><path d="m3 12 9 5 9-5M3 16l9 5 9-5"/>',
 plus:'<path d="M12 5v14M5 12h14"/>', grid:'<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/>',
 hourglass:'<path d="M7 3h10M7 21h10M7 3v4c0 2 5 3 5 5s-5 3-5 5v4M17 3v4c0 2-5 3-5 5s5 3 5 5v4"/><path d="m8 6 4 3 4-3M8 19l4-3 4 3"/>',
 history:'<path d="M3 11a9 9 0 1 1 2.5 7M3 4v7h7M12 7v5l3 2"/>',
 sliders:'<path d="M4 7h7m4 0h5M4 17h3m4 0h9"/><circle cx="13" cy="7" r="2"/><circle cx="9" cy="17" r="2"/>',
 book:'<path d="M12 5v16M12 5C9 3 5 3 3 4v15c3-1 6-1 9 2 3-3 6-3 9-2V4c-2-1-6-1-9 1Z"/>',
 shield:'<path d="m12 3 8 3v6c0 5-8 9-8 9s-8-4-8-9V6l8-3Z"/><path d="m8.5 12 2.5 2.5 4.5-5"/>',
 'arrow-up-right':'<path d="M6 18 18 6M6 6h12v12"/>', globe:'<circle cx="12" cy="12" r="9"/><ellipse cx="12" cy="12" rx="4" ry="9"/><path d="M3 12h18"/>',
 settings:'<path d="m10 3-.6 2.1-2 .9-2-.5-2 3.5 1.5 1.6v2.8L3.4 15l2 3.5 2-.5 2 .9.6 2.1h4l.6-2.1 2-.9 2 .5 2-3.5-1.5-1.6v-2.8l1.5-1.6-2-3.5-2 .5-2-.9L14 3Z"/><circle cx="12" cy="12" r="3"/>',
 box:'<path d="m12 3 9 5v9l-9 5-9-5V8l9-5Zm0 10v9M3 8l9 5 9-5M7.5 5.5l9 5v4"/>',
 storefront:'<path d="M4.5 12v7a1 1 0 0 0 1 1h13a1 1 0 0 0 1-1v-7"/><path d="m3 9 2-5h14l2 5H3Z" fill="currentColor" fill-opacity=".14"/><path d="M3 9v1a2.25 2.25 0 0 0 4.5 0 2.25 2.25 0 0 0 4.5 0 2.25 2.25 0 0 0 4.5 0 2.25 2.25 0 0 0 4.5 0V9"/><path d="M13.5 20v-5.5h3V20"/><rect x="7.5" y="14.5" width="3" height="2.5" rx=".5" fill="currentColor" fill-opacity=".14"/>',
 'check-circle':'<circle cx="12" cy="12" r="9"/><path d="m8 12 3 3 5-6"/>',
 image:'<rect x="3" y="3" width="18" height="18" rx="3"/><circle cx="8" cy="8" r="1.5"/><path d="m21 15-5-5L5 21"/>',
 branch:'<circle cx="6" cy="5" r="2"/><circle cx="18" cy="6" r="2"/><circle cx="6" cy="19" r="2"/><path d="M6 7v10m0-4h5a7 7 0 0 0 7-5"/>',
 folder:'<path d="M3 7a2 2 0 0 1 2-2h5l2 3h7a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2Z"/>',
 pause:'<path d="M8 5v14M16 5v14"/>', stop:'<rect x="6" y="6" width="12" height="12" rx="2"/>',
 'chevron-down':'<path d="m6 9 6 6 6-6"/>', 'chevron-left':'<path d="m15 6-6 6 6 6"/>', 'chevron-right':'<path d="m9 6 6 6-6 6"/>',
 refresh:'<path d="M20 7v5h-5M4 17v-5h5M5.2 7A8 8 0 0 1 20 12M4 12a8 8 0 0 0 14.8 5"/>',
 download:'<path d="M12 3v12m-5-5 5 5 5-5M4 16v4a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-4"/>', search:'<circle cx="10.5" cy="10.5" r="6.5"/><path d="m16 16 5 5"/>',
 sort:'<path d="M8 4v16m-3-3 3 3 3-3M16 20V4m-3 3 3-3 3 3"/>', terminal:'<rect x="3" y="4" width="18" height="16" rx="2"/><path d="m7 9 3 3-3 3m6 0h4"/>',
 check:'<path d="m5 12 4 4L19 6"/>', sparkles:'<path d="m12 3 2.5 6.5L21 12l-6.5 2.5L12 21l-2.5-6.5L3 12l6.5-2.5L12 3ZM20 2v4m-2-2h4"/>',
 x:'<path d="m6 6 12 12M18 6 6 18"/>', list:'<path d="M9 6h11M9 12h11M9 18h11M4 6h.01M4 12h.01M4 18h.01"/>',
 trash:'<path d="M3 6h18M9 6V4h6v2M5 6l1 14h12l1-14M10 10v6M14 10v6"/>',
 link:'<path d="m10 13 4-4M8 15l-1 1a4 4 0 0 1-6-6l5-5a4 4 0 0 1 6 0m0 4 1-1a4 4 0 0 1 6 6l-5 5a4 4 0 0 1-6 0" transform="translate(2 0)"/>',
 upload:'<path d="M12 16V3m-5 5 5-5 5 5M4 16v4a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-4"/>',
 info:'<circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7h.01"/>', play:'<path d="m8 4 12 8-12 8Z"/>',
 star:'<path d="m12 3 2.8 5.7 6.2.9-4.5 4.4 1.1 6.2L12 17.3l-5.6 2.9 1.1-6.2L3 9.6l6.2-.9Z"/>',
 copy:'<rect x="8" y="8" width="12" height="13" rx="2"/><path d="M15 8V4a1 1 0 0 0-1-1H4a1 1 0 0 0-1 1v10a1 1 0 0 0 1 1h4"/>'
};
function icon(name) { return `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${paths[name] || paths.info}</svg>`; }
function icons(root = document) { root.querySelectorAll('[data-icon]').forEach(el => { el.innerHTML = icon(el.dataset.icon); }); }
const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const safeURL = value => { try { const u = new URL(value); return /^(https?):$/.test(u.protocol) ? esc(u.href) : ''; } catch { return ''; } };
const num = value => Number(value).toLocaleString('zh-CN', {maximumFractionDigits: 2});
function stageStats(primary,secondary){
 const count=value=>Math.max(0,Math.trunc(Number(value)||0));
 const figure=value=>{const n=count(value),size=n>=10000000?'huge':n>=1000000?'long':n>=100000?'wide':'';return `<strong class="stage-stat-value ${size}" title="${num(n)}">${num(n)}</strong>`;};
 return `<div class="stage-stat-primary"><span class="stage-stat-label">${esc(primary.label)}</span><div class="stage-stat-figure">${figure(primary.value)}${primary.total==null?'':`<small class="stage-stat-total">共 ${num(count(primary.total))}</small>`}</div></div><div class="stage-stat-secondary">${secondary.map(item=>`<span class="${esc(item.color||'')}"><span class="stage-stat-label">${esc(item.label)}</span>${figure(item.value)}</span>`).join('')}</div>`;
}
const valueText = v => v == null || v === '' ? '—' : typeof v === 'object' ? JSON.stringify(v) : String(v);
const platformName = r => r?.platform==='shein'?'SHEIN':r?.platform==='walmart'?'Walmart':'Amazon';
const rulePlatform = () => ({key:'walmart',name:'沃尔玛',label:'沃尔玛规则'});
function markRuleDialog(id,title,mode){const el=$(id),p=rulePlatform(mode);el.dataset.platform=p.key;el.querySelector('h2').textContent=`${p.name} · ${title}`;return p;}
function updateTaskRuleLabel(){const p=rulePlatform(S.mode),defaults=S.automationDefaultsByPlatform?.[p.key]||(p.key==='amazon'?S.automationDefaults:null),count=defaults?.screening?.rules?.length||0;const el=$('#taskRulePlatform');if(el){el.dataset.platform=p.key;el.innerHTML=`<span class="rule-platform-tag ${p.key}">${p.label}</span><span>${count?`使用已保存的 ${count} 条筛选规则`:'未设置筛选规则'}</span>`;}}
const productId = r => r?.product_id||r?.asin||'';
const dt = value => value ? new Date(value).toLocaleString('zh-CN', {hour12:false}) : '—';
const money = (v, currency = 'USD') => v == null ? '—' : `${currency === 'USD' ? '$' : currency + ' '}${Number(v).toFixed(2)}`;
const activeStatuses = ['queued','running','pausing','paused','stopping'];
const jobLabels = {queued:['等待开始','neutral'],running:['采集中','info'],pausing:['正在暂停','warning'],paused:['已暂停','warning'],stopping:['正在停止','warning'],completed:['已完成','success'],completed_with_errors:['含异常','warning'],cancelled:['已停止','neutral'],blocked:['访问受限','error'],failed:['任务失败','error'],interrupted:['未完成','warning']};
const S = {tasks:[],current:null,rows:[],logs:[],selected:new Set(),page:1,pageSize:10,sort:null,sortDir:1,view:'workspace',tab:'products',mode:'walmart-products',token:'',busy:false,polling:false,version:null,detail:null,detailTab:'overview',connected:false};
function badge(status,task=null) {
 const [label,color]=jobLabels[status]||['暂无任务','neutral'];
 const retryable=task&&(task.retryableCount??task.failed)>0&&['completed_with_errors','failed','blocked','interrupted','cancelled'].includes(status);
 return retryable?`<button type="button" class="badge ${color} retry-badge" data-retry-task="${esc(task.id)}" title="点击重试异常数据，成功结果保留" aria-label="${esc(label)}，点击重试异常数据">${icon('refresh')}<span class="retry-badge-label">${label}</span></button>`:`<span class="badge ${color}"><i></i>${label}</span>`;
}
const retrySubmissions=new Set();
function refreshRetryButtons(){$$('[data-retry-task]').forEach(button=>button.disabled=retrySubmissions.size>0||S.tasks.some(t=>activeStatuses.includes(t.status)));}
async function retryErrors(id){
 if(retrySubmissions.size)return;retrySubmissions.add(id);refreshRetryButtons();
 try{const response=await api(`/api/tasks/${encodeURIComponent(id)}/retry-errors`,{});S.tasks=S.tasks.map(t=>t.id===id?response.task:t);await openTask(id);toast('已开始重试异常数据，成功结果保留。');}
 catch(error){toast(error.message,true);}
 finally{retrySubmissions.delete(id);refreshRetryButtons();}
}
function raiseToasts(){
 const layer=$('#toasts');if(!layer.children.length||!layer.showPopover)return;
 if(layer.matches(':popover-open'))layer.hidePopover();layer.showPopover();
}
function toast(message,error=false){
 const layer=$('#toasts'),el=document.createElement('div');el.className=`toast${error?' error':''}`;
 el.innerHTML=icon(error?'info':'check-circle')+`<span>${esc(message)}</span>`;layer.append(el);raiseToasts();
 setTimeout(()=>{el.remove();if(!layer.children.length&&layer.matches(':popover-open'))layer.hidePopover();},5000);
}
// Keep notices above modal dialogs and image popovers without taking keyboard focus.
document.addEventListener('toggle',event=>{if(event.target!==$('#toasts')&&event.newState==='open')raiseToasts();},true);
new MutationObserver(records=>{if(records.some(record=>record.target instanceof HTMLDialogElement&&record.target.open))raiseToasts();}).observe(document.body,{subtree:true,attributes:true,attributeFilter:['open']});
function alertAt(id, message) { const el = $(id); el.hidden = !message; el.textContent = message || ''; }
async function api(path, body, options = {}) {
 const response = await fetch(path, {...(body === undefined ? {cache:'no-store'} : {method:'POST',headers:{'Content-Type':'application/json','X-DMC-Token':S.token},body:JSON.stringify(body)}),...options});
 const result = await response.json(); if (!response.ok) throw new Error(result.error || `请求失败 (${response.status})`); return result;
}
function connection(ok) { S.connected = ok; $('#connectionAlert').hidden = ok; $('#localConnection').classList.toggle('offline', !ok); $('#localConnection').innerHTML = `<i></i>${ok ? '本地已连接' : '服务断开'}`; }
async function sync(force = false) {
 if (S.polling) return; S.polling = true;
 try {
  const data = await api('/api/state'); connection(true); S.token = data.token; S.tasks = data.tasks; S.sourcingEnvironment=data.sourcingEnvironment; S.automationDefaults=data.automationDefaults;S.automationDefaultsByPlatform=data.automationDefaultsByPlatform;S.categoryAutoPagingSupported=data.categoryAutoPagingSupported===true;S.linkCollectionSupported=data.linkCollectionSupported===true;S.walmartCollectionSupported=data.walmartCollectionSupported===true;S.sheinCollectionSupported=data.sheinCollectionSupported===true;S.sheinListCollectionSupported=data.sheinListCollectionSupported===true;
  $('#navTaskCount').textContent = num(S.tasks.length);$('#appVersion').textContent='Walmart v'+data.version;$('#captionVersion').textContent='v'+data.version;
  const libraryCounts=data.library?.platformCounts;$('#navLibrary').disabled=!libraryCounts;$('#navLibraryCount').textContent=num(data.library?.count||0);window.DMCLibrary?.update(data.library);
  if(S.current&&!S.tasks.some(t=>t.id===S.current))clearCurrentTask();
  if (!S.current && S.tasks.length) {let saved='';try{saved=localStorage.getItem('dmc.currentTask') || '';}catch{}S.current=(S.tasks.find(t=>activeStatuses.includes(t.status)) || S.tasks.find(t=>t.id===saved) || S.tasks[0]).id;}
  if (S.current) {
   const currentId = S.current;
   const detail = await api(`/api/tasks/${currentId}${!force && S.version !== null ? '?version=' + S.version : ''}`);
   if (currentId === S.current && !detail.unchanged) { S.rows = detail.products; S.logs = detail.logs; S.version = detail.task.version; S.task=detail.task; S.screening=detail.screening; S.sourcing=detail.sourcing; renderTask(detail.task); renderRows(); renderLogs(); }
  } else renderTask(null);
  renderHistory();refreshRetryButtons();
  if($('#taskDialog').open)sourceChanged();
  const active = S.tasks.find(t => activeStatuses.includes(t.status));
  $('#newTask').disabled = !!active; $('#newTask').title = active ? '请先完成或停止当前任务' : '';
  window.dispatchEvent(new Event('dmc:updated'));
 } catch (error) { connection(false); if (force) toast('无法连接本地服务，请重新启动 DMC。', true); }
 finally { S.polling = false; }
}
function renderTask(t) {
 $('#logIntro').textContent=t?.mode==='shein'?'SHEIN 列表复用浏览器会话直接请求接口，按实际返回数量采集；商品详情每件间隔 15 秒。浏览器验证码自动处理，失败或需要登录时保留窗口和断点。':'查看会话初始化、商品请求与异常记录。商品详情不自动重试。';
 $('#openSheinBrowser').hidden=t?.mode!=='shein'||!window.dmcShein;
 const retry=t?.retry?.active&&t.retry.total>0;
 const total = (retry?t.retry.total:t?.total) || 0, done = (retry?t.retry.processed:t?.processed) || 0;
 $('#navProductCount').textContent = num(S.rows.length); $('#productTabCount').textContent = num(S.rows.length);
 $('#currentTaskName').textContent = t?.name || '创建你的第一个采集任务'; $('#currentTaskName').title = t?.name || '';
 $('#currentTaskStatus').outerHTML = badge(t?.status,t).replace(/^<(span|button) /,'<$1 id="currentTaskStatus" ');
 $('#historyBadge').hidden = !t?.imported;
 $('#progressText').textContent = `${retry?'重试 ':''}${done} / ${total}`; $('#progressPercent').textContent = `${total ? Math.round(done / total * 100) : 0}%`;
 $('#progressBar').style.width = `${total ? Math.min(100, done / total * 100) : 0}%`;
 const loadingList=!!t?.sheinPagination&&!t.sheinPagination.done&&activeStatuses.includes(t.collectionStatus||t.status);
 $('#progressBar').classList.toggle('list-loading',loadingList);
 if(loadingList){$('#progressText').textContent=`已发现 ${num(t.total)} 件`;$('#progressPercent').textContent=`${num(t.sheinPagination.pages_fetched)} 批`;$('#progressBar').style.width='35%';}
 const active = t && activeStatuses.includes(t.status); $('#pauseTask').hidden = !active; $('#stopTask').hidden = !active;
 const paused = ['pausing','paused'].includes(t?.status);
 $('#pauseTask').innerHTML = icon(paused ? 'play' : 'pause') + (paused ? '继续' : '暂停');
 $('#pauseTask').disabled = t?.status === 'stopping' || t?.status === 'queued'; $('#stopTask').disabled = t?.status === 'stopping';
 $('#exportAll').disabled = S.resultStage==='deep'?!S.screening?.passed:!S.rows.length;
 $('#logLive').textContent = active ? '任务进行中' : '本地记录';
 document.body.classList.toggle('shein-task',t?.mode==='shein');
 $('#exportSheinJSON').hidden=t?.mode!=='walmart';$('#exportSheinJSON').disabled=!S.rows.length;
}
function filteredRows() {
 const q = $('#search').value.trim().toLowerCase(), fulfillment = $('#fulfillmentFilter').value, status = $('#statusFilter').value;
 const screeningFilter=$('#screeningResultFilter').value;
 const nativeFilter=$('#nativeBadgeFilter')?.value||'all';
 const rows = S.rows.filter(r => (nativeFilter==='all'||(r.badges||[]).some(b=>b.key===nativeFilter)) && (S.resultStage!=='deep' || r.status==='OK') && (screeningFilter==='all' || resultState(r).code===screeningFilter) && (!q || [r.title,r.asin,r.brand].some(v => String(v || '').toLowerCase().includes(q))) &&
  (fulfillment === 'all' || (fulfillment === 'unknown' ? !r.fulfillment : r.fulfillment === fulfillment)) && (status === 'all' || (status === 'OK' ? r.status === 'OK' : r.status !== 'OK')));
 if (S.sort) rows.sort((a,b) => a[S.sort] == null ? (b[S.sort] == null ? 0 : 1) : b[S.sort] == null ? -1 : (Number(a[S.sort]) - Number(b[S.sort])) * S.sortDir);
 return rows;
}
function monthlyPurchasesText(row) {if(row?.platform==='walmart'){const texts=(row.purchase_signals||[]).filter(s=>s.kind==='purchases').map(s=>s.text);return texts.length?[...new Set(texts)].join(' · '):row.recent_purchases_text||row.monthly_purchases_text||'—';}return row?.monthly_purchases==null?'—':num(row.monthly_purchases)+(row.monthly_purchases_is_lower_bound?'+':'');}
function monthlyPurchasesLabel(row) {return row?.platform==='walmart'?'购买提示':row?.monthly_purchases_is_proxy?'销量参考（近90天）':'近月购买量';}
function monthlyPurchasesHint(row) {return row?.platform==='walmart'?monthlyPurchasesText(row):row?.monthly_purchases_is_proxy?`${row.monthly_purchases_basis} · 原文 ${row.monthly_purchases_text}`:row?.monthly_purchases_text||'页面未提供';}
function dimensionsText(d) { return d && [d.length_cm,d.width_cm,d.height_cm].every(v => v != null) ? [d.length_cm,d.width_cm,d.height_cm].map(num).join(' × ') : '—'; }
function resultState(r) {
 if(r.status==='UNAVAILABLE')return {code:'skipped',label:'已下架，已跳过',color:'neutral'};
 if(r.status!=='OK')return {code:'error',label:r.status==='INCOMPLETE'?'采集不完整':r.status==='NOT_REQUESTED'?'未采集':'采集异常',color:r.status==='INCOMPLETE'?'warning':'error'};
 const result=S.screening?.results?.[r.asin];
 if(!result)return {code:'pending',label:S.screening?.appliedAt?'待筛选':'已采集',color:'info'};
 return result.passed?{code:'passed',label:'已通过',color:'success'}:{code:'rejected',label:'已筛除',color:'warning'};
}
function renderRows() {
 window.updateWalmartBadgeFilter?.();
 const rows = filteredRows(), pages = Math.max(1,Math.ceil(rows.length / S.pageSize)); S.page = Math.min(S.page,pages);
 const start = (S.page - 1) * S.pageSize, pageRows = rows.slice(start,start + S.pageSize);
 $('#productRows').innerHTML = pageRows.map(r => {
  const img = safeURL(r.image), dims = r.dimensions, packageOnly = dimensionsText(dims) === '—' && dimensionsText(r.package_dimensions) !== '—';
  const d = packageOnly ? r.package_dimensions : dims, wt = r.item_weight_g, pwt = r.package_weight_g;
  const fClass = {WFS:'fba','卖家配送':'fbm','沃尔玛自营':'retail'}[r.fulfillment] || '';
  const fLabel = r.fulfillment === 'Amazon自营' ? '亚马逊自营' : r.fulfillment || '未确认';
  const tableState=r.status==='UNAVAILABLE'?resultState(r):S.resultStage==='deep'?resultState(r):{color:r.status==='OK'?'success':r.status==='INCOMPLETE'?'warning':r.status==='NOT_REQUESTED'?'neutral':'error',label:r.status==='OK'?'采集成功':r.status==='INCOMPLETE'?'采集不完整':r.status==='NOT_REQUESTED'?'未请求':'采集异常'};
  return `<tr class="${S.selected.has(r.asin) ? 'selected' : ''}"><td><input type="checkbox" data-select="${esc(r.asin)}" aria-label="选择 ${esc(r.asin)}" ${S.selected.has(r.asin) ? 'checked' : ''}></td>
   <td><div class="product-cell"><button class="product-thumb" data-detail="${esc(r.asin)}" aria-label="查看 ${esc(r.asin)} 商品详情">${img ? `<img src="${img}" alt="" loading="lazy" referrerpolicy="no-referrer">` : icon('box')}</button><div class="product-copy"><button class="product-title" data-detail="${esc(r.asin)}" title="${esc(r.title || r.asin)}">${esc(r.title || r.asin)}</button><div class="product-meta"><button class="asin-copy" data-copy="${esc(r.asin)}" title="复制 ASIN">${esc(productId(r))}${icon('copy')}</button><span class="meta-separator">·</span><span class="brand-meta" title="${esc(r.brand || '')}">${esc(r.brand || '品牌未提供')}</span></div>${window.walmartBadgeChips?.(r)||''}</div></div></td>
   <td data-label="售价 / 运费"><div class="price-value">${money(r.price,r.currency)}</div><div class="secondary-line">${r.shipping == null ? '运费未提供' : r.shipping === 0 ? '免运费' : '运费 ' + money(r.shipping,r.currency)}</div></td>
   <td data-label="配送方式"><span class="fulfillment-badge ${fClass}">${fLabel}</span><div class="secondary-line">${r.fulfillment === 'WFS' ? 'Walmart 仓储配送' : r.fulfillment === '卖家配送' ? 'SF · 卖家安排发货' : r.fulfillment === '沃尔玛自营' ? 'Walmart 销售并配送' : '页面未确认'}</div></td>
   <td data-label="长 × 宽 × 高（cm）"><div class="dimensions-value" title="${esc(d?.raw || '页面未提供三维尺寸')}">${dimensionsText(d)}</div><div class="secondary-line">${packageOnly ? '包装尺寸' : dimensionsText(d) !== '—' ? '商品尺寸' : '页面未提供'}</div></td>
   <td data-label="重量（g）"><div class="weight-value">${wt != null ? num(wt) : pwt != null ? num(pwt) : '—'}</div><div class="secondary-line">${wt != null ? '商品重量' : pwt != null ? '包装重量' : '页面未提供'}</div></td>
   <td data-label="评分 / 人数"><div class="rating-value">${r.rating != null ? icon('star') + esc(r.rating) : '—'}</div><div class="secondary-line">${r.rating_count != null ? num(r.rating_count) + ' 人评分' : '暂无评分'}</div></td>
   <td data-label="购买提示"><div class="purchase-value" title="${esc(monthlyPurchasesHint(r))}">${monthlyPurchasesText(r)}</div><div class="secondary-line">${r.monthly_purchases==null?(r.recent_purchases_text?'近期购买原生提示':'未提供'):r.monthly_purchases_is_proxy?'近90天参考':'页面购买提示'}</div></td>
   <td data-label="处理状态"><span class="badge ${tableState.color}" title="${esc(r.error || tableState.label)}"><i></i>${tableState.label}</span></td>
   <td class="sticky-action"><button class="text-button" data-detail="${esc(r.asin)}">详情</button></td></tr>`;
 }).join('');
 $('#emptyState').hidden = !!rows.length;
 if (!rows.length) {
  const filtered = !!S.rows.length;
  $('#emptyState h3').textContent = filtered ? '没有符合条件的商品' : '还没有商品数据';
  $('#emptyState p').textContent = filtered ? '试试其他关键词，或清除当前筛选。' : '新建采集任务，或等待当前任务返回商品数据。';
  $('#emptyAction').textContent = filtered ? '清除筛选' : '新建采集任务';
 }
 $('#recordCount').textContent = rows.length ? `共 ${num(rows.length)} 条${rows.length !== S.rows.length ? ` / 全部 ${S.rows.length} 条` : ''}，显示 ${start + 1}–${Math.min(start + S.pageSize,rows.length)}` : `共 0 条${S.rows.length ? ` / 全部 ${S.rows.length} 条` : ''}`;
 $('#previousPage').disabled = S.page <= 1; $('#nextPage').disabled = S.page >= pages;
 const pageList = pages <= 7 ? Array.from({length:pages},(_,i) => i+1) : [...new Set([1,...[S.page-1,S.page,S.page+1].filter(x=>x>1&&x<pages),pages])].sort((a,b)=>a-b);
 let last = 0; $('#pageNumbers').innerHTML = pageList.map(p => {const gap = last && p-last>1 ? '<span class="pagination-ellipsis">…</span>' : ''; last=p; return `${gap}<button class="page-button${p === S.page ? ' current' : ''}" data-page="${p}" aria-label="第 ${p} 页" ${p === S.page ? 'aria-current="page"' : ''}>${p}</button>`;}).join('');
 const selectedPage = pageRows.filter(r=>S.selected.has(r.asin)).length;
 $('#selectPage').checked = !!pageRows.length && selectedPage === pageRows.length; $('#selectPage').indeterminate = selectedPage > 0 && selectedPage < pageRows.length; $('#selectPage').disabled = !pageRows.length;
 $('#selectedLabel').textContent = S.selected.size ? `导出选中 (${S.selected.size})` : '导出选中'; $('#exportSelected').disabled = !S.selected.size;
 $$('.sort-button').forEach(el => { el.classList.toggle('sorted',el.dataset.sort === S.sort); el.title = el.dataset.sort === S.sort ? (S.sortDir > 0 ? '当前升序，点击降序' : '当前降序，点击升序') : '点击升序排列'; });
}
function renderLogs() {
 $('#logList').innerHTML = S.logs.length ? S.logs.map(l=>`<div class="log-row"><time class="log-time">${esc(dt(l.time))}</time><span class="log-level ${esc(l.level)}">${icon(l.level === 'error' ? 'info' : l.level === 'success' ? 'check-circle' : 'terminal')}</span><span>${esc(l.message)}</span><span class="requests">${l.requests != null ? l.requests + ' 次请求' : '记录'}</span></div>`).join('') : '<div class="empty-state"><h3>等待运行日志</h3><p>开始任务后会在这里记录请求和采集状态。</p></div>';
}
const historySelection=new Set();
const historyPaging={page:1,pageSize:10,deleting:false,pending:[]};
function historyTasks() {
 const query=$('#historySearch').value.trim().toLowerCase();
 return S.tasks.filter(t=>!query||[t.name,t.id,t.source,t.zipcode,jobLabels[t.status]?.[0]].some(value=>String(value??'').toLowerCase().includes(query)));
}
function positionHistoryBulkBar(){
 const bar=$('#historyBulkBar');if(bar.hidden||S.view!=='tasks')return;
 const footer=$('#viewTasks .history-pagination').getBoundingClientRect();
 bar.style.bottom=`${Math.max(92,Math.ceil(innerHeight-footer.top+14))}px`;
}
window.addEventListener('resize',positionHistoryBulkBar);
new ResizeObserver(positionHistoryBulkBar).observe($('#viewTasks .history-pagination'));
function updateHistorySelection() {
 const rows=historyTasks();
 const selectedTasks=S.tasks.filter(t=>historySelection.has(t.id)),busy=selectedTasks.some(t=>t.canDelete===false||activeStatuses.includes(t.status));
 $('#historyBulkBar').hidden=S.view!=='tasks'||!historySelection.size;
 positionHistoryBulkBar();
 $('#historyBulkCount').textContent=`已选 ${num(historySelection.size)} 项`;
 $('#historyBulkSelect').disabled=!rows.length||historyPaging.deleting;
 $('#historyBulkClear').disabled=historyPaging.deleting;
 $('#historyDelete').disabled=historyPaging.deleting||busy;
 $('#historyDelete').title=busy?'选中的任务仍在运行，请先停止后再删除':'';
 $('#historyBulkHint').hidden=!busy;
 $$('#taskCards [data-select-task]').forEach(input=>{input.checked=historySelection.has(input.dataset.selectTask);input.closest('.history-task').classList.toggle('selected',input.checked);});
}
function renderHistory() {
 const ids=new Set(S.tasks.map(t=>t.id));for(const id of historySelection)if(!ids.has(id))historySelection.delete(id);
 const rows=historyTasks(),pages=Math.max(1,Math.ceil(rows.length/historyPaging.pageSize));
 historyPaging.page=Math.max(1,Math.min(historyPaging.page,pages));
 const start=(historyPaging.page-1)*historyPaging.pageSize;
 $('#historyPrevious').disabled=historyPaging.page===1;$('#historyNext').disabled=historyPaging.page===pages;
 $('#historyPageNumber').value=historyPaging.page;$('#historyPageNumber').max=pages;
 $('#historyPageTotal').textContent=`/ ${pages} 页`;
 $('#historyPageRange').textContent=rows.length?`第 ${start+1}–${Math.min(start+historyPaging.pageSize,rows.length)} 条，共 ${num(rows.length)} 条`:'共 0 条';
 const key=JSON.stringify([S.tasks,$('#historySearch').value.trim().toLowerCase(),historyPaging.page,historyPaging.pageSize]);
 if(key===S.historyKey){updateHistorySelection();return;}S.historyKey=key;
 $('#taskCards').innerHTML = rows.length ? rows.slice(start,start+historyPaging.pageSize).map(t=>`<article class="surface history-task"><div class="history-task-head"><span class="metric-icon blue">${icon(t.mode === 'category' ? 'folder' : 'list')}</span><div><h3 title="${esc(t.name)}">${esc(t.name)}</h3><small>${dt(t.createdAt)} · ${t.mode==='shein'?'SHEIN · 商品详情':t.mode==='walmart'?'Walmart · 店铺 '+num(t.walmart?.discovered||0):'美国 '+esc(t.zipcode)}${t.imported ? ' · 历史导入' : ''}</small></div>${badge(t.status,t)}<label class="history-task-check"><input type="checkbox" data-select-task="${esc(t.id)}" aria-label="选择任务 ${esc(t.name)}"></label></div><div class="task-card-stats"><span><strong>${num(t.total)}</strong>目标商品</span><span><strong>${num(t.success)}</strong>采集成功</span><span><strong>${num(t.failed)}</strong>采集异常</span><span><strong>${num(t.productRequests)}</strong>商品请求</span></div><div class="task-card-footer"><span title="${esc(t.source)}">${esc(t.stage || '')}${t.error ? ' · ' + esc(t.error) : ''}</span><button class="button secondary compact" data-open-task="${esc(t.id)}">查看结果${icon('chevron-right')}</button></div></article>`).join('') : S.tasks.length?'<section class="surface empty-state"><h3>没有匹配的任务</h3><p>试试其他任务名称、编号或来源链接。</p></section>':'<section class="surface empty-state"><h3>还没有任务记录</h3><p>点击左侧「新建采集任务」开始。</p></section>';
 updateHistorySelection();
}
function navigate(view) {
 if(!['workspace','tasks','library','publishing'].includes(view))return; S.view = view;if(document.getElementById('viewPublishing'))document.getElementById('viewPublishing').hidden=view!=='publishing';if(view==='publishing')window.DMCPublishing?.open();const libraryView=view==='library'; ['workspace','tasks','library'].forEach(v => { $(`#view${v[0].toUpperCase() + v.slice(1)}`).hidden = v==='library'?!libraryView:v!==view; });$$('[data-nav]').forEach(el=>el.classList.toggle('active',el.dataset.nav===view));
 const titles={publishing:'自动刊登',workspace:'采集中心',tasks:'任务记录',library:'商品库'};
 document.title=`${titles[view]} · Walmart`;
 $('#captionPage').textContent=titles[view];
 updateHistorySelection();
 if(libraryView)window.DMCLibrary?.open();
}
async function openTask(id) { S.current=id; try{localStorage.setItem('dmc.currentTask',id);}catch{} S.version=null; S.selected.clear(); S.page=1; resetFilters(); navigate('workspace'); await sync(true); }
function clearCurrentTask(){S.current=null;S.task=null;S.version=null;S.rows=[];S.logs=[];S.screening=null;S.sourcing=null;S.detail=null;S.selected.clear();S.page=1;try{localStorage.removeItem('dmc.currentTask');}catch{}renderTask(null);renderRows();renderLogs();}
function confirmHistoryDelete(){
 const tasks=S.tasks.filter(t=>historySelection.has(t.id));if(!tasks.length)return;
 if(tasks.some(t=>t.canDelete===false||activeStatuses.includes(t.status)))return toast('请先停止选中任务的采集或寻源，再删除。',true);
 historyPaging.pending=tasks.map(t=>t.id);
 $('#historyDeleteTitle').textContent=`删除选中的 ${tasks.length} 个任务？`;
 $('#historyDeleteList').innerHTML=tasks.map(t=>`<li><strong>${esc(t.name)}</strong><small>${esc(t.id)}</small></li>`).join('');
 alertAt('#historyDeleteAlert','');$('#historyDeleteDialog').showModal();
}
async function deleteHistorySelection(){
 if(historyPaging.deleting||!historyPaging.pending.length)return;
 historyPaging.deleting=true;$('#historyConfirmDelete').disabled=true;updateHistorySelection();
 try{
  const result=await api('/api/tasks/delete',{task_ids:historyPaging.pending}),deleted=new Set(result.deleted);
  S.tasks=S.tasks.filter(t=>!deleted.has(t.id));deleted.forEach(id=>historySelection.delete(id));
  if(deleted.has(S.current))clearCurrentTask();
  historyPaging.pending=[];$('#historyDeleteDialog').close();renderHistory();await sync(true);toast(`已删除 ${deleted.size} 个任务。`);
 }catch(error){alertAt('#historyDeleteAlert',error.message);}
 finally{historyPaging.deleting=false;$('#historyConfirmDelete').disabled=false;updateHistorySelection();}
}
function resetFilters() { $('#search').value=''; $('#fulfillmentFilter').value='all'; $('#statusFilter').value='all'; $('#screeningResultFilter').value='all'; S.page=1; }
function parseAsins(text) { return [...new Set((text.toUpperCase().match(/\b[A-Z0-9]{10}\b/g) || []))]; }
function validListingLink(raw){
 if(/\s/.test(raw))return false;
 try{
  const u=new URL(raw),q=u.searchParams,path=u.pathname.replace(/\/$/,'');
  if(u.protocol!=='https:'||!['www.amazon.com','amazon.com'].includes(u.hostname)||u.username||u.password||u.port&&u.port!=='443')return false;
  if(q.getAll('page').length>1||!/^[1-9]\d*$/.test(q.get('page')||'1'))return false;
  if(q.has('node')&&(q.getAll('node').length!==1||!/^\d+$/.test(q.get('node')||'')))return false;
  if(path==='/b')return /^\d+$/.test(q.get('node')||q.get('n')||q.get('bbn')||'')||/(?:^|,)n:\d+(?:,|$)/.test(q.get('rh')||'');
  return (['/s','/gp/search'].includes(path)||/^\/s\/ref=[A-Za-z0-9_=-]+$/.test(path))&&['k','field-keywords','rh','node','n','bbn','me','i'].some(key=>!!q.get(key)?.trim());
 }catch{return false;}
}
function amazonSource(value) {
 const raw=value.trim(),asins=new Set();
 if(validListingLink(raw))return {mode:'category',source:raw,asins:[],valid:true};
 const urls=raw.match(/https?:\/\/[^\s<>]+/gi)||[];
 for(const link of urls){
  if(validListingLink(link))return {mode:'asins',asins:[],valid:false,error:'列表链接请单独填写'};
  try{
   const u=new URL(link),id=u.pathname.match(/\/(?:dp|gp\/product|gp\/aw\/d)\/([a-z0-9]{10})(?:\/|$)/i);
   if(!['https:','http:'].includes(u.protocol)||!['www.amazon.com','amazon.com','smile.amazon.com','m.amazon.com'].includes(u.hostname)||u.username||u.password||u.port||!id)throw new Error();
   asins.add(id[1].toUpperCase());
  }catch{return {mode:'asins',asins:[],valid:false,error:'请填写有效的 Amazon 美国站链接'};}
 }
 for(const asin of parseAsins(raw.replace(/https?:\/\/[^\s<>]+/gi,'')))asins.add(asin);
 const ids=[...asins];
 return {mode:'asins',asins:ids,source:ids.join('\n'),valid:ids.length>0&&ids.length<=10000};
}
function walmartProductInput(raw) {
 const values=raw.trim().split(/[\s,;，；]+/).filter(Boolean),ids=new Set();
 const valid=values.length>0&&values.every(value=>{
  if(/^(?:WM)?\d{1,20}$/i.test(value)){ids.add(value.replace(/^WM/i,''));return true;}
  try{const u=new URL(value),m=u.pathname.match(/^\/ip\/(?:[^/?]+\/)?(\d{1,20})\/?$/);if(u.protocol!=='https:'||!['www.walmart.com','walmart.com'].includes(u.hostname)||u.username||u.password||(u.port&&u.port!=='443')||!m)return false;ids.add(m[1]);return true;}catch{return false;}
 });
 return {valid:valid&&ids.size<=10000,count:ids.size};
}
function sourceChanged() {
 const raw=$('#taskSource').value.trim(),products=S.mode==='walmart-products';let valid=false;
 if(products){const p=walmartProductInput(raw);valid=p.valid;$('#asinCount').textContent=valid?`已识别 ${p.count} 件商品`:'等待有效商品链接或 ID';}
 else{valid=/^\d{1,20}$/.test(raw);if(!valid)try{const u=new URL(raw);valid=u.protocol==='https:'&&['www.walmart.com','walmart.com'].includes(u.hostname)&&!u.username&&!u.password&&(!u.port||u.port==='443')&&/^\/(?:global\/)?seller\/\d{1,20}(?:\/cp\/shopall)?\/?$/.test(u.pathname);}catch{}$('#asinCount').textContent=valid?'店铺格式有效':'等待店铺链接或 ID';}
 $('#sourceHint').textContent=products?'每行一件商品，自动去重；链接指定卖家时保留该报价，其他跟踪参数会移除。':'自动翻页采集店铺商品；可选择继续拓展已返回的跟卖店铺。';
 $('#categoryPaginationOptions').hidden=true;
 $('#startTask').disabled=!valid||S.busy||!S.walmartCollectionSupported;return valid;
}
function setMode(mode) {
 S.mode=mode==='walmart'?'walmart':'walmart-products';$$('.source-tab').forEach(el=>el.classList.toggle('active',el.dataset.mode===S.mode));
 const products=S.mode==='walmart-products';$('#sourceLabel').textContent=products?'Walmart 美国站商品链接或商品 ID':'Walmart 店铺链接或店铺 ID';
 $('#taskSource').placeholder=products?'https://www.walmart.com/ip/20999506827\n1443970311\n每行一件商品，自动去重':'https://www.walmart.com/seller/103278827/cp/shopall\n也可以直接输入店铺 ID：103278827';
 $('#expandWalmartSellers').checked=!products;$('#importAsins').hidden=true;sourceChanged();updateTaskRuleLabel();window.DMCAutomation?.renderSetup();
}
function newTaskDialog() {
 if (S.tasks.some(t=>activeStatuses.includes(t.status))) return toast('已有任务进行中，请先完成或停止当前任务。',true);
 alertAt('#taskAlert',''); sourceChanged();updateTaskRuleLabel(); window.dispatchEvent(new Event('dmc:new-task')); $('#taskDialog').showModal(); $('#taskSource').focus();
}
async function exportResults(selected) {
 if (!S.current) return; const btn=selected ? $('#exportSelected') : $('#exportAll'), previous=btn.innerHTML;
 btn.disabled=true; btn.innerHTML=icon('refresh')+'正在导出';
 try {
  const response=await fetch(`/api/tasks/${S.current}/export${selected ? '?asins=' + encodeURIComponent([...S.selected].join(',')) : S.resultStage==='deep'?'?screening=passed':''}`);
  if (!response.ok) throw new Error((await response.json()).error || '导出失败');
  const blob=await response.blob(), url=URL.createObjectURL(blob), link=document.createElement('a');
  link.href=url; link.download=`Walmart_${S.current}${selected ? '_selected' : S.resultStage==='deep'?'_passed':''}.xlsx`; document.body.append(link); link.click(); link.remove(); setTimeout(()=>URL.revokeObjectURL(url),30000);
  toast(`Excel 已生成，同时保存在本地 exports 文件夹。`);
 } catch(error) { toast(error.message,true); }
 finally {btn.innerHTML=previous; btn.disabled=selected ? !S.selected.size : S.resultStage==='deep'?!S.screening?.passed:!S.rows.length;}
}
function detailItem(label,value,wide=false) {return `<div class="detail-item${wide ? ' wide' : ''}"><dt>${esc(label)}</dt><dd>${esc(valueText(value))}</dd></div>`;}
function optionsText(value) {if(!value || typeof value!=='object')return valueText(value); const labels={size_name:'规格',color_name:'颜色',style_name:'款式',pattern_name:'图案',flavor_name:'口味',item_package_quantity:'包装数量',number_of_items:'数量'}; return Object.entries(value).map(([k,v])=>`${labels[k] || k}：${v}`).join(' · ');}
function detailDimensions(label,d) {
 return `<h3 class="detail-section-title">${label}</h3><dl class="detail-grid">${detailItem('长（cm）',d?.length_cm)}${detailItem('宽（cm）',d?.width_cm)}${detailItem('高（cm）',d?.height_cm)}${detailItem('原始单位',d?.unit)}${detailItem('原文',d?.raw,true)}${detailItem('维度对应依据',d?.axis_basis,true)}</dl>`;
}
function renderDetail() {
 const r=S.detail; if(!r)return;
 if(r.platform==='walmart'&&window.renderWalmartDetail)return window.renderWalmartDetail(r);
 if(r.platform==='shein')return renderSheinDetail(r);
 const tabs=[['overview','基本信息'],['images',`图片 ${r.images?.length||0}`],['variants',`变体 ${r.variants?.length||0}`],['attributes',`完整参数 ${r.attributes?.length||0}`]];
 $('#detailTabs').innerHTML=tabs.map(([key,label])=>`<button class="drawer-tab ${S.detailTab===key ? 'active' : ''}" data-detail-tab="${key}">${label}</button>`).join('');
 $('#detailHeading').textContent=r.asin;
 let html='';
 if(S.detailTab==='overview') {
  const image=(r.images||[])[0] || {}, src=safeURL(image.large || image.hires || image.thumbnail);
  html=`<div class="detail-summary">${src ? `<img src="${src}" data-preview-src="${safeURL(image.hires||image.large||image.thumbnail)}" alt="商品图片" referrerpolicy="no-referrer">` : `<span class="metric-icon blue">${icon('box')}</span>`}<div><h3>${esc(r.title || r.asin)}</h3><p>${esc(r.brand || '品牌未提供')} · <a href="${safeURL(r.url)}" target="_blank" rel="noopener noreferrer">打开 ${platformName(r)} 商品页 ${icon('arrow-up-right')}</a></p></div></div><div class="detail-price">${money(r.price,r.currency)}<span>运费 ${money(r.shipping,r.currency)} · 税前合计 ${money(r.total_before_tax,r.currency)}</span></div>`;
  if(r.error)html+=`<div class="detail-note">${esc(r.status)}：${esc(r.error)}</div>`;
  html+=`<dl class="detail-grid">${detailItem('品牌',r.brand)}${detailItem('制造商',r.manufacturer)}${detailItem('型号',r.model)}${detailItem('材质',r.material)}${detailItem('配送方式',r.fulfillment)}${detailItem('库存 / 可售状态',r.availability)}${detailItem('卖家',r.seller)}${detailItem('发货方',r.ships_from)}${detailItem('商品重量（g）',r.item_weight_g)}${detailItem('包装重量（g）',r.package_weight_g)}${detailItem('评分',r.rating)}${detailItem('评分人数',r.rating_count)}${detailItem('近月购买量',monthlyPurchasesText(r))}${detailItem('近月购买量原文',r.monthly_purchases_text,true)}${detailItem('当前规格',optionsText(r.selected_options),true)}${detailItem('配送地区',r.delivery_location)}${detailItem('采集时间',dt(r.collected_at))}${detailItem('配送信息',r.delivery_text,true)}${detailItem('配送判定依据',r.fulfillment_evidence,true)}</dl>`;
  html+=detailDimensions('商品长宽高',r.dimensions)+detailDimensions('包装长宽高',r.package_dimensions);
  if(r.ranks?.length)html+='<h3 class="detail-section-title">类目排名</h3><ul class="detail-bullets">'+r.ranks.map(x=>`<li>#${esc(x.rank)} · ${esc(x.category)}</li>`).join('')+'</ul>';
  if(r.bullets?.length)html+='<h3 class="detail-section-title">商品要点</h3><ul class="detail-bullets">'+r.bullets.map(x=>`<li>${esc(x)}</li>`).join('')+'</ul>';
  if(r.description)html+=`<h3 class="detail-section-title">商品描述</h3><p class="description-text">${esc(r.description)}</p>`;
  if(r.aplus_text)html+=`<h3 class="detail-section-title">A+ 页面文字</h3><p class="description-text">${esc(r.aplus_text)}</p>`;
  if(r.warnings?.length)html+=`<div class="detail-note">${r.warnings.map(esc).join('<br>')}</div>`;
 } else if(S.detailTab==='images') {
  html=r.images?.length ? `<p class="detail-note">来自商品页面的相册链接。点击图片打开原图。</p><div class="gallery">${r.images.map((i,n)=>`<a href="${safeURL(i.hires||i.large||i.thumbnail)}" target="_blank" rel="noopener noreferrer"><img src="${safeURL(i.large||i.thumbnail||i.hires)}" alt="商品图片 ${n+1}" loading="lazy" referrerpolicy="no-referrer"><span>${n+1} · ${esc(i.variant || '商品图片')}</span></a>`).join('')}</div>` : '<div class="empty-state"><h3>页面没有图片链接</h3></div>';
 } else if(S.detailTab==='variants') {
  html=r.variants?.length ? `<p class="detail-note">仅展示当前详情页已有的变体映射，未额外请求变体价格和库存。</p><table class="detail-table"><thead><tr><th>ASIN</th><th>规格</th><th>标记</th></tr></thead><tbody>${r.variants.map(v=>`<tr class="${v.current?'current':''}"><td><a href="https://www.amazon.com/dp/${encodeURIComponent(v.asin)}?th=1" target="_blank" rel="noopener noreferrer">${esc(v.asin)}</a></td><td>${esc(optionsText(v.options))}</td><td>${v.current?'当前商品':'变体'}</td></tr>`).join('')}</tbody></table>` : '<div class="empty-state"><h3>页面没有变体映射</h3></div>';
 } else {
  const groups=new Map(); for(const a of r.attributes||[]){if(!groups.has(a.group))groups.set(a.group,[]);groups.get(a.group).push(a);}
  html=groups.size ? [...groups].map(([g,list])=>`<section class="attribute-group"><h3>${esc(g||'商品参数')}</h3><dl>${list.map(a=>`<div class="attribute-row"><dt>${esc(a.key)}</dt><dd>${esc(a.value)}</dd></div>`).join('')}</dl></section>`).join('') : '<div class="empty-state"><h3>页面没有完整参数</h3></div>';
 }
 $('#detailBody').innerHTML=html;
}
async function openDetail(asin) {
 $('#detailHeading').textContent=asin; $('#detailTabs').innerHTML=''; $('#detailBody').innerHTML='<p class="detail-note">正在读取本地商品记录…</p>'; $('#detailDialog').showModal();
 try {const r=await api(`/api/tasks/${S.current}/products/${encodeURIComponent(asin)}`); if(!$('#detailDialog').open)return; S.detail=r; S.detailTab='overview'; renderDetail(); $('#detailBody').scrollTop=0;} catch(error){$('#detailBody').innerHTML=`<div class="detail-note">${esc(error.message)}</div>`;}
}
// Dismiss the read-only detail drawer only when a click starts and ends outside it.
(() => {
 const drawer=$('#detailDialog');let outsideStart=false;
 const outside=event=>{const r=drawer.getBoundingClientRect();return event.clientX<r.left||event.clientX>r.right||event.clientY<r.top||event.clientY>r.bottom;};
 drawer.addEventListener('pointerdown',event=>{outsideStart=event.button===0&&event.target===drawer&&outside(event);});
 drawer.addEventListener('pointercancel',()=>{outsideStart=false;});
 drawer.addEventListener('click',event=>{const dismiss=outsideStart&&event.target===drawer&&outside(event);outsideStart=false;if(dismiss)drawer.close();});
 drawer.addEventListener('close',()=>{outsideStart=false;});
})();
// Events use delegation for data refreshed by polling.
document.addEventListener('click',async e=>{
 const retry=e.target.closest('[data-retry-task]');if(retry)return retryErrors(retry.dataset.retryTask);
 const close=e.target.closest('[data-close]'); if(close)return $('#'+close.dataset.close).close();
 const nav=e.target.closest('[data-nav]'); if(nav)return navigate(nav.dataset.nav);
 const detail=e.target.closest('[data-detail]'); if(detail)return openDetail(detail.dataset.detail);
 const copy=e.target.closest('[data-copy]'); if(copy){try {await navigator.clipboard.writeText(copy.dataset.copy);toast('商品编号已复制');}catch{toast('复制失败，请在详情中选中 ASIN 手动复制。',true);}return;}
 const task=e.target.closest('[data-open-task]'); if(task)return openTask(task.dataset.openTask);
 const mode=e.target.closest('[data-mode]'); if(mode)return setMode(mode.dataset.mode);
 const tab=e.target.closest('[data-tab]'); if(tab){S.tab=tab.dataset.tab; $$('.tab').forEach(t=>{t.classList.toggle('active',t===tab);t.setAttribute('aria-selected',String(t===tab));});$('#resultsPane').hidden=S.tab!=='products';$('#logsPane').hidden=S.tab!=='logs';return;}
 const detailTab=e.target.closest('[data-detail-tab]'); if(detailTab){S.detailTab=detailTab.dataset.detailTab;renderDetail();$('#detailBody').scrollTop=0;$('#detailTabs').querySelector(`[data-detail-tab="${S.detailTab}"]`)?.focus({preventScroll:true});return;}
 const page=e.target.closest('[data-page]'); if(page){S.page=Number(page.dataset.page);renderRows();$('#tableScroll').scrollTop=0;return;}
 const sort=e.target.closest('[data-sort]'); if(sort){S.sortDir=S.sort===sort.dataset.sort ? -S.sortDir : 1;S.sort=sort.dataset.sort;S.page=1;renderRows();}
});
$('#newTask').onclick=newTaskDialog; $('#taskHistory').onclick=()=>navigate('tasks');
$('#historySearch').oninput=()=>{historyPaging.page=1;renderHistory();$('#taskCards').scrollTop=0;};
$('#historyPageSize').onchange=e=>{historyPaging.pageSize=Number(e.target.value);historyPaging.page=1;renderHistory();$('#taskCards').scrollTop=0;};
$('#historyPrevious').onclick=()=>{historyPaging.page--;renderHistory();$('#taskCards').scrollTop=0;};
$('#historyNext').onclick=()=>{historyPaging.page++;renderHistory();$('#taskCards').scrollTop=0;};
function jumpHistoryPage(){historyPaging.page=Math.max(1,Math.trunc(Number($('#historyPageNumber').value)||1));renderHistory();$('#taskCards').scrollTop=0;}
$('#historyPageForm').onsubmit=e=>{e.preventDefault();jumpHistoryPage();};$('#historyPageNumber').onchange=jumpHistoryPage;
$('#historyDelete').onclick=confirmHistoryDelete;$('#historyConfirmDelete').onclick=deleteHistorySelection;
$('#historyBulkClear').onclick=()=>{historySelection.clear();updateHistorySelection();};
$('#historyBulkSelect').onclick=()=>{if(historyPaging.deleting)return;historySelection.clear();historyTasks().forEach(t=>historySelection.add(t.id));updateHistorySelection();};
$('#taskCards').onchange=e=>{const input=e.target.closest('[data-select-task]');if(!input)return;input.checked?historySelection.add(input.dataset.selectTask):historySelection.delete(input.dataset.selectTask);updateHistorySelection();};
$('.brand').onclick=e=>{e.preventDefault();navigate('workspace');};
$('#refreshResults').onclick=()=>sync(true); $('#retryConnection').onclick=()=>sync(true);
['#search','#fulfillmentFilter','#statusFilter'].forEach(sel=>$(sel).addEventListener(sel==='#search'?'input':'change',()=>{S.page=1;renderRows();}));
$('#pageSize').onchange=()=>{S.pageSize=Number($('#pageSize').value);S.page=1;renderRows();};
$('#previousPage').onclick=()=>{S.page--;renderRows();$('#tableScroll').scrollTop=0;}; $('#nextPage').onclick=()=>{S.page++;renderRows();$('#tableScroll').scrollTop=0;};
$('#productRows').onchange=e=>{if(e.target.dataset.select){const asin=e.target.dataset.select;e.target.checked?S.selected.add(asin):S.selected.delete(asin);renderRows();}};
$('#selectPage').onchange=e=>{filteredRows().slice((S.page-1)*S.pageSize,S.page*S.pageSize).forEach(r=>e.target.checked?S.selected.add(r.asin):S.selected.delete(r.asin));renderRows();};
$('#emptyAction').onclick=()=>{if(S.rows.length){resetFilters();renderRows();}else newTaskDialog();};
$('#exportAll').onclick=()=>exportResults(false); $('#exportSelected').onclick=()=>exportResults(true);
$('#taskSource').oninput=sourceChanged;
$('#categoryAutoPages').onchange=sourceChanged;
$('#importAsins').onclick=()=>$('#asinFile').click();
$('#asinFile').onchange=async e=>{
 const file=e.target.files[0]; if(!file)return; if(file.size>5*1024*1024){toast('导入文件不能超过 5 MB。',true);e.target.value='';return;}
 try {const bytes=new Uint8Array(await file.arrayBuffer());let binary='';for(let i=0;i<bytes.length;i+=32768)binary+=String.fromCharCode(...bytes.subarray(i,i+32768));const r=await api('/api/import-asins',{filename:file.name,base64:btoa(binary)});if(!r.asins.length)throw new Error('文件中没有识别到有效 ASIN。');const existing=amazonSource($('#taskSource').value);if(existing.mode==='category'||existing.error)throw new Error('请先清空列表链接或无效内容，再导入 ASIN 文件。');$('#taskSource').value=[...existing.asins,...r.asins].filter((v,i,a)=>a.indexOf(v)===i).join('\n');sourceChanged();toast(`已导入 ${r.asins.length} 个 ASIN。`);}catch(error){alertAt('#taskAlert',error.message);}finally{e.target.value='';}
};
$('#taskForm').onsubmit=async e=>{
 e.preventDefault();if(S.busy||!sourceChanged())return; const detected={mode:'walmart',source:$('#taskSource').value,source_type:S.mode==='walmart-products'?'products':'store'}; S.busy=true;sourceChanged();alertAt('#taskAlert','');
 try {const r=await api('/api/tasks',{name:$('#taskNameInput').value,mode:detected.mode,source:detected.source,source_type:detected.source_type,expand_sellers:$('#expandWalmartSellers').checked,zipcode:'10001',delay:0,auto_pages:detected.mode==='category'&&$('#categoryAutoPages').checked,automation:window.DMCAutomation?.taskConfig()});$('#taskDialog').close();$('#taskNameInput').value='';$('#taskSource').value='';await openTask(r.task.id);toast('采集任务已创建。');}catch(error){alertAt('#taskAlert',error.message);}finally{S.busy=false;sourceChanged();}
};
$('#pauseTask').onclick=async()=>{const t=S.tasks.find(t=>t.id===S.current);if(!t)return;$('#pauseTask').disabled=true;try{await api(`/api/tasks/${S.current}/${['paused','pausing'].includes(t.status)?'resume':'pause'}`,{});await sync(true);}catch(error){toast(error.message,true);$('#pauseTask').disabled=false;}};
$('#openSheinBrowser').onclick=async()=>{try{await window.dmcShein.open();}catch(error){toast(error.message||'SHEIN 浏览器打开失败，请重启 DMC 后重试。',true);}};
$('#stopTask').onclick=()=>$('#stopDialog').showModal();
$('#confirmStop').onclick=async()=>{try{await api(`/api/tasks/${S.current}/stop`,{});$('#stopDialog').close();await sync(true);}catch(error){toast(error.message,true);}};
icons(); sync(true); setInterval(()=>sync(),1600);
/* Shared image magnifier. Product data comes from local records, never a new product-page request. */
(() => {
 'use strict';
 const selector='.stage-thumb img,.pipeline-product>img,.flow-product>img,.info-product>img,.product-thumb img,.detail-summary>img,.gallery img,.source-offer-head img,.source-comparison-images img,.info-image-gallery img,.library-image';
 const preview=document.createElement('div');preview.id='imageHoverPreview';preview.className='image-hover-preview';preview.hidden=true;
 preview.setAttribute('popover','manual');preview.setAttribute('role','tooltip');preview.setAttribute('aria-hidden','true');
 const picture=document.createElement('img');picture.className='image-hover-picture';picture.alt='';picture.referrerPolicy='no-referrer';picture.decoding='async';
 const status=document.createElement('span');status.className='image-hover-status';
 const originalPane=document.createElement('div');originalPane.className='image-hover-pane';
 const originalLabel=document.createElement('span');originalLabel.className='image-hover-label';originalLabel.textContent='原商品';
 originalPane.append(originalLabel,picture,status);
 const sourcePane=document.createElement('div');sourcePane.className='image-hover-pane image-hover-source';sourcePane.hidden=true;
 const sourceLabel=document.createElement('span');sourceLabel.className='image-hover-label';sourceLabel.textContent='匹配货源';
 const sourcePicture=document.createElement('img');sourcePicture.className='image-hover-picture';sourcePicture.alt='匹配货源图片';sourcePicture.referrerPolicy='no-referrer';sourcePicture.decoding='async';
 const sourceStatus=document.createElement('span');sourceStatus.className='image-hover-status';sourcePane.append(sourceLabel,sourcePicture,sourceStatus);
 preview.append(originalPane,sourcePane);document.body.append(preview);
 const cache=new Map();let anchor=null,timer=null,sequence=0,lastX=0,lastY=0,identity='',reconcilePending=false;
 function imageURL(value){if(typeof value!=='string'||!value)return '';try{const url=new URL(value,location.href);return ['http:','https:'].includes(url.protocol)?url.href:'';}catch{return '';}}
 function imageTarget(target){return target instanceof Element?target.closest(selector):null;}
 function productASIN(img){
  const picked=img.closest('[data-pick],[data-detail]');
  if(picked)return picked.dataset.pick||picked.dataset.detail;
  if(img.closest('.flow-product,#pipelineInfo .info-product'))return window.DMCPipeline?.focus();
  if(img.closest('.detail-summary'))return S.detail?.asin;
  return null;
 }
 function keyFor(img){const asin=productASIN(img);return asin?`${S.current}/${asin}`:img.currentSrc||img.src;}
 function position(){
  if(!anchor||!anchor.isConnected||!anchor.getClientRects().length){hide();return;}
  const box=anchor.getBoundingClientRect(),gap=14,edge=12;
  const width=Math.min(preview.classList.contains('comparison')?650:320,window.innerWidth-edge*2),height=Math.min(390,window.innerHeight-edge*2);
  let left=box.right+gap;if(left+width>window.innerWidth-edge)left=box.left-width-gap;
  left=Math.max(edge,Math.min(left,window.innerWidth-width-edge));
  const top=Math.max(edge,Math.min(box.top+(box.height-height)/2,window.innerHeight-height-edge));
  Object.assign(preview.style,{width:`${width}px`,height:`${height}px`,left:`${left}px`,top:`${top}px`});
 }
 function hide(){clearTimeout(timer);timer=null;anchor=null;identity='';sequence++;if(preview.matches(':popover-open'))preview.hidePopover();preview.hidden=true;}
 function setPicture(url,fallback,ticket){
  if(ticket!==sequence||!anchor||!url)return;
  preview.classList.add('loading');status.textContent='图片加载中…';status.hidden=false;
  picture.onload=()=>{if(ticket!==sequence)return;preview.classList.remove('loading');status.hidden=true;};
  picture.onerror=()=>{if(ticket!==sequence)return;if(fallback&&url!==fallback){setPicture(fallback,'',ticket);return;}preview.classList.remove('loading');status.hidden=false;status.textContent='图片暂时无法加载';};
  picture.src=url;
  if(picture.complete&&picture.naturalWidth){preview.classList.remove('loading');status.hidden=true;}
 }
 function storedImage(img){
  if(img.dataset.previewSrc)return Promise.resolve(imageURL(img.dataset.previewSrc));
  const gallery=img.closest('.gallery a');if(gallery)return Promise.resolve(imageURL(gallery.href));
  const asin=productASIN(img);if(!asin||!S.current)return Promise.resolve(null);
  const row=S.rows.find(value=>value.asin===asin),key=`${S.current}/${asin}/${row?.request_count||0}/${row?.collected_at||''}`;
  if(cache.has(key))return cache.get(key);
  const task=S.current;
  const pending=api(`/api/tasks/${encodeURIComponent(task)}/products/${encodeURIComponent(asin)}`).then(value=>{
   const saved=value.images?.[0];return imageURL(saved?.hires||saved?.large||saved?.thumbnail||'');
  }).catch(()=>{cache.delete(key);return null;});
  cache.set(key,pending);if(cache.size>160)cache.delete(cache.keys().next().value);return pending;
 }
 function show(img){
  if(!img.isConnected||!img.getClientRects().length)return;
  anchor=img;identity=keyFor(img);const ticket=++sequence;
  const fallback=imageURL(img.currentSrc||img.src);if(!fallback){hide();return;}
  const compare=img.hasAttribute('data-compare-src'),source=imageURL(img.dataset.compareSrc);
  preview.classList.toggle('comparison',compare);sourcePane.hidden=!compare;
  sourcePicture.onload=null;sourcePicture.onerror=null;sourcePicture.removeAttribute('src');sourcePicture.hidden=!source;
  sourceStatus.hidden=false;sourceStatus.textContent=source?'图片加载中…':'暂无货源图片';
  if(compare&&source){
   sourcePicture.onload=()=>{if(ticket===sequence)sourceStatus.hidden=true;};
   sourcePicture.onerror=()=>{if(ticket===sequence){sourceStatus.hidden=false;sourceStatus.textContent='货源图片暂时无法加载';}};
   sourcePicture.src=source;
   if(sourcePicture.complete&&sourcePicture.naturalWidth)sourceStatus.hidden=true;
  }
  preview.hidden=false;position();if(!anchor)return;
  if(!preview.matches(':popover-open'))preview.showPopover();
  setPicture(fallback,'',ticket);
  storedImage(img).then(url=>{if(ticket===sequence&&anchor&&url&&url!==fallback)setPicture(url,fallback,ticket);});
 }
 function schedule(img){
  if(anchor===img)return;hide();anchor=img;identity=keyFor(img);timer=setTimeout(()=>{timer=null;show(img);},90);
 }
 document.addEventListener('pointerover',event=>{if(event.pointerType==='touch')return;const img=imageTarget(event.target);if(img){lastX=event.clientX;lastY=event.clientY;schedule(img);}},true);
 document.addEventListener('pointermove',event=>{lastX=event.clientX;lastY=event.clientY;},true);
 document.addEventListener('pointerout',event=>{if(anchor===event.target&&!anchor.contains(event.relatedTarget))hide();},true);
 document.addEventListener('focusin',event=>{const control=event.target.closest?.('button,a');const img=control?.querySelector(selector);if(img)schedule(img);},true);
 document.addEventListener('focusout',()=>hide(),true);
 document.addEventListener('pointerdown',()=>hide(),true);
 document.addEventListener('scroll',()=>hide(),true);
 document.addEventListener('close',()=>hide(),true);
 document.addEventListener('keydown',event=>{if(event.key==='Escape')hide();},true);
 window.addEventListener('blur',()=>hide());window.addEventListener('resize',()=>{if(anchor&&!preview.hidden)position();});
 new MutationObserver(records=>{
  if(!anchor||reconcilePending||records.every(record=>preview.contains(record.target)))return;
  reconcilePending=true;requestAnimationFrame(()=>{
   reconcilePending=false;if(!anchor)return;
   if(!anchor.isConnected){const replacement=imageTarget(document.elementFromPoint(lastX,lastY));if(replacement&&keyFor(replacement)===identity)anchor=replacement;else{hide();return;}}
   if(!preview.hidden)position();
  });
 }).observe(document.body,{childList:true,subtree:true});
})();
/* Persistent matched-product library. */
(() => {
 const L={platform:'',items:[],page:1,size:20,pages:1,total:0,revision:-1,loading:false,queued:false,selected:new Set(),detail:null,detailASIN:null,searchTimer:null,sourceKey:'',bulkSupported:false,selecting:false,deleting:false,exporting:false,pendingDelete:[]};
 const sourceURL=value=>{if(!value)return '';try{const u=new URL(value,location.href);return ['http:','https:'].includes(u.protocol)?esc(u.href):'';}catch{return '';}};
 const photo=(small,big,cls='',compare)=>sourceURL(small)?`<img class="library-image ${cls}" src="${sourceURL(small)}" data-preview-src="${sourceURL(big||small)}" ${compare!==undefined?`data-compare-src="${sourceURL(compare)}"`:''} alt="" loading="lazy" referrerpolicy="no-referrer">`:`<span class="library-image-empty">${icon('box')}</span>`;
 const yuan=value=>value==null?'—':`¥${num(value)}`;
 const score=value=>value==null?'—':Number(value).toFixed(4);
 const pending=value=>value?.profit_ready?money(value.profit_usd):'<span class="library-pending">待计算</span>';
 const params=()=>({platform:L.platform,source:$('#librarySourceFilter').value,q:$('#librarySearch').value.trim(),task:$('#libraryTaskFilter').value,profit:$('#libraryProfitFilter').value,review:$('#libraryReviewFilter').value,sort:$('#librarySort').value,page:String(L.page),size:String(L.size)});
 const filterKey=()=>JSON.stringify([L.platform,$('#librarySourceFilter').value,$('#librarySearch').value.trim(),$('#libraryTaskFilter').value,$('#libraryProfitFilter').value,$('#libraryReviewFilter').value]);
 function selection(){
  const checked=L.items.filter(row=>L.selected.has(row.asin)).length,all=$('#librarySelectPage');
  all.checked=!!L.items.length&&checked===L.items.length;all.indeterminate=checked>0&&checked<L.items.length;all.disabled=!L.items.length;
  $('#libraryBulkBar').hidden=!L.selected.size;
  if(document.getElementById('libraryPublishSelected')){document.getElementById('libraryPublishSelected').hidden=L.platform==='walmart';document.getElementById('libraryPublishSelected').disabled=!L.selected.size;}
  $('#libraryBulkCount').textContent=`已选 ${num(L.selected.size)} 项`;
  $('#libraryExportSelected').disabled=!L.selected.size||L.deleting||L.exporting||L.selecting;
  $('#libraryDeleteSelected').disabled=!L.selected.size||!L.bulkSupported||L.deleting||L.selecting||L.exporting;
  $('#librarySelectResults').disabled=!L.total||!L.bulkSupported||L.selecting||L.deleting||L.exporting;
  $('#libraryClearSelection').disabled=L.deleting||L.selecting||L.exporting;
  $$('#libraryRows [data-library-select]').forEach(input=>{input.checked=L.selected.has(input.dataset.librarySelect);input.closest('tr').classList.toggle('selected',input.checked);});
 }
 function render(){
  $('#libraryRows').innerHTML=L.items.map(row=>`<tr><td><input type="checkbox" data-library-select="${esc(row.asin)}" aria-label="选择商品 ${esc(row.asin)}"></td><td><div class="library-product-cell"><button type="button" class="library-product-photo" data-library-source="${esc(row.asin)}" aria-label="选择 ${esc(row.asin)} 的货源">${photo(row.image,row.preview_image,'',row.source_image||'')}</button><div><button class="library-product-title" data-library-source="${esc(row.asin)}" title="${esc(row.title||row.asin)}">${esc(row.title||row.asin)}</button><small>${esc(row.asin)}${row.brand?' · '+esc(row.brand):''}</small></div></div></td><td><span class="library-platform ${esc(row.platform)}">${platformName(row)}</span></td><td><span class="badge ${row.has_source===true?'success':row.has_source===false?'warning':row.source_status==='error'||row.source_status==='collection_error'?'error':'neutral'}">${esc(row.source_status_label||'待寻源')}</span></td><td><strong class="library-sale">${money(row.price)}</strong></td><td>${yuan(row.purchase_cny)}${row.purchase_cny==null&&row.source_price?`<small title="货源展示价，采购单价待确认">展示价 ${esc(row.source_price)}</small>`:''}</td><td><span class="library-similarity">${score(row.similarity)}</span><small>${row.manual_selection?'人工选择':`匹配 ${row.matched_count} 个`}</small></td><td><strong class="library-profit ${row.profit_usd<0?'loss':''}">${pending(row)}</strong>${row.profit_ready?`<small>利润率 ${num(row.margin_percent)}%</small>`:''}</td><td><span title="${esc(monthlyPurchasesHint(row))}">${monthlyPurchasesText(row)}</span>${row.monthly_purchases_is_proxy?'<small>近90天参考</small>':''}</td><td><span class="library-origin" title="${esc(row.task_name)}">${esc(row.task_name)}</span></td><td><time class="library-saved-time">${esc(dt(row.updated_at))}</time></td><td><span class="badge ${row.review_status==='approved'?'success':'neutral'}" title="${row.reviewed_at?esc(dt(row.reviewed_at)):'选择货源后点击审核通过'}">${row.review_status==='approved'?'已审核':'待审核'}</span></td><td><button class="text-button" data-library-detail="${esc(row.asin)}">详情</button></td></tr>`).join('');
  $('#libraryEmpty').hidden=!!L.items.length; const headings=$$('.library-table thead th').map(th=>th.textContent.trim()); $$('#libraryRows tr').forEach(tr=>[...tr.cells].forEach((td,i)=>{if(i>1)td.dataset.label=headings[i];}));
  $('#libraryPrevious').disabled=L.page<=1;$('#libraryNext').disabled=L.page>=L.pages;
  $('#libraryPageNumber').value=L.page;$('#libraryPageNumber').max=L.pages;$('#libraryPageTotal').textContent=`/ ${L.pages} 页`;
  const start=(L.page-1)*L.size;$('#libraryPageRange').textContent=L.total?`第 ${start+1}–${Math.min(start+L.size,L.total)} 条，共 ${num(L.total)} 条`:'共 0 条';selection();
 }
 async function load({background=false}={}){
  const requested=params(),key=JSON.stringify(requested);
  if(L.loading){if(background)return;L.queued=true;if(key!==L.requestKey)L.controller.abort();return;}
  L.loading=true;L.requestKey=key;L.controller=new AbortController();
  $('#libraryRows').setAttribute('aria-busy','true');
  $('#libraryPageNumber').value=L.page;$('#libraryPageRange').textContent=`正在加载第 ${L.page} 页…`;
  try{
   const value=await api('/api/library?'+new URLSearchParams({...requested,selected:[...L.selected].join(',')}),undefined,{signal:L.controller.signal});
   if(JSON.stringify(params())!==key){L.queued=true;return;}
   if(!value.platformFilterSupported)throw new Error('请重启软件以加载平台分类功能');
   L.items=value.items;L.page=value.page;L.pages=value.pages;L.size=value.pageSize;L.total=value.total;L.revision=value.revision;
   for(const asin of value.unavailable_selected||[])L.selected.delete(asin);
   L.bulkSupported=value.bulkActionsSupported===true;
   $('#libraryReviewFilter').disabled=value.reviewFilterSupported!==true;
   const sourceKey=JSON.stringify(value.sources);
   if(sourceKey!==L.sourceKey){
    L.sourceKey=sourceKey;const selected=$('#libraryTaskFilter').value;
    $('#libraryTaskFilter').innerHTML='<option value="">全部来源任务</option>'+value.sources.map(source=>`<option value="${esc(source.task_id)}">${esc(source.task_name)}</option>`).join('')+(selected&&!value.sources.some(source=>source.task_id===selected)?`<option value="${esc(selected)}">原来源任务</option>`:'');
    $('#libraryTaskFilter').value=selected;
   }
   alertAt('#libraryError','');render();
  }catch(error){if(error.name!=='AbortError'){alertAt('#libraryError','商品库读取失败：'+error.message);$('#libraryPageRange').textContent='加载失败，请重试';}}
  finally{L.loading=false;if(L.queued){L.queued=false;load();}else $('#libraryRows').removeAttribute('aria-busy');}
 }
 function change(){L.page=1;$('#libraryScroll').scrollTop=0;load();}
 async function openDetail(asin){
  L.detailASIN=asin;S.detail=null;$('#detailHeading').textContent=asin;$('#detailTabs').innerHTML='';$('#detailBody').innerHTML='<div class="board-empty">正在读取完整商品信息…</div>';
  if(!$('#detailDialog').open)$('#detailDialog').showModal();
  try{
   const value=await api('/api/library/'+encodeURIComponent(asin));if(L.detailASIN!==asin||!$('#detailDialog').open)return;
   S.detail=value.product;S.detailTab='overview';renderDetail();
  }catch(error){if(L.detailASIN===asin)$('#detailBody').innerHTML=`<div class="board-empty">${esc(error.message)}</div>`;}
 }
 async function exportItems(){
  if(!L.selected.size||L.exporting||L.deleting||L.selecting)return;
  const button=$('#libraryExportSelected'),previous=button.innerHTML;L.exporting=true;selection();button.innerHTML=icon('refresh')+'正在导出';
  try{
   const query=new URLSearchParams(params());query.set('ids',[...L.selected].join(','));
   const response=await fetch('/api/library/export?'+query);if(!response.ok)throw new Error((await response.json()).error||'导出失败');
   const blob=await response.blob(),url=URL.createObjectURL(blob),link=document.createElement('a');link.href=url;link.download='DMC_'+'商品筛选'+'_'+new Date().toLocaleString('sv-SE',{timeZone:'Asia/Shanghai'}).replace(/\D/g,'')+'.xlsx';document.body.append(link);link.click();link.remove();setTimeout(()=>URL.revokeObjectURL(url),30000);toast('商品及匹配货源已导出 Excel，同时保存在本机。');
  }catch(error){toast(error.message,true);}finally{L.exporting=false;button.innerHTML=previous;selection();}
 }
 async function selectResults(){
  if(!L.bulkSupported||L.selecting||L.deleting||L.exporting)return;
  const key=filterKey(),button=$('#librarySelectResults');L.selecting=true;button.textContent='正在全选…';selection();
  try{const value=await api('/api/library/selection?'+new URLSearchParams(params()));if(filterKey()!==key)return;L.selected=new Set(value.asins);selection();}
  catch(error){toast(error.message,true);}finally{L.selecting=false;button.textContent='全选结果';selection();}
 }
 function reviewSequence(){
  const sequence={options:{...params(),review:'pending',source:params().source==='all'?'found':params().source},ordered:[],ready:null};
  sequence.ready=api('/api/library/selection?'+new URLSearchParams(sequence.options)).then(value=>{sequence.ordered=value.asins;}).catch(()=>{});
  return sequence;
 }
 async function nextPending(sequence,asin){
  sequence=sequence||reviewSequence();await sequence.ready;
  const value=await api('/api/library/selection?'+new URLSearchParams(sequence.options)),pending=new Set(value.asins),known=new Set(sequence.ordered);
  sequence.ordered.push(...value.asins.filter(id=>!known.has(id)));
  const index=sequence.ordered.indexOf(asin),ordered=index>=0?[...sequence.ordered.slice(index+1),...sequence.ordered.slice(0,index)]:sequence.ordered;
  return ordered.find(id=>id!==asin&&pending.has(id))||null;
 }
 function confirmDelete(){
  if(!L.selected.size||L.deleting||!L.bulkSupported)return;
  L.pendingDelete=[...L.selected];$('#libraryBulkDeleteTitle').textContent=`删除选中的 ${num(L.pendingDelete.length)} 件商品？`;
  alertAt('#libraryBulkDeleteAlert','');$('#libraryBulkDeleteDialog').showModal();
 }
 async function deleteSelected(){
  if(L.deleting||!L.pendingDelete.length)return;
  L.deleting=true;$('#libraryConfirmBulkDelete').disabled=true;selection();alertAt('#libraryBulkDeleteAlert','');
  try{const value=await api('/api/library/delete',{asins:L.pendingDelete});value.deleted.forEach(asin=>L.selected.delete(asin));L.pendingDelete=[];$('#libraryBulkDeleteDialog').close();await load();await sync(true);toast(`已删除 ${num(value.count)} 件商品。`);}
  catch(error){alertAt('#libraryBulkDeleteAlert',error.message);}finally{L.deleting=false;$('#libraryConfirmBulkDelete').disabled=false;selection();}
 }
 $('#librarySearch').oninput=()=>{clearTimeout(L.searchTimer);L.searchTimer=setTimeout(change,180);};
 ['#libraryTaskFilter','#libraryProfitFilter','#libraryReviewFilter','#librarySourceFilter','#librarySort'].forEach(id=>$(id).onchange=change);
 $('#libraryPageSize').onchange=event=>{L.size=Number(event.target.value);change();};
 $('#libraryPrevious').onclick=()=>{L.page=Math.max(1,L.page-1);$('#libraryScroll').scrollTop=0;load();};$('#libraryNext').onclick=()=>{L.page=Math.min(L.pages,L.page+1);$('#libraryScroll').scrollTop=0;load();};
 function jump(){L.page=Math.max(1,Math.trunc(Number($('#libraryPageNumber').value)||1));$('#libraryScroll').scrollTop=0;load();}
 $('#libraryPageForm').onsubmit=event=>{event.preventDefault();jump();};$('#libraryPageNumber').onchange=jump;
 $('#librarySelectPage').onchange=event=>{L.items.forEach(row=>event.target.checked?L.selected.add(row.asin):L.selected.delete(row.asin));selection();};
 $('#libraryRows').onchange=event=>{const input=event.target.closest('[data-library-select]');if(!input)return;input.checked?L.selected.add(input.dataset.librarySelect):L.selected.delete(input.dataset.librarySelect);selection();};
 $('#libraryClearSelection').onclick=()=>{L.selected.clear();selection();};
 document.addEventListener('click',event=>{const button=event.target.closest('[data-library-detail]');if(button)openDetail(button.dataset.libraryDetail);});
 $('#libraryExportSelected').onclick=exportItems;$('#librarySelectResults').onclick=selectResults;
 $('#libraryDeleteSelected').onclick=confirmDelete;$('#libraryConfirmBulkDelete').onclick=deleteSelected;
 window.DMCLibrary={
  reviewSequence,nextPending,
  selectedForPublishing:()=>L.platform==='walmart'?[]:[...L.selected],
  publicationChanged:asins=>{for(const asin of asins)L.selected.delete(asin);L.revision=-1;selection();},
  changed:async()=>{await load();},
  remove:async asin=>{await api(`/api/library/${encodeURIComponent(asin)}/delete`,{});L.selected.delete(asin);await load();await sync(true);},
  open:()=>{const platform='walmart';
   if(L.platform!==platform){clearTimeout(L.searchTimer);L.platform=platform;L.items=[];L.page=1;L.pages=1;L.total=0;L.revision=-1;L.selected.clear();L.sourceKey='';$('#librarySearch').value='';$('#libraryTaskFilter').innerHTML='<option value="">全部来源任务</option>';$('#libraryProfitFilter').value='all';$('#libraryReviewFilter').value='all';$('#librarySort').value='updated';$('#libraryScroll').scrollTop=0;render();alertAt('#libraryError','');}
   $('#librarySearch').placeholder='搜索商品名称、商品 ID、品牌';$('#librarySearch').setAttribute('aria-label','搜索商品库');load();
  },update:meta=>{if(meta&&S.view==='library'&&meta.revision!==L.revision)load({background:true});}
 };
})();

function sheinVariantPrice(product,sku){
 const variant=(product.variants||[]).find(row=>row.sku===sku);
 return variant?.price_basis==='SKU 规格售价'&&typeof variant.price==='number'&&Number.isFinite(variant.price)&&variant.price>0?money(variant.price,variant.currency):'未采集';
}

function renderSheinDetail(r){
 const d=r.shein||{},store=d.store||{},fulfillment=d.fulfillment||{};
 const tabs=[['overview','商品与店铺'],['images',`图片 ${r.images?.length||0}`],['variants',`SKU ${d.sku_details?.length||0}`],['attributes','完整数据']];
 $('#detailHeading').textContent=`SHEIN ${r.product_id}`;
 $('#detailTabs').innerHTML=tabs.map(([key,label])=>`<button class="drawer-tab ${S.detailTab===key?'active':''}" data-detail-tab="${key}">${label}</button>`).join('');
 let html='';
 if(S.detailTab==='overview'){
  html=`<h3>${esc(r.title||r.product_id)}</h3><p><a href="${safeURL(r.url)}" target="_blank" rel="noopener noreferrer">打开 SHEIN 商品页</a></p><div class="detail-price">${money(r.price,r.currency)}</div><dl class="detail-grid">`;
  html+=detailItem('商品编号',r.product_id)+detailItem('货号',r.goods_sn)+detailItem('店铺名称',store.store_name)+detailItem('店铺 ID',store.store_code)+detailItem('页面显示的店铺商品数',store.product_count)+detailItem('店铺资料来源','商品详情页；未访问店铺主页');
  html+=`<div class="detail-item wide"><dt>店铺主页</dt><dd>${store.store_url?`<a href="${safeURL(store.store_url)}" target="_blank" rel="noopener noreferrer">打开店铺主页</a>`:'—'}</dd></div>`;
  html+=detailItem('商品评分',d.rating?.value)+detailItem('评论数（实际）',d.rating?.review_count)+detailItem('评论数（页面显示）',d.rating?.review_count_display)+detailItem('店铺评分',store.rating)+detailItem('店铺粉丝数',store.followers)+detailItem('销售方',fulfillment.sold_by)+detailItem('发货方',fulfillment.ships_from);
  html+=detailItem(monthlyPurchasesLabel(r),monthlyPurchasesText(r))+detailItem('销量原文',r.monthly_purchases_text)+detailItem('销量口径',r.monthly_purchases_basis,true);
  html+=(d.attributes||[]).map(x=>detailItem(x.name,x.value)).join('');
  html+=detailItem('页面库存',r.reported_stock)+detailItem('配送方式',(fulfillment.shipping_methods||[]).map(x=>x.name).join(' / '))+detailItem('运费提示',fulfillment.shipping_fee_display)+detailItem('预计送达时间',fulfillment.estimated_delivery)+detailItem('实际发货地',fulfillment.origin_location)+detailItem('采集时间',dt(r.collected_at))+'</dl>';
  if(fulfillment.shipping_methods?.length)html+=`<h3 class="detail-section-title">配送方式与运费条件</h3><table class="detail-table"><thead><tr><th>配送方式</th><th>运费规则</th><th>预计送达</th></tr></thead><tbody>${fulfillment.shipping_methods.map(x=>`<tr><td>${esc(x.name)}</td><td>${(x.fee_rules||[]).map(esc).join('<br>')}</td><td>${esc(x.estimated_delivery||'—')}</td></tr>`).join('')}</tbody></table><p class="detail-note">报价采用接口返回的默认目的地：${esc(fulfillment.destination_context?.returned_country||'未返回')}，未指定或确认邮编。仅保留评分与评论数，不采集评论正文。</p>`;
  if(r.error)html+=`<p class="detail-note">${esc(r.error)}</p>`;
  html+=`<p class="detail-note">${(r.warnings||[]).map(esc).join('<br>')}</p>`;
 }else if(S.detailTab==='images'){
  html=`<div class="gallery">${(r.images||[]).map((i,n)=>`<a href="${safeURL(i.hires)}" target="_blank" rel="noopener noreferrer"><img src="${safeURL(i.large)}" alt="商品图片 ${n+1}" loading="lazy" referrerpolicy="no-referrer"></a>`).join('')}</div>`;
 }else if(S.detailTab==='variants'){
  html=`<p class="detail-note">规格售价为采集时该 SKU 的美元报价；未取得时显示“未采集”，不使用页面起售价代替。库存未核验实际可购买数量。</p><table class="detail-table"><thead><tr><th>SKU</th><th>规格</th><th>规格售价（USD）</th><th>页面库存</th></tr></thead><tbody>${(d.sku_details||[]).map(v=>`<tr><td>${esc(v.sku)}</td><td>${esc((v.attributes||[]).map(x=>`${x.attr_name}: ${x.attr_value_name}`).join(' · '))}</td><td>${sheinVariantPrice(r,v.sku)}</td><td>${esc(valueText(v.reported_stock))}</td></tr>`).join('')}</tbody></table>`;
 }else{
  html=`<p class="detail-note">实际取得的商品业务数据；未返回字段为 null。</p><pre class="shein-json">${esc(JSON.stringify({data:d,meta:r.acquisition},null,2))}</pre>`;
 }
 $('#detailBody').innerHTML=html;
}
$('#exportSheinJSON').onclick=async()=>{
 if(!S.current)return;try{
  const response=await fetch(`/api/tasks/${S.current}/export-json`);if(!response.ok)throw Error((await response.json()).error||'导出失败');
  const url=URL.createObjectURL(await response.blob()),a=document.createElement('a');a.href=url;a.download=`Walmart_${S.current}_walmart.json`;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),30000);toast('沃尔玛完整 JSON 已导出。');
 }catch(error){toast(error.message,true);}
};
