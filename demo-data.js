/* UI preview fixtures. All requests below stay inside the browser. */
(() => {
 const liveFetch=window.fetch.bind(window);
 const data=liveFetch('/demo-products.json').then(r=>r.json()).then(rows=>{task.total=task.processed=task.success=rows.length;task.walmart.discovered=task.walmart.processed=rows.length;return rows;});
 const config={enabled:true,screening:{mode:'all',rules:[{field:'price',op:'gte',value:10}]},sourcing:{min_similarity:.8,exchange_rate:6.68,freight_per_g:null,weight_basis:'item'}};
 const task={id:'demo-task',name:'沃尔玛商品采集 · 界面演示',mode:'walmart',source_type:'products',status:'completed',collectionStatus:'completed',createdAt:'2026-12-08T10:00:00+08:00',finishedAt:'2026-12-08T10:02:00+08:00',version:1,total:2,processed:2,success:2,failed:0,pending:0,productRequests:2,requests:2,source:'1443970311\n20999506827',stage:'已完成',canDelete:true,expand_sellers:false,automation:config,walmart:{discovered:2,processed:2,pending:0,failed:0},workflow:{phase:'completed',events:[]}};
 const selection=new Map();
 const result=value=>new Response(JSON.stringify(value),{status:200,headers:{'Content-Type':'application/json'}});
 function sourceFor(row,index){
  const cost=Number((row.price*.45).toFixed(2)),purchase=Number((cost*6.68).toFixed(2));
  const profit={ready:true,profit_usd:Number((row.price-cost).toFixed(2)),margin_percent:55,purchase_cny:purchase,freight_cny:0,freight_per_g:null,cost_usd:cost};
  return {status:'found',has_source:true,matched_count:3,best_similarity:.92,chosen:{id:'demo-offer-'+index,title:row.title,image:row.image,supplier:'演示供应商',price:String(purchase),minimum:1,similarity:.92,url:'https://www.1688.com/'},profit};
 }
 function libraryRows(rows){return rows.map((row,index)=>({...row,image:row.image,preview_image:row.image,task_id:task.id,task_name:task.name,source_status:'found',source_status_label:'有货源',has_source:true,similarity:.92,purchase_cny:sourceFor(row,index).profit.purchase_cny,profit_usd:sourceFor(row,index).profit.profit_usd,margin_percent:55,profit_ready:true,matched_count:3,review_status:selection.get(row.asin)||'pending',updated_at:task.finishedAt,saved_at:task.finishedAt,source_image:row.image}));}
 window.fetch=async(input,options={})=>{
  const url=new URL(typeof input==='string'?input:input.url,location.href);
  if(!url.pathname.startsWith('/api/'))return liveFetch(input,options);
  const rows=await data,path=url.pathname,body=options.body?JSON.parse(options.body):{};
  const screening={mode:'all',rules:config.screening.rules,eligible:rows.length,processed:rows.length,passed:rows.length,rejected:0,pending:0,appliedAt:task.finishedAt,results:Object.fromEntries(rows.map(row=>[row.asin,{passed:true,checks:[]}]))};
  const sourcing={config:config.sourcing,eligible:rows.length,processed:rows.length,matched:rows.length,unmatched:0,errors:0,profit_ready:rows.length,search_requests:rows.length,batch:{status:'completed',total:rows.length,processed:rows.length},items:Object.fromEntries(rows.map((row,i)=>[row.asin,sourceFor(row,i)]))};
  if(path==='/api/state')return result({tasks:[task],token:'ui-preview',version:'2.1.0',settings:{zipcode:'95829',timeout:30},session:{cached:false},sourcingEnvironment:{ready:true},automationDefaults:config,automationDefaultsByPlatform:{walmart:config},library:{count:rows.length,revision:1,platformCounts:{walmart:rows.length}},walmartCollectionSupported:true,walmartProductCollectionSupported:true});
  if(path==='/api/automation-defaults'){Object.assign(config,body);return result({savedPlatform:'walmart',automationDefaults:config,automationDefaultsByPlatform:{walmart:config}});}
  if(path==='/api/library/selection')return result({asins:rows.map(row=>row.asin),total:rows.length});
  if(path==='/api/library'){
   const q=(url.searchParams.get('q')||'').toLowerCase();let items=libraryRows(rows).filter(row=>[row.title,row.product_id,row.brand].some(v=>v.toLowerCase().includes(q)));
   if(url.searchParams.get('source')&&!['all','found'].includes(url.searchParams.get('source')))items=[];
   return result({items,total:items.length,page:1,pages:1,pageSize:20,sources:[{task_id:task.id,task_name:task.name}],revision:1,reviewFilterSupported:true,bulkActionsSupported:true,platformFilterSupported:true,unavailable_selected:[]});
  }
  if(path.startsWith('/api/library/')&&!path.endsWith('export')){
   const row=rows.find(r=>path.split('/')[3]===r.asin)||rows[0],index=rows.indexOf(row),summary=sourceFor(row,index);
   return result({product:row,entry:libraryRows(rows)[index],sourcing:{summary,config:config.sourcing,offers:[summary.chosen],record:{status:'OK'}}});
  }
  if(path.endsWith('/stores'))return result({stores:rows.map((row,i)=>({id:row.seller_id,name:row.seller,url:'https://www.walmart.com/',state:'completed',pages:1,product_ids:[row.product_id],rating:4.8,review_count:32}))});
  if(path.includes('/products/'))return result(rows.find(r=>path.endsWith('/'+r.asin))||rows[0]);
  if(path.endsWith('/screening')){config.screening={mode:body.mode||'all',rules:body.rules||[]};task.version++;return result({screening,automationDefaults:config,automationDefaultsByPlatform:{walmart:config}});}
  if(path.includes('/sourcing/')){const row=rows.find(r=>path.endsWith('/'+r.asin))||rows[0],summary=sourceFor(row,rows.indexOf(row));return result({product:row,summary,offers:[summary.chosen],config:config.sourcing});}
  if(path==='/api/tasks/demo-task')return result({task,products:rows,logs:[{time:task.finishedAt,level:'success',message:'界面演示数据已加载'}],screening,sourcing});
  if(path==='/api/tasks')return result({task});
  return new Response(JSON.stringify({error:'这是界面预览，当前操作不执行真实采集或下载。'}),{status:400,headers:{'Content-Type':'application/json'}});
 };
})();
