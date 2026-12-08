/* Collection stages, product trail and user-defined screening rules. */
(() => {
 const P={task:null,focus:null,page:1,pageSize:10,key:null,details:new Map(),detailPending:new Set(),draft:[],onSave:null};
 const fields={
  price:['价格（含运费，USD）','number'],shipping:['运费（USD）','number'],total_before_tax:['税前合计（USD）','number'],
  rating:['评分','number'],rating_count:['评分人数','number'],monthly_purchases:['近月购买量（提示数值）','number'],item_weight_g:['商品重量（g）','number'],package_weight_g:['包装重量（g）','number'],
  'dimensions.length_cm':['商品长（cm）','number'],'dimensions.width_cm':['商品宽（cm）','number'],'dimensions.height_cm':['商品高（cm）','number'],
  'package_dimensions.length_cm':['包装长（cm）','number'],'package_dimensions.width_cm':['包装宽（cm）','number'],'package_dimensions.height_cm':['包装高（cm）','number'],
  recent_purchases:['昨天以来购买提示数值','number'],cart_count:['加购人数提示数值','number'],seller_count:['已识别店铺数','number'],badge_texts:['原生标签文案','text'],badge_keys:['原生标签','tags'],brand:['品牌','text'],title:['商品名称','text'],seller:['卖家','text'],fulfillment:['配送方式','enum']
 };
 const ops={gte:'大于等于',lte:'小于等于',gt:'大于',lt:'小于',eq:'等于',ne:'不等于',between:'介于',contains:'包含',excludes:'不包含',empty:'未提供',present:'已提供',all_of:'都满足',any_of:'任一满足'};
 const typeOps={number:['gte','lte','gt','lt','eq','between','empty','present'],text:['contains','excludes','eq','ne','empty','present'],enum:['eq','ne','empty','present'],tags:['all_of','any_of']};
 const nativeBadgeNames={BESTSELLER:'畅销商品',CUSTOMER_PICK:'综合推荐',ROLLBACK:'降价优惠',CLEARANCE:'清仓商品',REDUCED_PRICE:'价格下调',SOCIAL_PROOF_PURCHASES_FLAG:'购买提示',SOCIAL_PROOF_ATC_FLAG:'加购提示',FREE_SHIPPING:'免费送货',FREE_RETURN:'免费退货',NEW_ARRIVALS:'新品',HOLIDAY_DEAL:'优惠商品',ONLINE_ONLY:'仅限在线',FREE_PICKUP:'免费自提'};
 const nativeBadgeOriginal={BESTSELLER:'Best seller',CUSTOMER_PICK:'Overall pick',ROLLBACK:'Rollback',CLEARANCE:'Clearance',REDUCED_PRICE:'Reduced price',FREE_SHIPPING:'FREE_SHIPPING',FREE_RETURN:'FREE_RETURN',NEW_ARRIVALS:'New',HOLIDAY_DEAL:'Deal',ONLINE_ONLY:'Online only',FREE_PICKUP:'FREE_PICKUP'};
 function nativeBadgeOptions(selected=[]){const choices=new Map(Object.entries(nativeBadgeNames));for(const row of S.rows)for(const badge of row.badges||[]){const key=badge.key?String(badge.key):badge.id?'id:'+badge.id:badge.text?'text:'+badge.text:null;if(key&&!choices.has(key))choices.set(key,badge.text||badge.key||badge.id);}for(const key of selected)if(!choices.has(key))choices.set(key,key.replace(/^(id|text):/,''));return [...choices];}
 const current=()=>S.rows.find(r=>r.asin===P.focus);
 const state=()=>S.screening || {rules:[],mode:'all',results:{},eligible:S.rows.filter(r=>r.status==='OK').length,processed:0,passed:0,rejected:0,pending:S.rows.filter(r=>r.status==='OK').length};
 const tinyBadge=(label,color='neutral')=>`<span class="badge ${color}">${esc(label)}</span>`;
 const imageURL=r=>{const saved=P.details.get(`${S.current}/${r.asin}`)?.images?.[0];return saved?.large||saved?.hires||r.image;};
 const imageFor=(r,cls='')=>safeURL(imageURL(r))?`<img class="${cls}" src="${safeURL(imageURL(r))}" alt="" loading="lazy" referrerpolicy="no-referrer">`:`<span class="thumb-fallback">${icon('box')}</span>`;
 function ruleLabel(rule) {
  const label=fields[rule.field]?.[0]||rule.field,operator=ops[rule.op]||rule.op;
  if(['empty','present'].includes(rule.op))return `${label} ${operator}`;
  const value=rule.field==='badge_keys'?(rule.value||[]).map(key=>new Map(nativeBadgeOptions(rule.value)).get(key)||key).join('、'):Array.isArray(rule.value)?rule.value.join(' – '):rule.value==='Amazon自营'?'亚马逊自营':rule.value;
  return `${label} ${operator} ${value??''}`;
 }
 function listRows(){const query=$('#pipelineSearch').value.trim().toLowerCase(),filter=$('#pipelineStatusFilter').value;return S.rows.filter(r=>(!query||[r.asin,r.title,r.brand].some(x=>String(x||'').toLowerCase().includes(query)))&&(filter==='all'||(filter.startsWith('source-')?window.DMCSource?.matches(r,filter):resultState(r).code===filter)));}
 function recentProducts(rows,kind,processedAt) {
  const events=new Map((S.task?.workflow?.events||[]).filter(event=>event.kind===kind).map(event=>[event.asin,event]));
  return rows.map(row=>{
   const event=events.get(row.asin);
   const time=Date.parse(processedAt?.(row) || event?.at || row.collected_at) || 0;
   return {row,time,sequence:event?.seq||0};
  }).sort((a,b)=>b.time-a.time||b.sequence-a.sequence||b.row.index-a.row.index).map(entry=>entry.row);
 }
 // Reconcile thumbnails by identity so polling does not restart their animations.
 function stageMedia(target,entries,empty,total=entries.length){
  const el=$(target);if(!el)return;
  const task=S.current||'';if(el.dataset.mediaTask!==task){el.replaceChildren();el.dataset.mediaTask=task;}
  const shown=entries.slice(0,4),keys=new Set(shown.map(entry=>String(entry.key)));
  el.dataset.overflow=total>shown.length?`+${total-shown.length}`:'';
  el.classList.toggle('has-media',!!shown.length);
  if(!shown.length){const symbol=target==='#storeStageGallery'?'storefront':target==='#deepStageGallery'?'sliders':target==='#sourceStageGallery'?'search':'image';const html=`<div class="stage-media-empty" role="img" aria-label="${esc(empty)}"><span aria-hidden="true">${icon(symbol)}</span></div>`;if(el.innerHTML!==html)el.innerHTML=html;return;}
  for(const child of [...el.children])if(!keys.has(child.dataset.mediaKey))child.remove();
  shown.forEach((entry,index)=>{
   let node=[...el.children].find(child=>child.dataset.mediaKey===String(entry.key));
   if(!node){const template=document.createElement('template');template.innerHTML=entry.html;node=template.content.firstElementChild;node.dataset.mediaKey=String(entry.key);node.dataset.mediaMarkup=entry.html;node.classList.add('media-enter');node.style.setProperty('--media-order',index);node.addEventListener('animationend',event=>{if(event.target===node)node.classList.remove('media-enter');},{once:true});}
   else if(node.dataset.mediaMarkup!==entry.html){const template=document.createElement('template');template.innerHTML=entry.html;const fresh=template.content.firstElementChild;node.className=fresh.className;node.innerHTML=fresh.innerHTML;node.dataset.mediaMarkup=entry.html;node.title=fresh.title;if(fresh.hasAttribute('aria-label'))node.setAttribute('aria-label',fresh.getAttribute('aria-label'));}
   if(el.children[index]!==node)el.insertBefore(node,el.children[index]||null);
   node.querySelectorAll('img:not([data-error-bound])').forEach(img=>{img.dataset.errorBound='1';img.addEventListener('error',()=>{const fallback=document.createElement('span');fallback.className='stage-image-fallback';fallback.innerHTML=icon('image');img.replaceWith(fallback);},{once:true});});
  });
 }
 function gallery(target,rows,empty) {
  const label=target==='#basicStageGallery'?'暂无商品':state().appliedAt?'暂无通过商品':'待筛选';
  stageMedia(target,rows.map(r=>({key:r.asin,html:`<button class="stage-thumb" data-pick="${esc(r.asin)}" title="${esc(r.title||r.asin)}" aria-label="查看商品 ${esc(r.asin)} 的处理轨迹">${imageFor(r)}</button>`})),rows.length?empty:label);
 }
 function renderStages(){
  const t=S.task,d=state(),ok=S.rows.filter(r=>r.status==='OK'),collectionStatus=t?.collectionStatus||t?.status,active=t&&activeStatuses.includes(collectionStatus);
  const platform=rulePlatform(t?.mode);$$('[data-rule-platform]').forEach(el=>{el.textContent=platform.label;el.className=`rule-platform-tag ${platform.key}`;el.hidden=!t;});
  $('#editRules').title=`设置${platform.name}筛选规则`;$('#sourceRulesButton').title=`设置${platform.name}货源规则`;
  $('#basicStage').classList.toggle('finished',!!t&&!active&&t.success>0);
  $('#basicStageStatus').outerHTML=(t?badge(collectionStatus,t):tinyBadge('等待任务')).replace(/^<(span|button) /,'<$1 id="basicStageStatus" ');
  $('#basicStageStats').innerHTML=stageStats({label:'已采集',value:t?.processed,total:t?.total??0},[{label:'可用',value:ok.length,color:'good'},{label:'异常',value:t?.failed,color:'bad'},{label:'待采集',value:Math.max(0,(t?.total||0)-(t?.processed||0))}]);
  const collected=S.rows.filter(r=>r.status!=='NOT_REQUESTED'&&r.status!=='pending');
  gallery('#basicStageGallery',recentProducts(collected,'collected'),'开始采集后，商品会出现在这里');
  $('#deepStage').classList.toggle('finished',!!d.appliedAt&&d.eligible>0&&!d.pending);
  $('#deepStageStatus').outerHTML=tinyBadge(!d.rules.length&&!d.appliedAt?'待配置':!d.eligible?'等待采集数据':d.pending?'有待筛选商品':'已完成',!d.appliedAt||!d.eligible?'neutral':d.pending?'warning':'success').replace('<span ','<span id="deepStageStatus" ');
  $('#deepStageStats').innerHTML=stageStats({label:'已筛选',value:d.processed,total:d.eligible},[{label:'通过',value:d.passed,color:'good'},{label:'筛除',value:d.rejected,color:'warn'},{label:'待筛选',value:d.pending}]);
  gallery('#deepStageGallery',recentProducts(S.rows.filter(r=>d.results?.[r.asin]?.passed),'screened'),!d.eligible&&active?'等待采集成功后自动筛选':d.appliedAt?'没有符合当前规则的商品':'设置筛选规则，发现符合条件的商品');
  $('#editRules').disabled=!S.current;$('#deepStageDetails').disabled=!S.current;$('#basicStageDetails').disabled=!S.current;$('#taskConfig').disabled=!S.current;
 }
 function renderList(){
  const rows=listRows(),pages=Math.max(1,Math.ceil(rows.length/P.pageSize));P.page=Math.max(1,Math.min(P.page,pages));
  const start=(P.page-1)*P.pageSize;
  $('#pipelineProductCount').textContent=`(${S.rows.length})`;
  $('#pipelineProducts').innerHTML=rows.slice(start,start+P.pageSize).map(r=>{const label=window.DMCSource?.statusFor(r)||resultState(r);return `<button class="pipeline-product ${r.asin===P.focus?'active':''}" data-pick="${esc(r.asin)}" aria-pressed="${r.asin===P.focus}">${imageFor(r)}<div><small class="studio-item-id">${esc(productId(r))} · ${esc(r.brand||'Walmart')}</small><strong title="${esc(r.title||r.asin)}">${esc(r.title||r.asin)}</strong><div class="studio-item-meta"><b>${esc(money(r.price,r.currency))}</b><span>${esc(r.fulfillment||'配送待确认')}</span>${tinyBadge(label.label,label.color)}</div></div></button>`;}).join('')||'<div class="board-empty">没有符合条件的商品</div>';
  $('#pipelineListCount').textContent=`共 ${rows.length} 条`;$('#pipelinePage').textContent=`${P.page} / ${pages}`;$('#pipelinePrevious').disabled=P.page===1;$('#pipelineNext').disabled=P.page===pages;
 }
 function renderFlow(){
  const r=current(),d=state();if(!r){$('#pipelineFlow').innerHTML='<div class="board-empty">选择一个商品，查看处理状态</div>';return;}
  const result=d.results?.[r.asin],ok=r.status==='OK',source=S.sourcing?.items?.[r.asin];
  const collected=ok?'已采集':r.status==='UNAVAILABLE'?'已下架，已跳过':r.status==='INCOMPLETE'?'采集不完整':r.status==='pending'?'待采集':'采集异常';
  const screened=result?(result.passed?'已通过':'已筛除'):'待筛选';
  const sourceStatus=source?.has_source?'有货源':source?.has_source===false?'未匹配':source?.status==='error'?'寻源异常':source?.status==='running'?'寻找中':result&&!result.passed?'已跳过':'待寻源';
  const stages=[
   {title:'采集数据',status:collected,color:ok?'success':r.status==='INCOMPLETE'?'warning':['pending','UNAVAILABLE'].includes(r.status)?'neutral':'error',symbol:ok?'check':'box',text:ok?'商品数据采集完成。':r.error||'等待获取商品信息。'},
   {title:'筛选数据',status:screened,color:result?(result.passed?'success':'warning'):'neutral',symbol:result?.passed?'check':'sliders',text:result?(result.passed?(d.rules.length?'商品符合筛选条件。':'未设置规则，商品直接通过。'):'商品未满足筛选条件。'):'等待采集完成后处理。'},
   {title:'寻找货源',status:sourceStatus,color:source?.has_source?'success':source?.has_source===false?'warning':source?.status==='error'?'error':source?.status==='running'?'info':'neutral',symbol:source?.has_source?'check':'search',text:source?.manual_selection?'已保存人工选择的货源。':source?.has_source?`已找到 ${source.matched_count||0} 个匹配货源。`:source?.has_source===false?'暂无达到相似度要求的货源。':source?.error||(source?.status==='running'?'正在寻找相似商品货源。':result&&!result.passed?'商品已筛除，跳过货源查找。':'通过筛选后自动寻找货源。')}
  ];
  if(r.platform==='walmart'){
   stages[0].title='采集商品';const discovered=r.store_discovery_status==='completed';
   stages.splice(1,0,{title:'采集店铺',status:discovered?`已发现 ${r.seller_discovery?.observed||0} 家`:'待识别',color:discovered?'success':'neutral',text:S.task?.expand_sellers===false?'记录页面实际返回的销售店铺，本任务未开启继续拓展。':r.seller_discovery?.complete===false?'当前页面仅返回部分卖家报价，已将实际发现的店铺加入队列。':'识别商品销售店铺，去重后加入采集队列。'});
  }
  $('#pipelineFlow').innerHTML=`<div class="flow-journey"><ol class="journey-steps" aria-label="商品流程进度">${stages.map((stage,index)=>{const active=stage.color==='info',finished=['success','warning','error'].includes(stage.color),symbol=stage.color==='success'?'check':stage.color==='warning'?(index===1?'check':'search'):stage.color==='error'?'info':active?'refresh':'hourglass';return `<li class="journey-step ${stage.color}${active?' active':''}" title="${esc(stage.text)}"><div class="journey-node" role="progressbar" aria-label="${stage.title}" aria-valuemin="0" aria-valuemax="100" ${active?'':`aria-valuenow="${finished?100:0}"`} aria-valuetext="${stage.status}"><span aria-hidden="true">${symbol?icon(symbol):String(index+1).padStart(2,'0')}</span></div><div class="journey-stage-copy"><strong>${stage.title}</strong><span class="journey-dot" aria-hidden="true">·</span><span>${stage.status}</span></div></li>`;}).join('')}</ol></div>`;
 }
 function infoItem(label,value,wide=false,cls='',hint=''){return `<div class="${wide?'wide':''}"><dt>${esc(label)}</dt><dd class="${cls}" title="${esc(hint)}">${esc(valueText(value))}</dd></div>`;}
 function sheinInfo(r,full){
  const data=full?.shein||{},store=data.store||r.store||{},shipping=data.fulfillment||{};
  const count=r.variantCount??full?.variants?.length??0;
  return `<div class="info-product"><span class="shein-product-tag">SHEIN 商品</span>${imageFor(r)}<div><h3 title="${esc(r.title||r.asin)}">${esc(r.title||r.asin)}</h3><p>商品 ID · ${esc(productId(r))}</p><p><a href="${safeURL(r.url)}" target="_blank" rel="noopener noreferrer">打开 SHEIN 商品页 ↗</a></p></div></div>
   <section class="shein-info-section" aria-label="商品价格与配送"><h3>价格与商品信息</h3><dl class="info-quick-grid shein-product-metrics">${infoItem(r.price_basis||'售价（USD）',money(r.price,r.currency),false,'info-price')}${infoItem('SKU 数量',num(count))}${infoItem('商品评分',r.rating)}${infoItem('评论人数',r.rating_count==null?r.rating_count_text:num(r.rating_count))}${infoItem('配送方式',r.fulfillment)}${infoItem('预计送达',shipping.estimated_delivery||r.delivery_text)}${infoItem('页面库存',r.reported_stock)}${infoItem('发货方',r.ships_from)}${infoItem(monthlyPurchasesLabel(r),monthlyPurchasesText(r),true,'monthly-purchase-info',monthlyPurchasesHint(r))}</dl></section>
   <section class="shein-info-section shein-store-section" aria-label="SHEIN 店铺信息"><h3>店铺信息</h3><dl class="info-quick-grid shein-store-metrics">${infoItem('店铺名称',store.store_name,true)}${infoItem('店铺 ID',store.store_code)}${infoItem('店铺评分',store.rating)}${infoItem('店铺粉丝',store.followers==null?null:num(store.followers))}${infoItem('页面店铺商品数',store.product_count==null?null:num(store.product_count))}</dl>${r.error?`<p class="shein-collection-notice" role="status">${esc(r.error)}</p>`:''}</section>`;
 }
 function renderInfo(){
  const r=current();$('#pipelineInfo').classList.toggle('shein-product-info',r?.platform==='shein');$('#pipelineFullDetail').disabled=!r;if(!r){$('#pipelineInfo').innerHTML='<div class="board-empty">商品信息将在这里显示</div>';return;}
  const key=`${S.current}/${r.asin}`,full=P.details.get(key);
  if(r.platform!=='shein')
  $('#pipelineInfo').innerHTML=`<div class="info-product">${imageFor(r)}<div><span class="studio-product-eyebrow">WALMART US / ${esc(productId(r))}</span><h3 title="${esc(r.title||r.asin)}">${esc(r.title||r.asin)}</h3>${window.walmartBadgeChips?.(r)||''}<div class="studio-product-price">${esc(money(r.price,r.currency))}<small>${esc(r.currency||'USD')}</small></div><p><a href="${safeURL(r.url)}" target="_blank" rel="noopener noreferrer">查看 Walmart 原页 ↗</a></p></div></div><div class="studio-section-label"><h3>商品数据</h3></div><dl class="info-quick-grid">${infoItem('配送方式',r.fulfillment)}${infoItem('运费 · USD',money(r.shipping,r.currency))}${infoItem('品牌',r.brand)}${infoItem('商品评分',r.rating)}${infoItem('评分人数',r.rating_count==null?null:num(r.rating_count))}${infoItem('购买提示',monthlyPurchasesText(r),false,'',r.monthly_purchases_text||'页面未展示或历史未采集')}${infoItem('商品重量 · g',r.item_weight_g==null?null:num(r.item_weight_g))}${infoItem('包装重量 · g',r.package_weight_g==null?null:num(r.package_weight_g))}${infoItem('变体数量',full?.variants?.length??r.variantCount)}</dl>${full?.images?.length>1?`<section class="info-image-gallery"><header><h3>图片资料</h3><span>${Math.min(full.images.length,8)} 张</span></header><div>${full.images.slice(0,8).map((image,index)=>`<figure><img src="${safeURL(image.large||image.hires||image.thumbnail)}" data-preview-src="${safeURL(image.hires||image.large||image.thumbnail)}" alt="商品图片 ${index+1}" loading="lazy" referrerpolicy="no-referrer"></figure>`).join('')}</div></section>`:''}`;
  if(r.platform==='shein'){
   $('#pipelineInfo').innerHTML=sheinInfo(r,full);
  }
  if(!full&&!P.detailPending.has(key)){
   P.detailPending.add(key);api(`/api/tasks/${S.current}/products/${encodeURIComponent(r.asin)}`).then(value=>{P.details.set(key,value);if(`${S.current}/${P.focus}`===key)render(true);}).catch(()=>{}).finally(()=>P.detailPending.delete(key));
  }
 }
 function updatePicker(){const key=S.tasks.map(t=>t.id+t.name).join('|');if(P.pickerKey!==key){P.pickerKey=key;$('#taskPicker').innerHTML=S.tasks.length?S.tasks.map(t=>`<option value="${esc(t.id)}">${esc(t.name)}</option>`).join(''):'<option value="">暂无任务</option>';}$('#taskPicker').value=S.current||'';}
 function render(force=false){
  updatePicker();$('#studioExport').disabled=!S.current||!S.rows.length;const key=`${S.current}:${S.version}`;if(!force&&P.key===key)return;P.key=key;
  if(P.task!==S.current){P.task=S.current;P.focus=null;P.page=1;P.details.clear();$('#pipelineSearch').value='';$('#pipelineStatusFilter').value='all';}
  if(!S.rows.some(r=>r.asin===P.focus))P.focus=S.rows[0]?.asin||null;
  for(const row of S.rows){const cacheKey=`${S.current}/${row.asin}`,cached=P.details.get(cacheKey);if(cached&&(Number(cached.request_count||0)!==Number(row.request_count||0)||cached.status!==row.status))P.details.delete(cacheKey);}
  renderStages();renderList();renderFlow();renderInfo();
  window.dispatchEvent(new CustomEvent('dmc:product',{detail:{asin:P.focus}}));
 }
 function pick(asin){if(!S.rows.some(r=>r.asin===asin))return;P.focus=asin;const i=listRows().findIndex(r=>r.asin===asin);if(i>=0)P.page=Math.floor(i/P.pageSize)+1;renderList();renderFlow();renderInfo();$('#pipelineFlow').scrollTop=0;$('#pipelineInfo').scrollTop=0;window.dispatchEvent(new CustomEvent('dmc:product',{detail:{asin:P.focus}}));}
 function stageDetails(stage,logs=false){
  if(!S.current)return;S.resultStage=stage;resetFilters();$('#screeningResultFilter').hidden=stage!=='deep';$('#resultStatusHeading').textContent=stage==='deep'?'筛选状态':'采集状态';$('#resultsTitle').textContent=stage==='deep'?'筛选数据详情':'采集数据详情';
  $('#exportAll').innerHTML=icon('download')+(stage==='deep'?'导出通过':'导出 Excel');$('#exportAll').disabled=stage==='deep'?!state().passed:!S.rows.length;
  $(`[data-tab="${logs?'logs':'products'}"]`).click();renderRows();$('#resultsDialog').showModal();
 }
 const fulfillmentOptions={amazon:[['FBA','FBA · 亚马逊配送'],['FBM','FBM · 卖家自配送'],['Amazon自营','亚马逊自营']],walmart:[['WFS','WFS · 沃尔玛配送'],['卖家配送','卖家自行配送'],['沃尔玛自营','沃尔玛自营']],shein:[['SHEIN','SHEIN 配送'],['第三方卖家','第三方卖家配送']]};
 const rulePlatformKey=()=>'walmart';
 const currentFulfillmentOptions=()=>fulfillmentOptions[rulePlatformKey()];
 const defaultFulfillment=()=>currentFulfillmentOptions()[0][0];
 const invalidPlatformRules=()=>P.draft.some(rule=>rule.field==='fulfillment'&&!['empty','present'].includes(rule.op)&&!currentFulfillmentOptions().some(([key])=>key===rule.value));
 function valueEditor(rule,index){
  if(['empty','present'].includes(rule.op))return '<span class="rule-value-empty">不需要填写比较值</span>';
  if(rule.field==='badge_keys'){const selected=Array.isArray(rule.value)?rule.value:[];return `<div class="rule-tag-choices" role="group" aria-label="第 ${index+1} 条规则标签">${nativeBadgeOptions(selected).map(([key,name])=>`<label class="rule-tag-choice" title="${esc(nativeBadgeOriginal[key]||name)}"><input type="checkbox" data-rule-tag value="${esc(key)}" ${selected.includes(key)?'checked':''}><span>${esc(name)}</span></label>`).join('')}</div>`;}
  if(rule.field==='fulfillment'){
   const options=currentFulfillmentOptions(),valid=options.some(([key])=>key===rule.value);
   return `<select required aria-label="第 ${index+1} 条规则比较值" data-rule-value>${valid?'':`<option value="" disabled selected>请选择${rulePlatform(rulePlatformKey()).name}配送方式</option>`}${options.map(([key,label])=>`<option value="${key}" ${rule.value===key?'selected':''}>${label}</option>`).join('')}</select>`;
  }
  const kind=fields[rule.field][1],type=kind==='number'?'number':'text',value=rule.value??'';
  if(rule.op==='between')return `<div class="rule-value-pair"><input type="number" step="any" required data-rule-min aria-label="第 ${index+1} 条规则最小值" placeholder="最小值" value="${esc(Array.isArray(value)?value[0]:'')}"><span>至</span><input type="number" step="any" required data-rule-max aria-label="第 ${index+1} 条规则最大值" placeholder="最大值" value="${esc(Array.isArray(value)?value[1]:'')}"></div>`;
  return `<input type="${type}" ${type==='number'?'step="any"':''} required maxlength="300" data-rule-value aria-label="第 ${index+1} 条规则比较值" placeholder="${kind==='number'?'输入数值':'输入关键词'}" value="${esc(Array.isArray(value)?'':value)}">`;
 }
 function captureDraft(){
  $$('#ruleRows .rule-row').forEach((el,i)=>{const rule=P.draft[i];if(!rule)return;const input=el.querySelector('[data-rule-value]');if(rule.field==='badge_keys')rule.value=[...el.querySelectorAll('[data-rule-tag]:checked')].map(input=>input.value);else if(rule.op==='between')rule.value=[el.querySelector('[data-rule-min]').value,el.querySelector('[data-rule-max]').value];else if(input)rule.value=input.value;else rule.value=null;});
 }
 function preview(){
  const removed=P.draft.some(rule=>removedRuleField(rule.field)),invalid=removed||invalidPlatformRules(),emptyTags=P.draft.some(rule=>rule.field==='badge_keys'&&(!Array.isArray(rule.value)||!rule.value.length));$('#applyRules').disabled=invalid||emptyTags;$('#addRule').disabled=P.draft.length>=30;
  if(invalid){alertAt('#rulesAlert',removed?'请删除已移除的规则，或重新选择筛选字段。':`有配送规则不适用于${rulePlatform(rulePlatformKey()).name}，请重新选择本平台的配送方式。`);P.platformError=true;}
  else if(P.platformError){alertAt('#rulesAlert','');P.platformError=false;}
 }
 function removedRuleField(key){return ['shipping','item_weight_g','package_weight_g','total_before_tax','monthly_purchases','recent_purchases','cart_count','brand','title','seller','badge_texts'].includes(key)||key.startsWith('dimensions.')||key.startsWith('package_dimensions.');}
 function fieldOptions(selected){
  const groups=[['价格与评价',['price','rating','rating_count']],['配送与标签',['fulfillment','badge_keys']]];
  return (removedRuleField(selected)?`<option value="${esc(selected)}" selected disabled hidden>已移除字段</option>`:'')+groups.map(([label,keys])=>`<optgroup label="${label}">${keys.map(key=>`<option value="${key}" data-search="${['price','shipping'].includes(key)?'价格 金额 price':key==='recent_purchases'?'昨天以来购买 bought since yesterday':key==='cart_count'?'加购 购物车 carts':key==='badge_texts'?'Best seller 原生标签':key.startsWith('rating')?'评价 星级 rating':''}" ${selected===key?'selected':''}>${fields[key][0]}</option>`).join('')}</optgroup>`).join('');
 }
 function renderRules(){
  $('#ruleRows').innerHTML=P.draft.map((r,i)=>`<div class="rule-row${r.field==='badge_keys'?' tag-rule':''}" data-rule-index="${i}"><span class="rule-index">${String(i+1).padStart(2,'0')}</span><select data-rule-field aria-label="第 ${i+1} 条规则字段">${fieldOptions(r.field)}</select><select data-rule-op aria-label="第 ${i+1} 条规则条件">${typeOps[fields[r.field][1]].map(op=>`<option value="${op}" ${r.op===op?'selected':''}>${ops[op]}</option>`).join('')}</select><div data-value-for="${i}">${valueEditor(r,i)}</div><button type="button" class="icon-button" data-remove-rule="${i}" aria-label="删除第 ${i+1} 条规则" title="删除规则">${icon('x')}</button></div>`).join('')||'<div class="board-empty">未设置筛选规则，采集成功的商品全部通过</div>';
  preview();
 }
 function editRules(){
  const platform=markRuleDialog('#rulesDialog','筛选规则',S.task?.mode);$('#rulesDialog .dialog-header p').textContent=`仅筛选当前${platform.name}任务；保存后作为${platform.name}新任务的默认规则。`;
  if(!S.current)return;P.onSave=null;$('#applyRules').textContent='应用规则';P.draft=JSON.parse(JSON.stringify(state().rules));$('#ruleMode').value=state().mode||'all';alertAt('#rulesAlert','');renderRules();$('#rulesDialog').showModal();
 }
 function showConfig(){const t=S.task;if(!t)return;
  if(t.mode==='shein'){
   $('#guideTitle').textContent='SHEIN 采集配置';$('#guideBody').innerHTML=`<h3>${esc(t.name)}</h3><p>采集类型：${t.sheinPagination?'SHEIN 搜索列表（会话接口分页）':'SHEIN 商品详情（浏览器窗口）'}</p>${t.sheinPagination?`<p>已加载 ${num(t.sheinPagination.pages_fetched)} 批；列表请求 ${num(t.sheinPagination.listing_requests)} 次。跨批次去重，列表异常保留下一批进度。</p>`:''}<p>列表初始化浏览器会话后直接请求接口，不逐页滚动；按实际返回数量采集，不足默认请求数量不视为结束；商品详情在浏览器中逐件打开；每件完成后间隔 15 秒。页面已提供的评分与评论数直接保存，未取得的实时补充跳过。</p><p>验证码自动勾选，题图使用已有冰拓配置识别，再由浏览器点选提交，通过后自动继续采集。每轮最多识别 2 次；识别失败、需要登录或仍受限制时保留窗口和断点，可手动处理后重试。窗口隐藏后可点「SHEIN 浏览器」重新打开。</p><p>店铺资料来自商品页；未返回的配送数据保持空值。</p><p>流程：采集数据 → 筛选数据 → 寻找货源。通过筛选的商品显示到商品筛选中，平台与货源状态分别标识。</p><h3>商品链接</h3><p style="white-space:pre-wrap;overflow-wrap:anywhere">${esc(t.source)}</p>`;$('#guideDialog').showModal();return;
  }$('#guideTitle').textContent='查看采集配置';$('#guideBody').innerHTML=`<h3>${esc(t.name)}</h3><p>采集类型：${t.mode==='walmart'?(t.source_type==='products'?'沃尔玛商品采集':'沃尔玛店铺采集'):t.mode==='category'?(t.categoryPagination?.enabled?'链接采集（自动检测分页，不限制页数）':'链接采集（仅当前页）'):'批量 ASIN'}</p><p>创建时间：${esc(dt(t.createdAt))}</p><p>请求超时：${t.config?esc(t.config.timeout)+' 秒':'历史任务未记录'}</p>${t.mode==='category'?`<p>已读取列表页：${num(t.categoryPagination?.pagesFetched??1)} 页</p>`:''}<h3>采集来源</h3><p style="white-space:pre-wrap;overflow-wrap:anywhere">${esc(t.source)}</p><h3>${rulePlatform(t.mode).name}筛选规则</h3><p>${state().rules.length?esc(state().rules.map(ruleLabel).join('；')):'尚未设置筛选规则'}</p><p>每个唯一商品详情仅请求一次（手动重试除外）；筛选数据直接使用已采集字段。</p>`;$('#guideDialog').showModal();}
 document.addEventListener('click',e=>{
  const picked=e.target.closest('[data-pick]');if(picked)return pick(picked.dataset.pick);
  if(e.target.closest('[data-edit-rules]'))return editRules();
  const remove=e.target.closest('[data-remove-rule]');if(remove){captureDraft();P.draft.splice(Number(remove.dataset.removeRule),1);renderRules();}
 });
 $('#taskPicker').onchange=e=>openTask(e.target.value);
 $('#basicStageDetails').onclick=()=>stageDetails('basic');$('#deepStageDetails').onclick=()=>stageDetails('deep');$('#pipelineLogs').onclick=()=>stageDetails('basic',true);$('#editRules').onclick=editRules;
 $('#pipelineFullDetail').onclick=()=>{if(P.focus)openDetail(P.focus);};$('#taskConfig').onclick=showConfig;
 $('#studioExport').onclick=()=>{if(!S.current||!S.rows.length)return;const link=document.createElement('a');link.href=`/api/tasks/${encodeURIComponent(S.current)}/export`;link.download='Walmart_商品数据.xlsx';link.click();};
 $('#pipelineSearch').oninput=()=>{P.page=1;renderList();};$('#pipelineStatusFilter').onchange=()=>{P.page=1;renderList();};
 $('#pipelinePrevious').onclick=()=>{P.page--;renderList();$('#pipelineProducts').scrollTop=0;};$('#pipelineNext').onclick=()=>{P.page++;renderList();$('#pipelineProducts').scrollTop=0;};
 $('#screeningResultFilter').onchange=()=>{S.page=1;renderRows();};
 $('#addRule').onclick=()=>{captureDraft();if(P.draft.length<30)P.draft.push({field:'price',op:'lte',value:''});renderRules();};
 $('#ruleMode').onchange=preview;
 $('#ruleRows').addEventListener('change',e=>{
  const row=e.target.closest('[data-rule-index]');if(!row)return;captureDraft();const index=Number(row.dataset.ruleIndex),rule=P.draft[index];
  if(e.target.matches('[data-rule-field]')){rule.field=e.target.value;rule.op=typeOps[fields[rule.field][1]][0];rule.value=rule.field==='fulfillment'?defaultFulfillment():rule.field==='badge_keys'?[]:'';renderRules();}
  else if(e.target.matches('[data-rule-op]')){rule.op=e.target.value;rule.value=rule.field==='badge_keys'?(Array.isArray(rule.value)?rule.value:[]):rule.field==='fulfillment'?(currentFulfillmentOptions().some(([key])=>key===rule.value)?rule.value:defaultFulfillment()):rule.op==='between'?['','']:'';renderRules();}else preview();
 });
 $('#ruleRows').addEventListener('input',()=>{captureDraft();preview();});
 $('#rulesForm').onsubmit=async e=>{
  e.preventDefault();captureDraft();const config={mode:$('#ruleMode').value,rules:P.draft.map(rule=>({...rule,value:['empty','present'].includes(rule.op)?null:fields[rule.field][1]==='number'?(Array.isArray(rule.value)?rule.value.map(Number):Number(rule.value)):rule.value}))};
  if(invalidPlatformRules()||P.draft.some(rule=>removedRuleField(rule.field)||rule.field==='badge_keys'&&(!Array.isArray(rule.value)||!rule.value.length))){preview();return;}
  if(P.onSave){
   if(P.saving)return;P.saving=true;$('#applyRules').disabled=true;alertAt('#rulesAlert','');
   try{await P.onSave(config);P.onSave=null;$('#rulesDialog').close();}catch(error){alertAt('#rulesAlert',error.message);}finally{P.saving=false;$('#applyRules').disabled=invalidPlatformRules();}return;
  }
  $('#applyRules').disabled=true;alertAt('#rulesAlert','');
  try{const result=await api(`/api/tasks/${S.current}/screening`,config);S.screening=result.screening;if(result.automationDefaults)S.automationDefaults=result.automationDefaults;if(result.automationDefaultsByPlatform)S.automationDefaultsByPlatform=result.automationDefaultsByPlatform;$('#rulesDialog').close();render(true);await sync(true);toast(`数据筛选完成：通过 ${result.screening.passed} 个，筛除 ${result.screening.rejected} 个。`);}catch(error){alertAt('#rulesAlert',error.message);}finally{$('#applyRules').disabled=false;}
 };
 window.DMCPipeline={focus:()=>P.focus,row:current,image:imageURL,recentProducts,stageMedia,refresh:()=>render(true),ruleLabel,editTaskRules:(config,onSave,mode=S.mode)=>{const platform=markRuleDialog('#rulesDialog','新任务筛选规则',mode);$('#rulesDialog .dialog-header p').textContent=`保存为${platform.name}新任务的默认筛选规则，创建后自动应用。`;P.onSave=onSave;P.draft=JSON.parse(JSON.stringify(config.rules||[]));$('#ruleMode').value=config.mode||'all';$('#applyRules').textContent='保存默认规则';alertAt('#rulesAlert','');renderRules();$('#rulesDialog').showModal();}};
 window.addEventListener('dmc:updated',()=>render());icons();render(true);
})();
