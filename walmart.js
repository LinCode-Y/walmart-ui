/* Walmart storefront discovery is rendered from the persisted crawl graph. */
(() => {
 const board=$('.stage-grid');
 const card=document.createElement('article');card.id='storeStage';card.className='stage-card surface';card.hidden=true;
 card.innerHTML='<header><div><span class="stage-number">2</span><h2>采集店铺</h2></div><span class="badge neutral" id="storeStageStatus">等待任务</span></header><div class="stage-stats" id="storeStageStats"></div><div class="store-preview" id="storeStageGallery"></div><div class="store-discovery-note" id="storeDiscoveryNote"></div><div class="stage-live-progress"><div class="stage-progress-track"><i id="storeProgress"></i></div></div><footer><button class="button secondary compact" id="storeStageDetails">查看详情</button></footer>';
 $('#deepStage').before(card);
 const dialog=document.createElement('dialog');dialog.id='storesDialog';dialog.className='ui-dialog stores-dialog';
 dialog.innerHTML=`<header class="dialog-header"><span class="metric-icon blue">${icon('globe')}</span><div><h2>已发现店铺</h2><p>从商品销售报价发现店铺，自动去重并继续采集。</p></div><button class="icon-button dialog-close" data-close="storesDialog" aria-label="关闭店铺信息">${icon('x')}</button></header><div class="stores-tools"><label class="search-field">${icon('search')}<input id="storeSearch" placeholder="搜索店铺名称或 ID"></label><select id="storeStatusFilter"><option value="all">全部店铺</option><option value="pending">待采集</option><option value="running">采集中</option><option value="completed">已完成</option><option value="error">异常</option></select><button class="button secondary compact" id="exportStores">${icon('download')}导出店铺</button></div><div class="stores-summary" id="storeSummary"></div><div class="stores-scroll"><table class="stores-table"><thead><tr><th>店铺信息</th><th>评分 / 评价</th><th>商品 / 页数</th><th>来源商品</th><th>状态</th></tr></thead><tbody id="storeRows"></tbody></table></div>`;
 document.body.append(dialog);
 const resume=document.createElement('button');resume.id='continueWalmart';resume.className='button secondary compact';resume.hidden=true;resume.textContent='继续采集';$('#taskConfig').before(resume);
 let stores=[],task=null,version=null,pending=false;
 const label={pending:['待采集','neutral'],running:['采集中','info'],completed:['已完成','success'],error:['异常','error'],observed:['仅记录','neutral']};
 function drawStores(){
  const q=$('#storeSearch').value.trim().toLowerCase(),filter=$('#storeStatusFilter').value;
  const rows=stores.filter(s=>(!q||[s.id,s.name,s.legal_name,s.country].some(v=>String(v||'').toLowerCase().includes(q)))&&(filter==='all'||s.state===filter));
  $('#storeRows').innerHTML=rows.map(s=>`<tr><td><a href="${safeURL(s.url)}" target="_blank" rel="noopener noreferrer">${esc(s.name)}</a><small>${esc(s.id)}${s.country?' · '+esc(s.country):''}</small>${s.address?`<small>${esc(s.address)}</small>`:''}${s.email?`<small>${esc(s.email)}</small>`:''}${s.phone?`<small>${esc(s.phone)}</small>`:''}</td><td>${esc(valueText(s.rating))}<small>${s.review_count==null?'—':num(s.review_count)} 条评价</small></td><td>${num(s.product_ids?.length||0)}${s.product_count!=null?' / '+num(s.product_count):''}<small>${num(s.pages||0)} 页</small></td><td>${esc(s.discovered_from?.replace(/^WM/,'')||'输入店铺')}<small>第 ${num(s.depth||0)} 层</small></td><td><span class="badge ${label[s.state]?.[1]||'neutral'}">${label[s.state]?.[0]||esc(s.state)}</span>${s.error?`<small class="store-error">${esc(s.error)}</small>`:''}</td></tr>`).join('')||'<tr><td colspan="5" class="board-empty">没有匹配的店铺</td></tr>';
  $('#storeSummary').textContent=`已发现 ${stores.length} 家店铺 · 当前显示 ${rows.length} 家`;
 }
 async function loadStores(){
  if(!S.current||S.task?.mode!=='walmart'||pending)return;pending=true;const id=S.current;
  try{const value=await api(`/api/tasks/${id}/stores`);if(S.current!==id)return;stores=value.stores||[];task=id;version=S.version;drawPreview();if(dialog.open)drawStores();}catch(error){if(dialog.open)toast(error.message,true);}finally{pending=false;}
 }
 function drawPreview(){
  window.DMCPipeline.stageMedia('#storeStageGallery',stores.slice(0,2).map(s=>({key:s.id,html:`<button class="store-preview-item" data-open-store-preview title="${esc(s.name)}" aria-label="查看店铺 ${esc(s.name)}"><span class="store-avatar">${icon('storefront')}</span><div><strong>${esc(s.name)}</strong><small>${esc(s.id)}</small></div><span class="store-state-dot ${label[s.state]?.[1]||'neutral'}" title="${label[s.state]?.[0]||''}"></span></button>`})),'暂无店铺',stores.length);
 }
 function render(){
  const t=S.task,on=t?.mode==='walmart',c=t?.walmart||{};board.classList.toggle('walmart-flow',on);card.hidden=!on;resume.hidden=!t?.canContinue;
  $('#basicStage h2').textContent=on?'采集商品':'采集数据';$('#deepStage .stage-number').textContent=on?'3':'2';$('#sourceStage .stage-number').textContent=on?'4':'3';
  if(!on){if(dialog.open)dialog.close();return;}
  if(task!==S.current){stores=[];drawPreview();}
  card.classList.toggle('finished',c.pending===0&&c.processed>0);const active=activeStatuses.includes(t.collectionStatus||t.status),paused=['paused','pausing','stopping'].includes(t.status);
  card.classList.toggle('stage-running',active&&!paused&&c.pending>0);
  $('#storeStageStatus').textContent=paused?'已暂停':active?'循环发现中':c.failed?'含异常':'已完成';$('#storeStageStatus').className='badge '+(paused||c.failed?'warning':active?'info':'success');
  $('#storeStageStats').innerHTML=stageStats({label:'已发现店铺',value:c.discovered},[{label:'完成',value:c.processed,color:'good'},{label:'待采集',value:c.pending},{label:'异常',value:c.failed,color:'bad'}]);
  $('#storeProgress').style.width=`${c.discovered?Math.round(c.processed/c.discovered*100):0}%`;
  $('#storeDiscoveryNote').textContent=c.partial_seller_products?`${num(c.partial_seller_products)} 件商品仅展示部分卖家报价`:'店铺 ID 与商品 ID 自动去重';
  $('#storeDiscoveryNote').title=`店铺去重 ${num(c.duplicates_stores||0)} 次，商品去重 ${num(c.duplicates_products||0)} 次。队列扩展时总数会增加。`;
  if(task!==S.current||version!==S.version)loadStores();
 }
 $('#storeStageDetails').onclick=()=>{drawStores();dialog.showModal();loadStores();};
 $('#storeStageGallery').addEventListener('click',event=>{if(event.target.closest('[data-open-store-preview]'))$('#storeStageDetails').click();});
 $('#storeSearch').oninput=drawStores;$('#storeStatusFilter').onchange=drawStores;
 $('#exportStores').onclick=()=>{const a=document.createElement('a');a.href=`/api/tasks/${S.current}/stores-export`;a.download='DMC_沃尔玛店铺.xlsx';a.click();};
 resume.onclick=async()=>{resume.disabled=true;try{await api(`/api/tasks/${S.current}/continue-walmart`,{});await sync(true);toast('已从断点继续，已采集的商品不会重复请求。');}catch(e){toast(e.message,true);}finally{resume.disabled=false;}};
 dialog.addEventListener('click',e=>{if(e.target!==dialog)return;const r=dialog.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dialog.close();});
 window.addEventListener('dmc:updated',render);render();
})();
