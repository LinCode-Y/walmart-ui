/* Walmart detail inspector. All remote text is escaped. */
(() => {
 const marketing=new Set(['BESTSELLER','SOCIAL_PROOF_PURCHASES_FLAG','SOCIAL_PROOF_ATC_FLAG','CUSTOMER_PICK','ROLLBACK','CLEARANCE','REDUCED_PRICE']);
 const label={BESTSELLER:'畅销 · Best seller',SOCIAL_PROOF_PURCHASES_FLAG:'有近期购买提示',SOCIAL_PROOF_ATC_FLAG:'有加购人数提示',CUSTOMER_PICK:'综合推荐 · Overall pick',ROLLBACK:'Rollback',CLEARANCE:'清仓 · Clearance',REDUCED_PRICE:'Reduced price'};
 const value=v=>v==null?'—':typeof v==='boolean'?(v?'true':'false'):typeof v==='object'?JSON.stringify(v):String(v);
 const cell=v=>esc(value(v));
 const date=v=>v?String(v).slice(0,10):'—';
 const shown=(key,v,wide=false)=>detailItem(key,value(v),wide);
 const section=(title,content,extra='')=>`<section class="wm-detail-section ${extra}"><h3>${esc(title)}</h3>${content}</section>`;
 const empty=text=>`<div class="board-empty">${esc(text)}</div>`;
 const table=(headers,rows)=>`<div class="wm-table-scroll"><table class="detail-table wm-native-table"><thead><tr>${headers.map(h=>`<th>${esc(h)}</th>`).join('')}</tr></thead><tbody>${rows.join('')}</tbody></table></div>`;
 const note=text=>`<p class="detail-note">${esc(text)}</p>`;
 const nativeRows=value=>{
  const rows=[];
  function visit(v,path){
   if(v&&typeof v==='object'&&Object.keys(v).length){for(const [k,x] of Object.entries(v))visit(x,Array.isArray(v)?`${path}[${k}]`:`${path}.${k}`);}
   else rows.push({path,type:v===null?'null':Array.isArray(v)?'array':typeof v,value:v===null?'null':typeof v==='object'?JSON.stringify(v):String(v)});
  }
  visit(value,'native');return rows;
 };
 window.walmartBadgeChips=r=>{
  const badges=(r.badges||[]).filter(b=>marketing.has(b.key));
  return badges.length?`<div class="wm-badge-chips">${badges.slice(0,3).map(b=>`<span class="wm-native-chip" title="${esc(b.key+' · '+(b.id||''))}">${esc(b.text)}</span>`).join('')}${badges.length>3?`<span class="wm-native-chip">+${badges.length-3}</span>`:''}</div>`:'';
 };
 const filter=document.createElement('select');filter.id='nativeBadgeFilter';filter.setAttribute('aria-label','按沃尔玛原生标签筛选');
 filter.innerHTML='<option value="all">全部原生标签</option>';
 const fulfillmentControl=$('#fulfillmentFilter');
 (fulfillmentControl.closest('.dmc-select')||fulfillmentControl).after(filter);
 filter.onchange=()=>{S.page=1;renderRows();};
 window.updateWalmartBadgeFilter=()=>{
  const keys=[...new Set(S.rows.flatMap(r=>(r.badges||[]).map(b=>b.key).filter(k=>marketing.has(k))))].sort();
  const signature=keys.join('|');if(filter.dataset.keys===signature)return;filter.dataset.keys=signature;
  const previous=filter.value;filter.innerHTML='<option value="all">全部原生标签</option>'+keys.map(k=>`<option value="${esc(k)}">${esc(label[k]||k)}</option>`).join('');
  filter.value=keys.includes(previous)?previous:'all';window.DMCSelect?.refresh?.(filter);
 };

 window.renderWalmartDetail=r=>{
  const native=r.walmart_native||{},p=native.product||{},reviews=r.review_summary||{},coverage=r.seller_discovery||{};
  const tabs=[['overview','基本信息',null,'box'],['images','图片',r.images?.length||0,'image'],['variants','变体',r.variants?.length||0,'layers'],['offers','跟卖报价',r.seller_offers?.length||0,'globe'],['badges','原生标签',r.badges?.length||0,'star'],['reviews','评价',r.reviews?.length||0,'book'],['fulfillment','配送与退货',null,'branch'],['attributes','规格',r.attributes?.length||0,'list'],['native','全部原始字段',null,'terminal']];
  if(!tabs.some(t=>t[0]===S.detailTab))S.detailTab='overview';
  $('#detailHeading').textContent=`Walmart · ${r.product_id||r.asin}`;
  $('#detailTabs').setAttribute('role','tablist');$('#detailTabs').setAttribute('aria-label','商品详情分类');$('#detailTabs').setAttribute('aria-orientation','vertical');
  $('#detailTabs').innerHTML=tabs.map(([key,text,count,symbol])=>`<button class="drawer-tab ${S.detailTab===key?'active':''}" role="tab" aria-label="${esc(text)}${count==null?'':' '+count}" title="${esc(text)}" aria-selected="${S.detailTab===key}" aria-controls="detailBody" tabindex="${S.detailTab===key?'0':'-1'}" data-detail-tab="${key}"><span class="wm-detail-nav-icon">${icon(symbol)}</span><span class="wm-detail-nav-label">${esc(text)}</span>${count==null?'':`<span class="wm-detail-nav-count">${count}</span>`}</button>`).join('');
  let html='';
  if(S.detailTab==='overview'){
   const image=r.images?.[0],src=safeURL(image?.large||image?.hires||image?.thumbnail);
   html=`<section class="wm-detail-hero"><div class="detail-summary">${src?`<img src="${src}" data-preview-src="${safeURL(image.hires||image.large||image.thumbnail)}" alt="商品图片" referrerpolicy="no-referrer">`:`<span class="wm-detail-photo-empty">${icon('image')}</span>`}<div><p class="wm-detail-brand">${esc(r.brand||'Walmart')}</p><h3>${esc(r.title||r.product_id)}</h3>${window.walmartBadgeChips(r)}<div class="detail-price">${money(r.price,r.currency)}<span>${esc(r.currency||'USD')}</span></div><p class="wm-detail-quote">${esc(r.price_basis_label||'商品页默认报价')}</p><a class="wm-detail-original" href="${safeURL(r.url)}" target="_blank" rel="noopener noreferrer">Walmart 商品页 ${icon('arrow-up-right')}</a></div></div><dl class="wm-detail-highlights">${shown('运费',money(r.shipping,r.currency))}${shown('配送方式',r.fulfillment)}${shown('评分',r.rating)}${shown('评分人数',r.rating_count)}</dl></section>`;
   html+=`<div class="wm-detail-columns">${section('交易信息',`<dl class="detail-grid">${shown('卖家',r.seller)}${shown('店铺 ID',r.seller_id)}${shown('配送方式',r.fulfillment==='卖家配送'?'SF · 卖家自发货':r.fulfillment)}${shown('可售状态',r.availability)}${shown('限购量（非库存）',r.order_limit)}${shown('已识别店铺',r.seller_count)}${shown('已加载 / 报告报价',`${coverage.loaded_offers??'—'} / ${coverage.reported_offers??'—'}`,true)}${shown('地区',r.delivery_location,true)}</dl>`)}${section('商品参数',`<dl class="detail-grid">${shown('商品 ID',r.product_id)}${shown('品牌',r.brand)}${shown('当前规格',optionsText(r.selected_options),true)}${shown('UPC',r.upc)}${shown('型号',r.model)}${shown('商品重量（g）',r.item_weight_g)}${shown('包装重量（g）',r.package_weight_g)}</dl>`)}</div>`;
   if(r.purchase_signals?.length)html+=section('购买与加购提示',r.purchase_signals.map(s=>`<p class="wm-demand-line">${esc(s.text)}<small>${esc(s.native_key||'原文提示')} · ${s.is_lower_bound?'数量下限':'显示数值'}</small></p>`).join(''));
   html+=`<details class="wm-detail-section wm-detail-fold"><summary>尺寸参数</summary><div>${detailDimensions('商品尺寸',r.dimensions)}${detailDimensions('包装尺寸',r.package_dimensions)}</div></details>`;
   if(r.category_path?.path?.length)html+=section('类目路径',`<p class="description-text">${r.category_path.path.map(x=>esc(x.name)).join(' › ')}</p>`);
   if(r.description)html+=section('商品描述',`<p class="description-text">${esc(r.description)}</p>`);
   html+=`<details class="wm-detail-section wm-detail-fold"><summary>采集信息与标识</summary><dl class="detail-grid">${shown('内部商品 ID',r.internal_product_id)}${shown('商品组 ID',r.abstract_product_id)}${shown('已加载文字评价',r.loaded_review_count)}${shown('评价聚合组',r.review_scope)}${shown('履约依据',r.fulfillment_evidence,true)}${shown('采集时间',dt(r.collected_at),true)}</dl></details>`;
   if(r.warnings?.length)html+=note(r.warnings.join('\n'));
  }else if(S.detailTab==='images'){
   html=r.images?.length?`<div class="gallery">${r.images.map((im,i)=>`<a href="${safeURL(im.hires||im.large)}" target="_blank" rel="noopener noreferrer"><img src="${safeURL(im.large||im.thumbnail||im.hires)}" alt="商品图片 ${i+1}" loading="lazy" referrerpolicy="no-referrer"><span>${i+1} · ${esc(im.alt||'商品图片')}</span></a>`).join('')}</div>`:empty('页面没有返回商品图片');
  }else if(S.detailTab==='variants'){
   html=note('价格与可售状态来自当前页的变体映射；空值保留为空，不用主商品售价代替。')+(r.variants?.length?table(['商品 ID','规格','售价 / 原价','可售状态'],r.variants.map(v=>`<tr class="${v.current?'current':''}"><td><a href="${safeURL(v.url)}" target="_blank" rel="noopener noreferrer">${cell(v.product_id)}</a>${v.current?'<small>当前商品</small>':''}</td><td>${esc(optionsText(v.options))}</td><td>${money(v.price,r.currency)}<small>${v.was_price==null?'':money(v.was_price,r.currency)}</small></td><td>${cell(v.availability)}</td></tr>`)):empty('页面未返回变体映射'));
  }else if(S.detailTab==='offers'){
   html=note(`已加载 ${coverage.loaded_offers??r.seller_offers?.length??0} 份报价，来自 ${coverage.observed??0} 家店铺；源码报告 ${coverage.reported_offers??'未提供'} 份可交易报价。${coverage.complete===false?'当前跟卖详情不完整。':''}数量字段以各自口径保存。`);
   html+=r.seller_offers?.length?table(['卖家 / 店铺 ID','售价 / 运费','履约 / 状态','库存 / 限购','卖家评分','预计送达'],r.seller_offers.map(o=>`<tr><td><a href="${safeURL(o.url)}" target="_blank" rel="noopener noreferrer">${cell(o.name)}</a><small>${cell(o.seller_id)}${o.is_primary?' · 当前报价':''}</small><details><summary>报价标识</summary><code>${cell(o.offer_id)}</code><small>${cell(o.legal_name)}</small></details></td><td>${money(o.price,r.currency)}<small>运费 ${money(o.shipping,r.currency)}</small></td><td>${cell(o.fulfillment==='卖家配送'?'SF 自发货':o.fulfillment)}<small>${cell(o.availability)}</small></td><td>库存 ${cell(o.available_quantity)}<small>限购 ${cell(o.order_limit)}</small></td><td>${cell(o.rating)}<small>${cell(o.review_count)} 条评价</small></td><td>${date(o.delivery_date)}<small>最晚 ${date(o.max_delivery_date)}</small></td></tr>`)):empty('页面未返回有效报价');
  }else if(S.detailTab==='badges'){
   html=note('仅包含当前商品返回的标签，不包含推荐商品。保留未知标签类型；原始 rank 不作为销量排名。')+(r.badges?.length?table(['原生文案','Key / ID','类型 / rank','来源字段'],r.badges.map(b=>`<tr><td>${cell(b.text)}${b.query?`<small>query: ${cell(b.query)}</small>`:''}</td><td><code>${cell(b.key)}</code><small>${cell(b.id)}</small></td><td>${cell(b.type)}<small>rank: ${cell(b.rank)}</small></td><td>${(b.sources||[]).map(x=>`<code>${esc(x)}</code>`).join('<br>')}</td></tr>`)):empty('当前商品未返回标签'));
   html+=`<details class="wm-raw-block"><summary>全部原始标签结构</summary><pre>${esc(JSON.stringify({badges:p.badges,trustBadges:p.trustBadges,fulfillmentBadge:p.fulfillmentBadge},null,2))}</pre></details>`;
  }else if(S.detailTab==='reviews'){
   html=note(`页面评分 ${value(reviews.totalReviewCount??r.rating_count)} 个，文字评价 ${value(reviews.reviewsWithTextCount)} 条，本次加载 ${r.reviews?.length||0} 条。评价关联组 ${r.review_scope||'未提供'}，不认定为当前变体或当前卖家的独立评价。`);
   const stars=[5,4,3,2,1],names={5:'Five',4:'Four',3:'Three',2:'Two',1:'One'};
   html+=`<div class="wm-review-bars">${stars.map(star=>`<div><span>${star} 星</span><strong>${cell(reviews[`ratingValue${names[star]}Count`])}</strong></div>`).join('')}</div>`;
   html+=(r.reviews||[]).map(review=>`<article class="wm-review"><header><strong>${cell(review.rating)} / 5 · ${cell(review.userNickname)}</strong><time>${cell(review.reviewSubmissionTime)}</time></header>${review.reviewTitle?`<h4>${cell(review.reviewTitle)}</h4>`:''}<p>${cell(review.reviewText)}</p><footer>${(review.badges||[]).map(b=>`<span class="wm-native-chip">${cell(b.glassBadge?.text||b.id)}</span>`).join('')}<span>${esc((review.features||[]).map(x=>`${x.name}: ${x.value}`).join(' · '))}</span><span>购买时卖家：${cell(review.sellerName)}</span></footer></article>`).join('')||empty('本次未返回文字评价');
  }else if(S.detailTab==='fulfillment'){
   const loc=r.location_context||{},ret=r.return_policy||{};
   html=`<dl class="detail-grid">${shown('城市',loc.city)}${shown('州 / 邮编',`${loc.stateOrProvinceCode||'—'} / ${loc.postalCode||'—'}`)}${shown('门店 ID',loc.storeIds)}${shown('WFS 标记',r.wfs_enabled)}${shown('可退货',ret.returnable)}${shown('免费退货',ret.freeReturns)}${shown('可到店退货',ret.returnableToStore)}${shown('常规退货期限',ret.returnWindow?`${ret.returnWindow.value} ${ret.returnWindow.unitType}`:null)}${shown('当前退货文案',ret.returnPolicyText,true)}</dl>`;
   html+=table(['履约选项','可用状态','地区','实际库存','限购量','到货区间'],(r.fulfillment_options||[]).map(o=>`<tr><td>${cell(o.type)}${o.selected?'<small>当前选项</small>':''}</td><td>${cell(o.availabilityStatus)}</td><td>${cell(o.locationText)}</td><td>${cell(o.availableQuantity)}</td><td>${cell(o.orderLimit)}</td><td>${date(o.speedDetails?.deliveryDate)}<small>${date(o.speedDetails?.maxDeliveryDate)}</small></td></tr>`));
   html+=note('实际库存字段为空时显示“—”；限购量不作为库存。配送与价格对应本次响应地区。');
  }else if(S.detailTab==='attributes'){
   html=(r.attributes||[]).length?table(['分组','字段','原始值'],r.attributes.map(a=>`<tr><td>${cell(a.group)}</td><td>${cell(a.key)}</td><td>${cell(a.value)}</td></tr>`)):empty('页面未返回规格参数');
  }else{
   const rows=nativeRows(native);
   html=`<div class="wm-native-tools"><input id="wmNativeSearch" type="search" placeholder="搜索字段路径或原始值" aria-label="搜索原生字段"><button class="button secondary compact" id="wmDownloadNative">导出原生 JSON</button></div><p class="detail-note" id="wmNativeCount"></p><div id="wmNativeFields"></div><details class="wm-raw-block"><summary>完整原始 JSON</summary><pre>${esc(JSON.stringify(native,null,2))}</pre></details>`;
   $('#detailBody').innerHTML=html;
   const draw=()=>{const q=$('#wmNativeSearch').value.trim().toLowerCase(),matched=rows.filter(x=>!q||x.path.toLowerCase().includes(q)||String(x.value).toLowerCase().includes(q));$('#wmNativeCount').textContent=`共 ${rows.length} 个原始字段值；匹配 ${matched.length} 个，当前展示前 ${Math.min(400,matched.length)} 个。完整值保存在原生 JSON。`;$('#wmNativeFields').innerHTML=table(['字段路径','类型','原始值'],matched.slice(0,400).map(x=>`<tr><td><code>${esc(x.path)}</code></td><td>${esc(x.type)}</td><td title="${esc(String(x.value))}">${esc(String(x.value).slice(0,240))}</td></tr>`));};
   $('#wmNativeSearch').oninput=draw;$('#wmDownloadNative').onclick=()=>{const url=URL.createObjectURL(new Blob([JSON.stringify(native,null,2)],{type:'application/json;charset=utf-8'})),a=document.createElement('a');a.href=url;a.download=`Walmart_${r.product_id}_native.json`;a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);};draw();return;
  }
  $('#detailBody').innerHTML=html;
 };
 $('#detailTabs').addEventListener('keydown',event=>{if(!['ArrowDown','ArrowUp','Home','End'].includes(event.key)||S.detail?.platform!=='walmart')return;const tabs=[...$('#detailTabs').querySelectorAll('[data-detail-tab]')],index=tabs.indexOf(event.target.closest('[data-detail-tab]'));if(index<0)return;event.preventDefault();const next=event.key==='Home'?0:event.key==='End'?tabs.length-1:(index+(event.key==='ArrowDown'?1:-1)+tabs.length)%tabs.length;tabs[next].click();});
})();
