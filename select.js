/* Searchable single-select controls. Native selects keep form values and change events. */
(() => {
 'use strict';
 const instances=new Map();let nextId=0,active=null,scheduled=false;
 const svg=(name)=>name==='check'?'<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="m4 10 4 4 8-8"/></svg>':name==='search'?'<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><circle cx="8.5" cy="8.5" r="5.5"/><path d="m13 13 4 4"/></svg>':name==='x'?'<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="m6 6 8 8M14 6l-8 8"/></svg>':'<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="m6 8 4 4 4-4"/></svg>';
 const normalized=value=>String(value??'').normalize('NFKC').toLocaleLowerCase().replace(/\s+/g,' ').trim();
 const visible=el=>el.isConnected&&!!el.getClientRects().length;
 function labelFor(select){
  if(select.getAttribute('aria-label'))return select.getAttribute('aria-label');
  const label=select.labels?.[0];
  return (label?[...label.childNodes].filter(n=>n.nodeType===3||n.nodeType===1&&n.tagName==='SPAN').map(n=>n.textContent).join(' ').replace(/\s+/g,' ').trim():'')||'选择选项';
 }
 function highlighted(text,query){
  const fragment=document.createDocumentFragment(),needle=query.trim().split(/\s+/)[0]||'',index=needle?text.toLocaleLowerCase().indexOf(needle.toLocaleLowerCase()):-1;
  if(index<0){fragment.append(document.createTextNode(text));return fragment;}
  fragment.append(document.createTextNode(text.slice(0,index)));
  const mark=document.createElement('mark');mark.textContent=text.slice(index,index+needle.length);fragment.append(mark,document.createTextNode(text.slice(index+needle.length)));return fragment;
 }
 const popover=document.createElement('div');popover.className='dmc-select-popover';popover.setAttribute('popover','manual');
 popover.innerHTML=`<div class="dmc-select-search">${svg('search')}<input type="search" autocomplete="off" spellcheck="false" role="combobox" aria-autocomplete="list" aria-expanded="true"><button type="button" class="dmc-select-clear" aria-label="清空下拉框搜索" hidden>${svg('x')}</button></div><div class="dmc-select-list" role="listbox"></div><div class="dmc-select-empty" hidden>${svg('search')}<strong>没有匹配项</strong><span>换个关键词试试</span></div><footer class="dmc-select-footer"><span></span><span>↑↓ 选择 <i>·</i> Enter 确认</span></footer>`;
 const search=popover.querySelector('input'),list=popover.querySelector('[role="listbox"]'),clear=popover.querySelector('button'),empty=popover.querySelector('.dmc-select-empty'),count=popover.querySelector('footer>span');
 function close(restore=true){
  if(!active)return;
  const previous=active;active=null;
  previous.button.setAttribute('aria-expanded','false');previous.wrapper.classList.remove('is-open');
  if(popover.matches(':popover-open'))popover.hidePopover();
  popover.remove();search.removeAttribute('aria-activedescendant');list.removeAttribute('aria-activedescendant');
  if(restore&&visible(previous.button)&&!previous.button.disabled)previous.button.focus({preventScroll:true});
 }
 function position(){
  if(!active)return;
  const box=active.button.getBoundingClientRect(),margin=10,gap=7,width=Math.min(Math.max(box.width,!active.searchable?128:active.select.id==='taskPicker'?330:270),innerWidth-2*margin);
  if(box.bottom<0||box.top>innerHeight||box.right<0||box.left>innerWidth){close(false);return;}
  const below=innerHeight-box.bottom-margin-gap,above=box.top-margin-gap;
  const up=below<230&&above>below,available=Math.max(100,up?above:below),height=Math.min(370,available);
  popover.style.width=`${width}px`;popover.style.maxHeight=`${height}px`;
  popover.style.left=`${Math.max(margin,Math.min(box.left,innerWidth-width-margin))}px`;
  popover.style.top=up?'auto':`${box.bottom+gap}px`;popover.style.bottom=up?`${innerHeight-box.top+gap}px`:'auto';
  popover.dataset.side=up?'top':'bottom';
 }
 function setActive(index,scroll=true){
  if(!active)return;
  const available=active.matches.filter(x=>!x.disabled);
  active.cursor=available.length?Math.max(0,Math.min(index,available.length-1)):-1;
  const chosen=available[active.cursor];
  list.querySelectorAll('[role="option"]').forEach(el=>el.classList.toggle('is-active',Number(el.dataset.index)===chosen?.index));
  const focusTarget=active.searchable?search:list;
  if(chosen){const id=`${active.id}-option-${chosen.index}`;focusTarget.setAttribute('aria-activedescendant',id);if(scroll)document.getElementById(id)?.scrollIntoView({block:'nearest'});}
  else focusTarget.removeAttribute('aria-activedescendant');
 }
 function renderOptions(preserve=false){
  if(!active)return;
  const prior=preserve?active.matches.filter(x=>!x.disabled)[active.cursor]?.value:null,tokens=normalized(active.query).split(' ').filter(Boolean);
  active.matches=active.options.filter(option=>!option.hidden&&tokens.every(token=>option.search.includes(token)));
  list.replaceChildren();let group=null;
  for(const option of active.matches){
   if(option.group&&option.group!==group){const heading=document.createElement('div');heading.className='dmc-select-group';heading.textContent=option.group;heading.setAttribute('role','presentation');list.append(heading);}group=option.group;
   const el=document.createElement('div');el.className='dmc-select-option';el.id=`${active.id}-option-${option.index}`;el.dataset.index=option.index;el.setAttribute('role','option');el.setAttribute('aria-selected',String(option.value===active.select.value));el.setAttribute('aria-disabled',String(option.disabled));el.title=option.label;
   const text=document.createElement('span');text.append(highlighted(option.label,active.query));el.append(text);
   if(option.value===active.select.value){el.classList.add('is-selected');const check=document.createElement('span');check.className='dmc-select-check';check.innerHTML=svg('check');el.append(check);}
   list.append(el);
  }
  empty.hidden=!!active.matches.length;list.hidden=!active.matches.length;clear.hidden=!active.query;
  count.textContent=tokens.length?`${active.matches.length} / ${active.options.filter(o=>!o.hidden).length} 项`:`共 ${active.matches.length} 项`;
  const available=active.matches.filter(x=>!x.disabled),target=available.findIndex(x=>x.value===(prior??active.select.value));
  setActive(target>=0?target:0,false);position();
 }
 function open(instance,query=''){
  if(instance.select.matches(':disabled')||!visible(instance.button))return;
  close(false);instance.sync();active=instance;if(!instance.searchable)query='';active.query=query;active.matches=[];active.cursor=-1;
  const owner=instance.select.closest('dialog[open]')||document.body;owner.append(popover);
  list.id=`${instance.id}-list`;list.setAttribute('aria-label',`${instance.label}选项`);search.setAttribute('aria-label',`搜索${instance.label}`);search.setAttribute('aria-controls',list.id);
  search.placeholder=instance.select.dataset.searchPlaceholder||(instance.select.id==='taskPicker'?'搜索任务名称 / ID…':instance.select.hasAttribute('data-rule-field')?'搜索字段，如品牌、尺寸…':'输入关键词搜索…');
  search.value=query;search.parentElement.hidden=!instance.searchable;list.tabIndex=instance.searchable?-1:0;popover.classList.toggle('no-search',!instance.searchable);instance.button.setAttribute('aria-expanded','true');instance.wrapper.classList.add('is-open');
  popover.showPopover();renderOptions();(instance.searchable?search:list).focus({preventScroll:true});
  const selected=list.querySelector('[aria-selected="true"]');if(!query)selected?.scrollIntoView({block:'nearest'});
 }
 function choose(index){
  if(!active)return;const instance=active,option=instance.options[index];if(!option||option.disabled)return;
  const native=instance.select,old=native.value,rule=native.closest('[data-rule-index]')?.dataset.ruleIndex;
  const ruleKind=['data-rule-field','data-rule-op','data-rule-value'].find(name=>native.hasAttribute(name));
  close(false);native.value=option.value;instance.sync();
  if(old!==native.value){native.dispatchEvent(new Event('input',{bubbles:true}));native.dispatchEvent(new Event('change',{bubbles:true}));}
  queueMicrotask(()=>{refresh();const replacement=native.isConnected?native:native.id?document.getElementById(native.id):rule!=null&&ruleKind?document.querySelector(`#ruleRows [data-rule-index="${rule}"] select[${ruleKind}]`):null;const next=instances.get(replacement);if(next&&visible(next.button)&&!next.button.disabled)next.button.focus({preventScroll:true});});
 }
 class SearchSelect{
  constructor(select){
   this.select=select;this.searchable=select.dataset.searchable!=='false';this.label=labelFor(select);this.id=`dmc-select-${++nextId}`;this.options=[];this.query='';this.matches=[];this.cursor=-1;
   this.wrapper=document.createElement('div');this.wrapper.className='dmc-select';this.wrapper.dataset.selectId=select.id||'';
   this.button=document.createElement('button');this.button.type='button';this.button.className='dmc-select-trigger';this.button.setAttribute('role','combobox');this.button.setAttribute('aria-haspopup','listbox');this.button.setAttribute('aria-expanded','false');this.button.setAttribute('aria-controls',`${this.id}-list`);this.button.setAttribute('aria-label',this.label);
   this.button.innerHTML=`<span class="dmc-select-value"></span><span class="dmc-select-arrow">${svg('down')}</span>`;
   select.before(this.wrapper);this.wrapper.append(select,this.button);select.classList.add('dmc-select-native');select.setAttribute('aria-hidden','true');select.tabIndex=-1;
   this.button.addEventListener('click',()=>active===this?close():open(this));
   this.button.addEventListener('keydown',event=>{
    if(['ArrowDown','ArrowUp','Enter',' '].includes(event.key)){event.preventDefault();open(this);if(event.key==='ArrowUp')setActive(this.matches.filter(x=>!x.disabled).length-1);}
    else if(this.searchable&&event.key.length===1&&!event.ctrlKey&&!event.metaKey&&!event.altKey&&!event.isComposing){event.preventDefault();open(this,event.key);}
   });
   this.sync();
  }
  sync(){
   const select=this.select;
   if(active===this&&(!select.isConnected||select.matches(':disabled')||select.hidden||!visible(this.wrapper)))close(false);
   const options=[...select.options].map((o,index)=>({index,value:o.value,label:o.label||o.textContent,disabled:o.disabled||o.parentElement?.tagName==='OPTGROUP'&&o.parentElement.disabled,hidden:o.hidden||o.parentElement?.hidden,group:o.parentElement?.tagName==='OPTGROUP'?o.parentElement.label:'',search:normalized(`${o.label||o.textContent} ${o.value} ${o.dataset.search||''}`)}));
   const key=JSON.stringify(options),changed=key!==this.key;this.key=key;this.options=options;
   const label=select.selectedOptions[0]?.label||select.dataset.placeholder||'请选择';
   if(this.button.querySelector('.dmc-select-value').textContent!==label)this.button.querySelector('.dmc-select-value').textContent=label;
   this.button.title=select.title||label;this.button.disabled=select.matches(':disabled');this.wrapper.hidden=select.hidden;
   this.button.setAttribute('aria-required',String(select.required));this.button.setAttribute('aria-invalid',select.getAttribute('aria-invalid')||'false');
   if(active===this&&(changed||this.value!==select.value))renderOptions(true);
   this.value=select.value;
  }
 }
 function refresh(){
  for(const [select,instance] of instances){if(!select.isConnected){if(active===instance)close(false);instances.delete(select);}else instance.sync();}
  document.querySelectorAll('select:not([multiple])').forEach(select=>{if(!instances.has(select)&&!select.hasAttribute('data-native-select')&&(!select.size||select.size===1))instances.set(select,new SearchSelect(select));});
 }
 function schedule(){if(scheduled)return;scheduled=true;queueMicrotask(()=>{scheduled=false;refresh();});}
 search.addEventListener('input',()=>{if(active){active.query=search.value;renderOptions();}});
 clear.addEventListener('click',()=>{if(active){active.query='';search.value='';renderOptions();search.focus({preventScroll:true});}});
 popover.addEventListener('pointerdown',event=>{if(event.target.closest('[role="option"],.dmc-select-clear'))event.preventDefault();});
 list.addEventListener('click',event=>{const option=event.target.closest('[role="option"]');if(option)choose(Number(option.dataset.index));});
 list.addEventListener('pointermove',event=>{if(!active)return;const option=event.target.closest('[role="option"]');if(!option||option.getAttribute('aria-disabled')==='true')return;const index=active.matches.filter(x=>!x.disabled).findIndex(x=>x.index===Number(option.dataset.index));if(index>=0)setActive(index,false);});
 popover.addEventListener('keydown',event=>{
  if(event.target!==search&&event.target!==list)return;
  if(!active||event.isComposing)return;
  if(['ArrowDown','ArrowUp','Enter','Escape','Tab'].includes(event.key)){event.preventDefault();event.stopPropagation();}
  if(event.key==='ArrowDown')setActive(active.cursor+1);
  else if(event.key==='ArrowUp')setActive(active.cursor-1);
  else if(event.key==='Enter'){const option=active.matches.filter(x=>!x.disabled)[active.cursor];if(option)choose(option.index);}
  else if(event.key==='Escape')close();
  else if(event.key==='Tab'){
   const owner=active.select.closest('dialog[open]')||document.body,origin=active.button;
   const items=[...owner.querySelectorAll('button:not(:disabled),input:not(:disabled),select:not(:disabled),textarea:not(:disabled),a[href],[tabindex="0"]')].filter(el=>!popover.contains(el)&&el.tabIndex>=0&&visible(el));
   const index=items.indexOf(origin),target=items[index+(event.shiftKey?-1:1)]||items[event.shiftKey?items.length-1:0];close(false);target?.focus();
  }
 });
 document.addEventListener('pointerdown',event=>{if(active&&!popover.contains(event.target)&&!active.button.contains(event.target))close(false);},true);
 document.addEventListener('focusin',event=>{if(active&&!popover.contains(event.target)&&event.target!==active.button)close(false);});
 document.addEventListener('cancel',event=>{if(active){event.preventDefault();close();}},true);
 document.addEventListener('close',()=>{if(active&&!active.select.closest('dialog[open]')&&popover.parentElement?.tagName==='DIALOG')close(false);},true);
 document.addEventListener('change',event=>instances.get(event.target)?.sync());
 document.addEventListener('reset',schedule,true);
 window.addEventListener('resize',()=>{if(active)position();});
 document.addEventListener('scroll',event=>{if(active&&!popover.contains(event.target)){if(visible(active.button))position();else close(false);}},true);
 const observer=new MutationObserver(records=>{
  if(active&&!active.select.isConnected)close(false);
  if(records.some(record=>{
   const el=record.target.nodeType===1?record.target:record.target.parentElement;
   if(el?.matches('select,option,optgroup,dialog,fieldset')||el?.closest('select'))return true;
   if(record.type==='attributes')return record.attributeName==='hidden'&&active&&el.contains(active.select);
   return [...record.addedNodes,...record.removedNodes].some(n=>n.nodeType===1&&(n.matches('select,.dmc-select')||n.querySelector('select')));
  }))schedule();
 });
 observer.observe(document.body,{subtree:true,childList:true,characterData:true,attributes:true,attributeFilter:['disabled','hidden','selected','label','value','open','required','aria-label']});
 window.addEventListener('dmc:updated',refresh);
 window.DMCSelect={refresh,close:()=>close()};refresh();
})();
