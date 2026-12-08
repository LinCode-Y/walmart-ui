/* Existing ImageSourcing integration, similarity rules and purchase-cost profits. */
(() => {
 const Q={tab:'product',key:null,detail:null,selected:null,dirty:false,loading:false,detailKey:null,context:null,request:0,previewTicket:0,previewTimer:null,saving:false,reviewSequence:null};
 const source=()=>S.sourcing||{config:{min_similarity:.8,exchange_rate:null,freight_per_g:null,weight_basis:'item'},items:{},eligible:0,processed:0,matched:0,unmatched:0,errors:0,profit_ready:0,search_requests:0};
 const focus=()=>window.DMCPipeline?.focus();
 const row=()=>S.rows.find(r=>r.asin===focus());
 const item=()=>source().items?.[focus()];
 const eligible=()=>!!S.screening?.results?.[focus()]?.passed;
 const running=()=>['queued','running','paused','stopping'].includes(source().batch?.status);
 const score=value=>typeof value==='number'?value.toFixed(4):'未评分';
 const yuan=value=>value==null?'—':`¥${num(value)}`;
 const badgeHTML=(text,color)=>`<span class="badge ${color}">${esc(text)}</span>`;
 const outcome=value=>!value?{label:'待寻源',color:'neutral'}:value.status==='found'?{label:'有货源',color:'success'}:value.status==='unmatched'?{label:'无匹配',color:'warning'}:value.status==='error'?{label:'寻源异常',color:'error'}:value.status==='running'?{label:'寻源中',color:'info'}:{label:'待寻源',color:'neutral'};
 function cachedImage(offer,asin){return offer.cached_image?esc(offer.cached_image):safeURL(offer.image);}
 function refresh(){window.DMCPipeline?.refresh();render(true);}
 function renderStage(){
  const s=source(),batch=s.batch,labels={queued:'等待寻源',running:'寻源中',paused:'已暂停',stopping:'停止中',completed:'已完成',cancelled:'已停止',blocked:'访问受限',failed:'寻源失败',interrupted:'未完成'};
  $('#sourceStageStatus').outerHTML=badgeHTML(batch?(batch.status==='completed'&&s.processed<s.eligible?'本批完成':labels[batch.status]||batch.status):s.eligible?'未开始':'等待筛选',running()?'info':s.errors?'warning':s.processed?'success':'neutral').replace('<span ','<span id="sourceStageStatus" ');
  $('#sourceStage').classList.toggle('finished',!!s.processed&&s.processed>=s.eligible&&!running()&&!s.errors);
  $('#sourceStageStats').innerHTML=stageStats({label:'已处理',value:s.processed,total:s.eligible},[{label:'有源',value:s.matched,color:'good'},{label:'无源',value:s.unmatched,color:'warn'},{label:'异常',value:s.errors,color:'bad'}]);
  const found=window.DMCPipeline.recentProducts(S.rows.filter(r=>s.items?.[r.asin]?.has_source),'sourced',r=>s.items[r.asin].queried_at);
  const current=S.rows.find(r=>r.asin===batch?.current_asin&&s.items?.[r.asin]?.status==='running');
  const previews=(current?[current,...found.filter(r=>r.asin!==current.asin)]:found).slice(0,10);
  window.DMCPipeline.stageMedia('#sourceStageGallery',previews.map(r=>{const image=window.DMCPipeline?.image(r)||r.image,processing=r===current,paused=['paused','pausing','stopping'].includes(S.task?.status)||batch?.status==='paused';return {key:r.asin,html:`<button class="stage-thumb${processing?' processing':''}" data-pick="${esc(r.asin)}" title="${esc(processing?batch.stage||r.title||r.asin:r.title||r.asin)}" aria-label="${processing?'正在寻源':'查看商品'} ${esc(r.asin)}${processing?'':' 的货源'}">${safeURL(image)?`<img src="${safeURL(image)}" alt="" loading="lazy" referrerpolicy="no-referrer">`:icon('box')}${processing?`<span>${paused?'已暂停':'寻源中'}</span>`:''}</button>`};}),batch?.status==='paused'?'已暂停':batch?.status==='stopping'?'停止中':running()?'寻源中':s.processed?'暂无匹配':'待寻源',found.length+(current&&!found.some(r=>r.asin===current.asin)?1:0));
  $('#sourceStageDetails').disabled=!focus();$('#sourceRulesButton').disabled=!S.current;
 }
 function profitHTML(summary,compact=false){
  if(!summary?.has_source)return '';
  if(summary.selection_issue)return `<div class="source-profit-pending">${esc(summary.selection_issue)}</div>`;
  const p=summary.profit;
  if(!p?.ready)return `<div class="source-profit-pending"><strong>利润待计算</strong><br>${esc((p?.missing||['有效采用货源']).join('、'))}尚未填写或未提供。${compact?'':`<div class="source-inline-actions"><button class="text-button" data-source-config>设置汇率与运费</button></div>`}</div>`;
  return `<dl class="source-mini-grid"><div><dt>单件利润（USD）</dt><dd class="source-profit-value ${p.profit_usd<0?'loss':''}">${money(p.profit_usd)}</dd></div><div><dt>利润率</dt><dd>${num(p.margin_percent)}%</dd></div><div><dt>采购价（CNY）</dt><dd>${yuan(p.purchase_cny)}</dd></div><div><dt>运费（CNY）</dt><dd>${yuan(p.freight_cny)}</dd></div><div><dt>计费重量</dt><dd>${p.freight_per_g?`${num(p.weight_g)} g`:'未设置按克运费'}</dd></div><div><dt>折算总成本（USD）</dt><dd>${money(p.cost_usd)}</dd></div></dl>${compact?'':`<p class="source-cache-caption">${esc(p.price_basis)} · ${esc(p.weight_basis)}。利润仅扣采购价及已设置的按克运费。</p>`}`;
 }
 function renderInfo(){
  const r=row(),s=source(),data=item(),o=outcome(data);
  $('[data-info-tab="product"]').classList.toggle('active',Q.tab==='product');$('[data-info-tab="source"]').classList.toggle('active',Q.tab==='source');
  $$('[data-info-tab]').forEach(button=>button.setAttribute('aria-selected',String(button.dataset.infoTab===Q.tab)));
  $('#pipelineInfo').hidden=Q.tab!=='product';$('#sourceInfo').hidden=Q.tab!=='source';$('#pipelineFullDetail').hidden=Q.tab==='source';
  if(!r){$('#sourceInfo').innerHTML='<div class="board-empty">选择商品后查看货源</div>';return;}
  const offer=data?.chosen;
  $('#sourceInfo').innerHTML=`${data?.has_source?'':`<div class="source-info-status">${badgeHTML(o.label,o.color)}</div>`}${offer?`<div class="info-product source-info-product">${safeURL(offer.image)?`<img src="${safeURL(offer.image)}" alt="采用货源图片" referrerpolicy="no-referrer">`:''}<div><h3>${esc(offer.title)}</h3><p>${esc(offer.supplier||'供应商未提供')}<span class="source-match-score">相似度 ${score(offer.similarity)}</span></p><p>展示价 ¥${esc(valueText(offer.price))} · 起订量 ${esc(valueText(offer.minimum))}</p><p><a href="${safeURL(offer.url)}" target="_blank" rel="noopener noreferrer">打开1688货源 ↗</a></p></div></div>${profitHTML(data,true)}`:`<div class="source-profit-pending">${esc(!eligible()?'商品通过筛选后开始寻找货源。':data?.selection_issue||data?.error||(data?.has_source===false?'暂无匹配货源。':data?.status==='running'?'正在寻找货源，请稍候。':'货源信息将在匹配完成后显示。'))}</div>`}`;
 }
 function render(force=false){const key=`${S.current}/${S.version}/${focus()}/${Q.tab}/${S.sourcingEnvironment?.ready}`;if(!force&&key===Q.key)return;Q.key=key;renderStage();renderInfo();}
 function fillConfig(c){
  $('#sourceSimilarity').value=c.min_similarity;$('#sourceExchange').value=c.exchange_rate??'';$('#sourceFreight').value=c.freight_per_g??'';$('#sourceWeightBasis').value=c.weight_basis;
 }
 function editDefaultConfig(c,onSave,mode){
  Q.defaultConfigSave=onSave;const platform=markRuleDialog('#sourceConfigDialog','新任务货源规则',mode);
  $('#sourceConfigDialog .dialog-header p').textContent=`保存为${platform.name}新任务的默认货源参数，创建后自动寻源与计算利润。`;
  $('#sourceSaveConfig').textContent='保存默认参数';fillConfig(c);alertAt('#sourceConfigAlert','');$('#sourceConfigDialog').showModal();
 }
 function configDialog(){
  if(!S.current)return;const c=source().config;Q.defaultConfigSave=null;$('#sourceSaveConfig').textContent='保存并重算';
  const platform=markRuleDialog('#sourceConfigDialog','货源规则与采购利润',S.task?.mode);$('#sourceConfigDialog .dialog-header p').textContent=`调整当前${platform.name}任务的阈值和费用，重新计算已有货源。`;
  fillConfig(c);
  alertAt('#sourceConfigAlert','');$('#sourceConfigDialog').showModal();
 }
 function startDialog(currentOnly=false){
  if(running())return currentOnly?toast('已有寻源任务进行中，请等待完成。',true):stop();if(!source().eligible)return toast('请先完成数据筛选，至少保留一个商品。',true);
  const option=$('#sourceScope option[value="current"]');option.disabled=!eligible();$('#sourceScope').value=eligible()?'current':'all';if(currentOnly&&!eligible())return toast('当前商品尚未通过筛选。',true);
  $('#sourceForce').checked=false;scopeHint();alertAt('#sourceStartAlert','');$('#sourceStartDialog').showModal();
 }
 function scopeHint(){$('#sourceScopeHint').textContent=$('#sourceScope').value==='current'?`本次查询当前商品 ${focus()}。已有成功结果会直接复用；勾选重新查询才会再次寻源。`:`本次处理 ${source().eligible} 个通过筛选的商品，逐个寻源；已有成功结果默认复用。`;}
 async function stop(){try{await api(`/api/tasks/${S.current}/sourcing-stop`,{});await sync(true);toast('当前商品处理完后停止寻源，已完成的货源保留。');}catch(error){toast(error.message,true);}}
 function comparisonImages(offer){
  const product=Q.detail?.product,image=product?.images?.[0],original=safeURL(image?.hires||image?.large||image?.thumbnail||product?.image),candidate=cachedImage(offer,Q.detail?.asin);
  return `<div class="source-comparison-images"><figure><figcaption>原商品</figcaption>${original?`<img src="${original}" data-preview-src="${original}" data-compare-src="${candidate}" alt="原商品图片" loading="lazy" referrerpolicy="no-referrer">`:'<span>暂无图片</span>'}</figure><figure><figcaption>候选货源</figcaption>${candidate?`<img src="${candidate}" data-preview-src="${original||candidate}" data-compare-src="${candidate}" alt="候选货源图片" loading="lazy" referrerpolicy="no-referrer">`:'<span>暂无图片</span>'}</figure></div>`;
 }
 const approved=()=>Q.context?.kind==='library'&&Q.detail?.review_status==='approved';
 function reviewButton(){const button=$('#sourceConfirmOffer');button.textContent=Q.context?.kind==='library'?(approved()?'取消审核':'审核通过'):'保存货源';button.formNoValidate=approved();}
 function selectedForm(){
  const d=Q.detail;if(!d)return;const offer=d.offers.find(p=>String(p.id)===Q.selected),saved=d.override||{};
  $('#sourceSelectedOffer').innerHTML=offer?`${comparisonImages(offer)}<div class="source-selected-title">${esc(offer.title)}<small>相似度 ${score(offer.similarity)} · 列表价 ${esc(valueText(offer.price))} 元 · 起订量 ${esc(valueText(offer.minimum))}</small></div>`:'<div class="source-profit-pending">选择左侧候选货源，人工选择不受相似度阈值限制。</div>';
  $('#sourceUnitPrice').value=saved.offer_id===Q.selected?saved.unit_price_cny??'':'';$('#sourceManualWeight').value=saved.offer_id===Q.selected?saved.weight_g??'':'';
  reviewButton();$('#sourceConfirmOffer').disabled=!offer&&!approved();$('#sourceProfitBreakdown').innerHTML='<div class="source-profit-pending">正在计算利润…</div>';schedulePreview(0);
 }
 function renderCandidates(){
  const d=Q.detail;if(!d)return;
  $('#sourceResultsTitle').textContent=`候选货源 · ${d.asin}`;$('#sourceResultsCaption').textContent=`相似度 ≥ ${d.config.min_similarity}，达标 ${d.summary.matched_count||0} 个；自动选择达标且明确单价最低的货源。`;
  $('#sourceCandidates').innerHTML=`<div class="source-result-summary">${d.record?.status==='running'?'正在寻找货源，请稍候。':d.record?.error?esc(d.record.error):d.offers.length?`1688第一页 ${d.offers.length} 个候选，达标货源优先按明确单价从低到高排列；价格待确认的排在其后。`:'当前尚无候选货源，可先对当前商品寻源。'}${!d.offers.length&&d.origin_task&&S.tasks.some(task=>task.id===d.origin_task)?` <button class="text-button" data-source-origin="${esc(d.origin_task)}">查看原任务并寻源 ↗</button>`:''}</div>`+d.offers.map(offer=>`<article class="source-offer ${String(offer.id)===Q.selected?'selected':''} ${offer.qualifies?'':'not-qualified'}" data-select-source="${esc(offer.id)}" role="button" tabindex="0" aria-pressed="${String(offer.id)===Q.selected}" aria-label="选择货源 ${esc(offer.title)}">${comparisonImages(offer)}<div class="source-offer-head"><div><h3 title="${esc(offer.title)}">${esc(offer.title)}</h3><p>${esc(offer.supplier||'供应商未提供')}</p><p>¥ ${esc(valueText(offer.price))} · 起订量 ${esc(valueText(offer.minimum))}</p></div></div><div class="source-offer-score"><span>相似度 <strong title="${esc(offer.similarity)}">${score(offer.similarity)}</strong></span>${badgeHTML(offer.qualifies?'达标':'未达标',offer.qualifies?'success':'neutral')}</div><footer class="source-offer-footer"><a href="${safeURL(offer.url)}" target="_blank" rel="noopener noreferrer">查看1688货源 ↗</a><span class="source-card-selection">${String(offer.id)===Q.selected?'已选中':'点击卡片选择'}</span></footer></article>`).join('');
  selectedForm();
 }
 function chooseCard(id){
  if(Q.saving||id===Q.selected)return;Q.selected=id;Q.dirty=true;alertAt('#sourceSelectAlert','');renderCandidates();
 }
 function draftPayload(){return {asin:Q.detail.asin,offer_id:Q.selected,unit_price_cny:$('#sourceUnitPrice').value===''?null:Number($('#sourceUnitPrice').value),weight_g:$('#sourceManualWeight').value===''?null:Number($('#sourceManualWeight').value)};}
 function schedulePreview(delay=160){
  clearTimeout(Q.previewTimer);const ticket=++Q.previewTicket;
  if(!Q.detail||!Q.selected||!$('#sourceResultsDialog').open)return;
  $('#sourceProfitBreakdown').innerHTML='<div class="source-profit-pending">正在计算利润…</div>';
  Q.previewTimer=setTimeout(async()=>{
   const context=Q.context;if(!context||Q.saving)return;
   const inputs=[$('#sourceUnitPrice'),$('#sourceManualWeight')];
   if(inputs.some(input=>!input.validity.valid)){$('#sourceProfitBreakdown').innerHTML='<div class="source-profit-pending">请填写有效的采购单价和计费重量。</div>';$('#sourceConfirmOffer').disabled=!approved();return;}
   try{
    const value=await api(context.kind==='library'?`/api/library/${encodeURIComponent(context.asin)}/preview-source`:`/api/tasks/${context.task}/sourcing-preview`,draftPayload());
    if(ticket!==Q.previewTicket||Q.context!==context||!$('#sourceResultsDialog').open)return;
    $('#sourceProfitBreakdown').innerHTML=profitHTML(value.summary);$('#sourceConfirmOffer').disabled=false;alertAt('#sourceSelectAlert','');
   }catch(error){if(ticket===Q.previewTicket){$('#sourceProfitBreakdown').innerHTML='<div class="source-profit-pending">暂时无法计算利润。</div>';alertAt('#sourceSelectAlert',error.message);$('#sourceConfirmOffer').disabled=!approved();}}
  },delay);
 }
 document.addEventListener('keydown',event=>{
  const card=event.target.closest?.('[data-select-source]');if(card&&event.target===card&&['Enter',' '].includes(event.key)){event.preventDefault();chooseCard(card.dataset.selectSource);}
 });
 $('#sourceResultsDialog').addEventListener('close',()=>{clearTimeout(Q.previewTimer);Q.previewTicket++;Q.request++;Q.loading=false;Q.context=null;Q.reviewSequence=null;});
 async function loadDetail(){
  const context=Q.context;if(Q.loading||!context)return;Q.loading=true;const ticket=++Q.request;
  try{
   const value=context.kind==='library'?await api(`/api/library/${encodeURIComponent(context.asin)}`):await Promise.all([
    api(`/api/tasks/${context.task}/sources/${context.asin}`),
    Q.detailKey===JSON.stringify(context)&&Q.detail?.product?.images?Promise.resolve(Q.detail.product):api(`/api/tasks/${context.task}/products/${context.asin}`)
   ]).then(([source,product])=>({...source,product}));
   if(ticket!==Q.request||Q.context!==context)return;
   const d=context.kind==='library'?{...value.sourcing,product:value.product,origin_task:value.origin?.task_id,review_status:value.entry?.review_status,reviewed_at:value.entry?.reviewed_at}:value;
   Q.detail=d;Q.detailKey=JSON.stringify(context);Q.selected=String(d.summary.chosen?.id||d.offers.find(p=>p.qualifies)?.id||d.offers[0]?.id||'');Q.dirty=false;renderCandidates();
  }catch(error){if(ticket===Q.request)$('#sourceCandidates').innerHTML=`<div class="source-empty">${esc(error.message)}</div>`;}finally{if(ticket===Q.request)Q.loading=false;}
 }
 function openDetails(libraryASIN,continuing=false){const fromLibrary=typeof libraryASIN==='string';if(!fromLibrary&&!focus())return;if(!continuing)Q.reviewSequence=fromLibrary?window.DMCLibrary?.reviewSequence():null;Q.context=fromLibrary?{kind:'library',asin:libraryASIN}:{kind:'task',task:S.current,asin:focus()};Q.request++;Q.loading=false;Q.detail=null;Q.selected=null;$('#sourceDeleteProduct').hidden=!fromLibrary;$('#sourceDeleteProduct').disabled=false;$('#sourceConfirmOffer').textContent=fromLibrary?'审核通过':'保存货源';$('#sourceCandidates').innerHTML='<div class="source-empty">正在读取本地候选货源…</div>';$('#sourceCandidates').scrollTop=0;$('.source-selection-content').scrollTop=0;$('#sourceSelectedOffer').innerHTML='';$('#sourceProfitBreakdown').innerHTML='';$('#sourceConfirmOffer').disabled=true;alertAt('#sourceSelectAlert','');if(!$('#sourceResultsDialog').open)$('#sourceResultsDialog').showModal();loadDetail();}
 document.addEventListener('click',event=>{const button=event.target.closest('[data-source-origin]');if(!button)return;const task=button.dataset.sourceOrigin;$('#sourceResultsDialog').close();openTask(task);});
 async function advanceReview(context,sequence,message){
  if(Q.context!==context||!$('#sourceResultsDialog').open)return;
  try{
   const next=await window.DMCLibrary.nextPending(sequence,context.asin);
   if(Q.context!==context||!$('#sourceResultsDialog').open)return;
   if(next){openDetails(next,true);toast(`${message}，已打开下一件待审核商品。`);}
   else{$('#sourceResultsDialog').close();toast(`${message}，当前筛选结果暂无待审核商品。`);}
  }catch(error){if(Q.context===context&&$('#sourceResultsDialog').open){$('#sourceResultsDialog').close();toast(`${message}；读取下一件失败，请重新打开商品。`,true);}}
 }
 document.addEventListener('click',event=>{
  const librarySource=event.target.closest('[data-library-source]');if(librarySource)return openDetails(librarySource.dataset.librarySource);
  if(event.target.closest('[data-source-config]'))return configDialog();
  if(event.target.closest('[data-source-open]'))return openDetails();
  if(event.target.closest('[data-source-current]'))return startDialog(true);
  const tab=event.target.closest('[data-info-tab]');if(tab){Q.tab=tab.dataset.infoTab;render(true);return;}
  const selected=event.target.closest('[data-select-source]');if(selected&&!event.target.closest('a'))chooseCard(selected.dataset.selectSource);
 });
 $('#sourceStageDetails').onclick=openDetails;$('#sourceRulesButton').onclick=configDialog;$('#sourceScope').onchange=scopeHint;
 $('#sourceConfigForm').onsubmit=async event=>{
  event.preventDefault();if(Q.configSaving)return;Q.configSaving=true;$('#sourceSaveConfig').disabled=true;alertAt('#sourceConfigAlert','');
  if(Q.defaultConfigSave){
   try{await Q.defaultConfigSave({min_similarity:Number($('#sourceSimilarity').value),exchange_rate:$('#sourceExchange').value===''?null:Number($('#sourceExchange').value),freight_per_g:$('#sourceFreight').value===''?null:Number($('#sourceFreight').value),weight_basis:$('#sourceWeightBasis').value});Q.defaultConfigSave=null;$('#sourceConfigDialog').close();}
   catch(error){alertAt('#sourceConfigAlert',error.message);}finally{Q.configSaving=false;$('#sourceSaveConfig').disabled=false;}return;
  }
  try{const draft=Q.dirty?{id:Q.selected,price:$('#sourceUnitPrice').value,weight:$('#sourceManualWeight').value}:null;const response=await api(`/api/tasks/${S.current}/sourcing-config`,{min_similarity:Number($('#sourceSimilarity').value),exchange_rate:$('#sourceExchange').value===''?null:Number($('#sourceExchange').value),freight_per_g:$('#sourceFreight').value===''?null:Number($('#sourceFreight').value),weight_basis:$('#sourceWeightBasis').value});S.sourcing=response.sourcing;$('#sourceConfigDialog').close();refresh();if($('#sourceResultsDialog').open){await loadDetail();if(draft&&Q.detail?.offers.some(p=>String(p.id)===draft.id)){Q.selected=draft.id;Q.dirty=true;renderCandidates();$('#sourceUnitPrice').value=draft.price;$('#sourceManualWeight').value=draft.weight;}}await sync(true);toast('货源阈值和利润参数已更新，未重新寻源。');}catch(error){alertAt('#sourceConfigAlert',error.message);}finally{Q.configSaving=false;$('#sourceSaveConfig').disabled=false;}
 };
 $('#sourceStartForm').onsubmit=async event=>{
  event.preventDefault();$('#sourceConfirmStart').disabled=true;alertAt('#sourceStartAlert','');
  try{await api(`/api/tasks/${S.current}/sourcing-start`,{asins:$('#sourceScope').value==='current'?[focus()]:null,force:$('#sourceForce').checked});$('#sourceStartDialog').close();await sync(true);refresh();toast('寻源任务已开始，可查看第三阶段进度。');}catch(error){alertAt('#sourceStartAlert',error.message);}finally{$('#sourceConfirmStart').disabled=false;}
 };
 $('#sourceSelectionForm').addEventListener('input',()=>{Q.dirty=true;schedulePreview();});
 $('#sourceSelectionForm').onsubmit=async event=>{
  event.preventDefault();if(!Q.detail||!Q.selected||Q.saving)return;Q.saving=true;clearTimeout(Q.previewTimer);Q.previewTicket++;$('#sourceDeleteProduct').disabled=true;$('#sourceUnitPrice').disabled=true;$('#sourceManualWeight').disabled=true;$('#sourceConfirmOffer').disabled=true;alertAt('#sourceSelectAlert','');
  try{
   const c=Q.context,sequence=Q.reviewSequence,cancelling=approved(),product=Q.detail.product;
   const value=await api(c.kind==='library'?`/api/library/${encodeURIComponent(c.asin)}/${cancelling?'cancel-review':'select-source'}`:`/api/tasks/${c.task}/sourcing-select`,cancelling?{}:{...draftPayload(),reviewed:c.kind==='library'});
   if(Q.context===c){Q.detail=c.kind==='library'?{...value.sourcing,product:value.product,review_status:value.entry?.review_status,reviewed_at:value.entry?.reviewed_at}:{...value,product};Q.dirty=false;renderCandidates();}
   if(c.kind==='library')await window.DMCLibrary?.changed(c.asin);await sync(true);refresh();
   if(c.kind==='library'&&!cancelling)await advanceReview(c,sequence,'商品已审核通过');
   else{if(c.kind==='library'&&Q.context===c)$('#sourceResultsDialog').close();toast(cancelling?'已取消审核，商品已恢复为待审核。':'货源与采购利润已保存。');}
  }catch(error){alertAt('#sourceSelectAlert',error.message);}finally{Q.saving=false;$('#sourceDeleteProduct').disabled=false;$('#sourceUnitPrice').disabled=false;$('#sourceManualWeight').disabled=false;$('#sourceConfirmOffer').disabled=!Q.detail?.offers.some(p=>String(p.id)===Q.selected);if(Q.detail)schedulePreview(0);}
 };
 $('#sourceDeleteProduct').onclick=()=>{
  if(Q.context?.kind!=='library')return;Q.deleteASIN=Q.context.asin;
  $('#libraryDeleteProductName').textContent=Q.detail?.product?.title||Q.deleteASIN;alertAt('#libraryDeleteAlert','');$('#libraryDeleteDialog').showModal();
 };
 $('#libraryConfirmDelete').onclick=async()=>{
  if(!Q.deleteASIN||Q.saving)return;const button=$('#libraryConfirmDelete');button.disabled=true;Q.saving=true;alertAt('#libraryDeleteAlert','');
  try{
   const c=Q.context,sequence=Q.reviewSequence;await window.DMCLibrary.remove(Q.deleteASIN);Q.deleteASIN=null;
   $('#libraryDeleteDialog').close();await advanceReview(c,sequence,'商品已从商品筛选中移除');
  }catch(error){alertAt('#libraryDeleteAlert',error.message);}finally{Q.saving=false;button.disabled=false;if(Q.detail)schedulePreview(0);}
 };
 window.DMCSource={editDefaultConfig,openLibrary:asin=>openDetails(asin),statusFor:r=>{const data=source().items?.[r.asin];return data&&data.status!=='pending'?outcome(data):null;},matches:(r,filter)=>{const data=source().items?.[r.asin];return !!data&&(filter==='source-found'?data.has_source===true:filter==='source-unmatched'?data.has_source===false:filter==='source-error'?data.status==='error':['pending','running'].includes(data.status));}};
 window.addEventListener('dmc:product',()=>render(true));window.addEventListener('dmc:updated',()=>{render();if($('#sourceResultsDialog').open&&Q.context?.kind==='task'&&!Q.dirty&&!Q.loading)loadDetail();});icons();render(true);
})();
