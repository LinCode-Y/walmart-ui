/* Automatic task setup and animations derived only from persisted progress. */
(() => {
 let seenTask=null, sequence=null;
 const automatic=()=>S.task?.automation?.enabled&&activeStatuses.includes(S.task.status);
 function savedConfig(){
  const platform=rulePlatform(S.mode).key,saved=S.automationDefaultsByPlatform?.[platform]||(platform==='amazon'?S.automationDefaults:null)||{},source=saved.sourcing||{};
  return {enabled:true,screening:JSON.parse(JSON.stringify(saved.screening||{mode:'all',rules:[]})),sourcing:{min_similarity:source.min_similarity??.8,exchange_rate:source.exchange_rate??6.68,freight_per_g:source.freight_per_g??null,weight_basis:source.weight_basis||'item'}};
 }
 const config=()=>({...savedConfig(),use_saved_defaults:true});
 function renderSetup(){
  const c=savedConfig(),platform=rulePlatform(S.mode),rules=c.screening.rules||[];
  $('#taskSetupPlatform').textContent=platform.label;$('#taskSetupPlatform').className=`rule-platform-tag ${platform.key}`;
  const summary=rules.length?rules.map(window.DMCPipeline.ruleLabel).join('；'):'不设置规则，采集成功的商品全部通过';
  $('#taskScreeningSummary').textContent=rules.length?`${rules.length} 条 · ${summary}`:summary;$('#taskScreeningSummary').title=summary;
  $('#taskSourcingSummary').textContent=`相似度 ≥ ${c.sourcing.min_similarity} · 汇率 ${c.sourcing.exchange_rate}${c.sourcing.freight_per_g!=null?' · 运费 ¥'+c.sourcing.freight_per_g+'/g':''}`;
  $('#taskScreeningRules').setAttribute('aria-label',`提前设置${platform.name}筛选规则`);$('#taskSourcingRules').setAttribute('aria-label',`提前设置${platform.name}货源规则`);
 }
 async function saveDefault(part,value,mode){
  const platform=rulePlatform(mode),result=await api('/api/automation-defaults',{platform:platform.key,[part]:value});
  S.automationDefaults=result.automationDefaults;S.automationDefaultsByPlatform=result.automationDefaultsByPlatform;
  updateTaskRuleLabel();renderSetup();toast(`${platform.name}${part==='screening'?'筛选规则':'货源参数'}已保存，新任务自动使用。`);
 }
 $('#taskScreeningRules').onclick=()=>{const mode=S.mode;window.DMCPipeline.editTaskRules(savedConfig().screening,value=>saveDefault('screening',value,mode),mode);};
 $('#taskSourcingRules').onclick=()=>{const mode=S.mode;window.DMCSource.editDefaultConfig(savedConfig().sourcing,value=>saveDefault('sourcing',value,mode),mode);};
 function flight(event){
  if(document.hidden||S.view!=='workspace'||document.querySelector('dialog[open]')||matchMedia('(prefers-reduced-motion: reduce)').matches)return;
  const r=S.rows.find(r=>r.asin===event.asin);if(!r?.image)return;
  const from=event.kind==='screened'?'basic':'deep',to=event.kind==='screened'?'deep':'source';
  if(event.kind==='screened'&&!event.passed)return;
  const a=$(`#${from}StageGallery`),b=$(`#${to}StageGallery`);
  if(!a||!b||!a.getClientRects().length||!b.getClientRects().length)return;
  const start=a.getBoundingClientRect(),end=b.getBoundingClientRect();
  const img=document.createElement('img');img.className='pipeline-flying-thumb';img.src=r.image;img.alt='';img.referrerPolicy='no-referrer';
  img.style.left=`${start.left+start.width/2-26}px`;img.style.top=`${start.top+start.height/2-26}px`;document.body.append(img);
  const animation=img.animate([{transform:'translate(0,0) scale(.7)',opacity:0},{offset:.15,opacity:1},{transform:`translate(${end.left+end.width/2-start.left-start.width/2}px,${end.top-start.top}px) scale(1)`,opacity:0}],{duration:1000,easing:'cubic-bezier(.2,.7,.25,1)'});
  animation.onfinish=()=>img.remove();animation.oncancel=()=>img.remove();
 }
 function progress(id,done,total,active,label){
  const card=$(`#${id}Stage`);card.classList.toggle('stage-running',!!active);
  let el=card.querySelector('.stage-live-progress');if(!el){el=document.createElement('div');el.className='stage-live-progress';card.querySelector('footer').before(el);}
  const percent=total?Math.min(100,Math.round(done/total*100)):0;
  el.innerHTML=`<div class="stage-progress-track" role="progressbar" aria-label="${esc(label)}" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${percent}"><i style="width:${percent}%"></i></div>`;
 }
 function render(){
  const t=S.task,d=S.screening||{},s=S.sourcing||{},flow=t?.workflow,auto=automatic(),paused=['paused','pausing','stopping'].includes(t?.status);
  const collecting=activeStatuses.includes(t?.collectionStatus||t?.status)&&flow?.phase!=='source';
  const retry=t?.retry?.active&&!t.retry.continue&&t.retry.total>0;
  progress('basic',(retry?t.retry.processed:t?.processed)||0,(retry?t.retry.total:t?.total)||0,collecting&&!paused,retry?'正在重试异常商品':collecting?'正在采集商品':'商品数据采集');
  if(t?.sheinPagination&&!t.sheinPagination.done&&collecting&&!paused){const bar=$('#basicStage .stage-progress-track');bar.removeAttribute('aria-valuenow');bar.setAttribute('aria-valuetext','列表持续加载中');bar.classList.add('list-loading');bar.querySelector('i').style.width='35%';}
  progress('deep',d.processed||0,t?.total||d.eligible||0,auto&&collecting&&!paused,auto&&collecting?'采集成功后自动筛选':d.rules?.length?`${d.rules.length} 条规则 · 自动判定`:'无条件限制 · 全部通过');
  // Failed collection rows never enter screening; once collection ends use eligible count.
  if(!collecting)progress('deep',d.processed||0,d.eligible||0,false,'数据筛选进度');
  const sourcing=['queued','running'].includes(s.batch?.status);
  progress('source',s.processed||0,s.eligible||0,sourcing&&!paused,sourcing?'正在寻源与计算利润':`利润已计算 ${s.profit_ready||0} 个`);
  $$('.stage-connector').forEach((el,i)=>el.classList.toggle('flowing',!paused&&(i===0?auto&&collecting:sourcing)));
  if(auto){
   $('#currentTaskStatus').outerHTML=`<span id="currentTaskStatus" class="badge ${paused?'warning':'info'}"><i></i>${paused?esc(jobLabels[t.status][0]):flow?.phase==='source'?'自动寻源中':'自动运行中'}</span>`;
   $('#editRules').disabled=true;
   if(collecting){$('#deepStageStatus').textContent=paused?'已暂停':'自动筛选中';if(!sourcing)$('#sourceStageStatus').textContent='等待通过的商品';}
  }
  if(s.batch?.status==='completed'&&s.matched>s.profit_ready)$('#sourceStageStatus').textContent='有利润待补充';
  if(seenTask!==S.current){seenTask=S.current;sequence=flow?.sequence??0;return;}
  const events=(flow?.events||[]).filter(e=>e.seq>(sequence??0));sequence=flow?.sequence??0;
  const taskId=S.current;
  events.filter(e=>['screened','source-enter'].includes(e.kind)).slice(-4).forEach((event,i)=>setTimeout(()=>{if(S.current===taskId)flight(event);},i*150));
 }
 window.DMCAutomation={taskConfig:config,renderSetup};
 window.addEventListener('dmc:new-task',renderSetup);
 window.addEventListener('dmc:updated',()=>{render();if($('#taskDialog').open)renderSetup();});render();renderSetup();
})();
