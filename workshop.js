(function () {
  'use strict';
  const H=window.PhoneHardware, $=id=>document.getElementById(id);
  const esc=s=>String(s).replace(/[&<>"']/g,ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
  const fmt=n=>Math.round(n).toLocaleString('uk-UA');
  let initialized=false, current, model, locked=false, onEdit, getBuilds=()=>[], tab='hardware', angle=-18, tilt=-7, scene='day';
  let editorSelection='camera:0';
  const groups=[['hardware','Залізо'],['body','Корпус'],['display','Дисплей'],['camera','Камери'],['design','Дизайн']];
  const titles={body:'Матеріал корпуса',bodySize:'Габарити корпуса',cpu:'Процесор',panel:'Тип матриці',screen:'Роздільність',refresh:'Частота оновлення',displaySize:'Діагональ дисплея',bezel:'Ширина рамок',ram:'Оперативна пам’ять',battery:'Батарея',cooling:'Охолодження',storageCapacity:'Накопичувач · обсяг',storageType:'Накопичувач · тип',sensorMaker:'Виробник сенсора',sensorSize:'Розмір основної матриці',lens:'Оптика основної камери',cameraMP:'Основна камера',cameraCount:'Кількість задніх камер',zoom:'Телефото / перископ',frontMP:'Фронтальна камера',plate:'Плита під камерами',finish:'Покриття кришки',shape:'Форма кутів',edges:'Краї дисплея',frontCamera:'Тип фронталки'};
  const select=key=>`<label class="config-field" for="cfg-${key}"><span>${titles[key]}</span><select id="cfg-${key}" data-field="${key}">${H.parts[key].map(p=>`<option value="${p.id}">${p.name} · ${fmt(p.price)} ₴</option>`).join('')}</select></label>`;
  const toggle=(key,label,note='')=>`<label class="config-toggle"><span>${label}${note?`<small>${note}</small>`:''}</span><input type="checkbox" data-field="${key}" id="cfg-${key}"><i></i></label>`;
  const range=(key,label,min,max,step=1)=>`<label class="config-range" for="cfg-${key}"><span>${label}<output id="out-${key}"></output></span><input type="range" id="cfg-${key}" data-field="${key}" min="${min}" max="${max}" step="${step}"></label>`;
  const color=(key,label)=>`<label class="config-color" for="cfg-${key}"><span>${label}</span><input type="color" id="cfg-${key}" data-field="${key}"><output id="out-${key}"></output></label>`;
  const heading=(text,note='')=>`<div class="config-heading"><b>${text}</b>${note?`<p>${note}</p>`:''}</div>`;
  function initialize() {
    initialized=true;
    $('parts-list').innerHTML=`<div class="config-tabs" role="tablist" aria-label="Розділи конструктора">${groups.map(([id,label])=>`<button role="tab" data-config-tab="${id}" id="tab-${id}" aria-controls="panel-${id}">${label}</button>`).join('')}</div>
      <div class="config-panels">
      <section class="config-section" id="panel-hardware" role="tabpanel" aria-labelledby="tab-hardware">${heading('Серце прототипу','Справжні назви, ігрові ціни й оцінки. Комбінації комплектуючих вільні.')}<label class="config-field"><span>Пошук процесора</span><input type="search" id="cpu-search" placeholder="Snapdragon, Tensor, 8400…" aria-label="Пошук процесора"></label><label class="config-field"><span>Виробник</span><select id="cpu-brand"><option value="all">Усі виробники</option>${[...new Set(H.parts.cpu.map(p=>p.brand))].map(b=>`<option>${b}</option>`).join('')}</select></label>${select('cpu')}<p id="cpu-description" class="config-note"></p>${select('ram')}${select('storageCapacity')}${select('storageType')}<p class="config-note">Обсяг сховища збільшує місткість, а не FPS. Тип NAND впливає на підвантаження сцен.</p>${select('battery')}${select('cooling')}</section>
      <section class="config-section" id="panel-body" role="tabpanel" aria-labelledby="tab-body">${heading('Жодних готових корпусів','Матеріал, розмір і колір обираються незалежно. Екран автоматично підганяється під фізичні габарити.')}${select('body')}${select('bodySize')}${color('color','Колір корпуса')}<div class="color-palette">${['#92c9b8','#25332e','#d9ded9','#b9a3d1','#dab987','#d7917c','#5386a4','#eee6cf'].map(c=>`<button data-color="${c}" style="--swatch:${c}" aria-label="Колір ${c}"></button>`).join('')}</div>${select('finish')}${select('shape')}<p class="config-note" id="dimensions-note"></p></section>
      <section class="config-section" id="panel-display" role="tabpanel" aria-labelledby="tab-display">${heading('Екран без компромісів')}${select('panel')}${select('displaySize')}${select('screen')}${select('refresh')}${select('bezel')}${select('edges')}${heading('Фронтальна сторона')}${select('frontCamera')}${select('frontMP')}${range('frontX','Фронталка · по горизонталі',12,88)}${range('frontY','Фронталка · від верхнього краю',4,18)}${toggle('island','Динамічний острів','+260 ₴ · змінює виріз і HUD')}${heading('Звук і зв’язок')}${toggle('stereo','Стереодинаміки','+180 ₴ · трохи більше споживання')}${toggle('nfc','NFC','+100 ₴ · антена всередині')}${toggle('wireless','Бездротова зарядка','+450 ₴ · котушка під кришкою')}</section>
      <section class="config-section" id="panel-camera" role="tabpanel" aria-labelledby="tab-camera">${heading('Власна оптична система','Донори — натхнення для набору, не точна специфікація справжнього телефона. Кожен параметр можна змінити.')}<label class="config-field"><span>Донорський набір</span><select data-field="cameraKit" id="cfg-cameraKit">${H.kits.map(k=>`<option value="${k.id}">${k.name}</option>`).join('')}</select></label>${select('cameraCount')}${select('sensorMaker')}${select('sensorSize')}${select('cameraMP')}${select('lens')}${select('zoom')}${toggle('ois','Оптична стабілізація / OIS','+420 ₴ · менше змазу вночі')}${toggle('variableAperture','Змінна діафрагма','+850 ₴ · вдень автоматично прикривається')}${range('aperture','Діафрагма об’єктива / f',1.4,4,.05)}${toggle('lidar','LiDAR / сенсор глибини','+850 ₴ · окремий модуль на кришці')}<button class="button secondary config-photo-button" type="button">Відкрити фотопорівняння ↗</button></section>
      <section class="config-section" id="panel-design" role="tabpanel" aria-labelledby="tab-design">${heading('Твій дизайн, буквально','Перетягуй об’єктиви. Верхні 45% корпуса — зона камер; нижче залишається місце для батареї. Стрілки клавіатури теж працюють.')}<label class="config-field"><span>Стартове розташування</span><select id="camera-layout"><option value="custom">Вручну</option value="triangle">Трикутник</option><option value="vertical">Вертикаль</option><option value="horizontal">Горизонталь</option><option value="square">Квадрат</option><option value="diagonal">Діагональ</option></select></label><div class="camera-editor" id="camera-editor" aria-label="Редактор положення задніх камер"><div class="editor-camera-zone"></div><span class="editor-hint">ПЕРЕТЯГНИ ОБ’ЄКТИВИ</span><div id="editor-lenses"></div><span class="editor-battery">ЗОНА БАТАРЕЇ</span></div><p class="config-note">Модулі автоматично розсуваються, щоб не перетинатися. Під кришкою вони будуть на цих самих місцях.</p>${select('plate')}${color('plateColor','Колір плити')}${color('ringColor','Колір кілець')}${range('platePadding','Відступ плити / мм',0,10,.5)}${range('lensScale','Масштаб кілець',.75,1.25,.05)}${range('flashX','Спалах · по горизонталі',8,92)}${range('flashY','Спалах · по вертикалі',6,43)}<label class="config-field"><span>Гравіювання / до 22 символів</span><input type="text" maxlength="22" id="cfg-engraving" data-field="engraving" placeholder="PHONE LAB"></label>${toggle('accentStripe','Контрастна смуга','+80 ₴')}${toggle('led','Світловий індикатор на кришці','+140 ₴ · витрачає заряд')}<button type="button" class="button secondary" id="show-rear">Показати задню панель ↗</button></section>
      </div><div class="config-lock-note" id="config-lock-note" hidden>Тест триває — усі параметри зафіксовано.</div>`;
    $('camera-editor').insertAdjacentHTML('beforebegin',`<div class="editor-item-toggles" role="group" aria-label="Елементи на задній панелі"><button type="button" data-editor-select="flash">Спалах</button><button type="button" data-editor-toggle="lidar" aria-pressed="false">LiDAR</button><button type="button" data-editor-toggle="accentStripe" aria-pressed="false">Смуга</button><button type="button" data-editor-toggle="led" aria-pressed="false">Індикатор</button></div>`);
    $('camera-editor').insertAdjacentHTML('afterbegin',`<button type="button" id="editor-stripe" class="editor-stripe" data-drag-item="stripe" aria-label="Смуга: перетягуй або рухай стрілками" hidden><span>СМУГА</span></button><div id="editor-details"><button type="button" class="editor-detail editor-flash" data-drag-item="flash" aria-label="Спалах: перетягуй або рухай стрілками"></button><button type="button" class="editor-detail editor-lidar" data-drag-item="lidar" aria-label="LiDAR: перетягуй або рухай стрілками" hidden></button><button type="button" class="editor-detail editor-led" data-drag-item="led" aria-label="Індикатор: перетягуй або рухай стрілками" hidden></button></div>`);
    $('camera-editor').insertAdjacentHTML('afterend',`<p class="editor-selection-note" id="editor-selection-note" aria-live="polite"></p><details class="editor-position-controls"><summary>Точні координати й розмір смуги</summary><div id="editor-position-fields"></div></details>`);
    ['flashX','flashY'].forEach(key=>$('editor-position-fields').appendChild($('cfg-'+key).closest('label')));
    $('editor-position-fields').insertAdjacentHTML('beforeend',`${range('lidarX','LiDAR · по горизонталі',8,92)}${range('lidarY','LiDAR · по вертикалі',6,43)}${range('ledX','Індикатор · по горизонталі',8,92)}${range('ledY','Індикатор · по вертикалі',8,92)}${range('stripeX','Смуга · по горизонталі',0,100,.5)}${range('stripeY','Смуга · по вертикалі',0,100)}${range('stripeWidth','Ширина смуги / %',2,40)}${range('stripeHeight','Довжина смуги / %',10,100)}${range('stripeAngle','Кут смуги',-90,90)}`);
    $('panel-design').querySelector('.config-heading p').textContent='Перетягуй камери, спалах, LiDAR, смугу та індикатор. Камери й сенсори розташовуються у верхній зоні, а декор — по всій кришці. Стрілки рухають обраний елемент, Shift прискорює рух.';
    $('camera-editor').querySelector('.editor-hint').textContent='ПЕРЕТЯГУЙ ЕЛЕМЕНТИ';
    $('parts-list').addEventListener('click',e=>{
      const t=e.target.closest('[data-config-tab]');if(t){tab=t.dataset.configTab;updateTabs();return;}
      const swatch=e.target.closest('[data-color]');if(swatch&&!locked)onEdit('color',swatch.dataset.color);
      const toggle=e.target.closest('[data-editor-toggle]');if(toggle&&!locked){const key=toggle.dataset.editorToggle;onEdit(key,!current[key]);editorSelection=key==='accentStripe'?'stripe':key;renderEditor();view('back');}
      const selected=e.target.closest('[data-editor-select]');if(selected&&!locked){editorSelection=selected.dataset.editorSelect;renderEditor();$('camera-editor').querySelector(`[data-drag-item="${editorSelection}"]`).focus({preventScroll:true});}
      if(e.target.closest('.config-photo-button'))openPhoto();
      if(e.target.closest('#show-rear'))view('back');
    });
    $('parts-list').addEventListener('input',e=>{
      const input=e.target;if(input.id==='cpu-search'){filterCPU();return;}
      if(input.dataset.field&&(input.type==='range'||input.type==='color'||input.type==='text')&&!locked)editInput(input);
    });
    $('parts-list').addEventListener('change',e=>{
      const input=e.target;
      if(input.id==='cpu-brand'){filterCPU();return;}
      if(input.id==='camera-layout'&&!locked&&input.value!=='custom'){onEdit('cameraPositions',H.clone(H.layouts[input.value]));view('back');return;}
      if(input.dataset.field&&!locked&&!['range','color','text'].includes(input.type))editInput(input);
    });
    $('photo-lab-button').addEventListener('click',openPhoto);
    $('photo-reference').addEventListener('change',renderPhotos);$('photo-zoom').addEventListener('change',renderPhotos);
    document.querySelectorAll('[data-photo-scene]').forEach(b=>b.addEventListener('click',()=>{scene=b.dataset.photoScene;document.querySelectorAll('[data-photo-scene]').forEach(x=>x.classList.toggle('active',x===b));renderPhotos();}));
    setupEditor();setupRotation();updateTabs();
  }
  function editInput(input) {
    const value=input.type==='checkbox'?input.checked:input.type==='range'?Number(input.value):input.value;
    onEdit(input.dataset.field,value);
    if(['plate','plateColor','ringColor','finish','color','cameraKit','cameraCount'].includes(input.dataset.field))view('back');
  }
  function filterCPU() {
    const term=$('cpu-search').value.trim().toLowerCase(),brand=$('cpu-brand').value;
    const candidates=H.parts.cpu.filter(p=>(brand==='all'||p.brand===brand)&&p.name.toLowerCase().includes(term));
    const selected=H.parts.cpu.find(p=>p.id===current.cpu);
    const options=candidates.some(p=>p.id===selected.id)?candidates:[selected,...candidates];
    $('cfg-cpu').innerHTML=options.map(p=>`<option value="${p.id}">${p.name} · ${fmt(p.price)} ₴${!candidates.includes(p)?' (обраний)':''}</option>`).join('');
    $('cfg-cpu').value=current.cpu;
    $('cpu-description').textContent=candidates.length?`${candidates.length} знайдено · ${selected.spec}`:'Нічого не знайдено. Поточний процесор залишено.';
  }
  function updateTabs() {
    groups.forEach(([id])=>{$('panel-'+id).hidden=id!==tab;const b=$('tab-'+id);b.classList.toggle('active',id===tab);b.setAttribute('aria-selected',id===tab);});
    if(tab==='design')renderEditor();
  }
  function render(c,preview,isLocked,edit,builds) {
    current=c;model=preview.model;locked=isLocked;onEdit=edit;if(builds)getBuilds=builds;
    if(!initialized)initialize();
    document.querySelectorAll('#parts-list [data-field]').forEach(input=>{
      const key=input.dataset.field;
      if(input.type==='checkbox')input.checked=c[key];else input.value=c[key];
      input.disabled=locked;
      const out=$('out-'+key);if(out)out.textContent=key==='aperture'?'f/'+Number(c[key]).toFixed(2):key==='lensScale'?Math.round(c[key]*100)+'%':key==='stripeAngle'?c[key]+'°':String(c[key]);
    });
    $('camera-layout').disabled=locked;$('cpu-search').disabled=locked;$('cpu-brand').disabled=locked;
    document.querySelectorAll('[data-color]').forEach(b=>b.disabled=locked);
    document.querySelectorAll('[data-editor-toggle],[data-editor-select]').forEach(b=>{b.disabled=locked;if(b.dataset.editorToggle)b.setAttribute('aria-pressed',current[b.dataset.editorToggle]);});
    $('config-lock-note').hidden=!locked;
    $('camera-editor').classList.toggle('locked',locked);
    $('dimensions-note').textContent=`Клас корпуса ${model.p.bodySize.name} · екран ${model.p.displaySize.name} · товщина ${H.formatInches(model.thickness,2)}. Дюйми класу означають максимальний екран; товсті рамки можуть вимагати меншого.`;
    filterCPU();renderPhone();renderEditor();
    if($('photo-dialog').open)renderPhotos();
  }
  function lensMarkup(layout,inner=false) {
    return layout.map((l,i)=>{const diameter=(l.mm*232/76).toFixed(3);return `<div class="${inner?'inner-camera':'rear-camera'}${l.periscope?' periscope':''}" style="left:${l.x}%;top:${l.y}%;width:${diameter}px;height:${diameter}px" data-lens-index="${i}"><div class="lens-glass"><i></i><b></b></div>${inner?`<span>${l.label}</span>`:''}</div>`;}).join('');
  }
  function plateGeometry() {
    const pad=current.platePadding,xs=model.layout.map(l=>l.x-l.rx-pad/model.p.bodySize.width*100),xe=model.layout.map(l=>l.x+l.rx+pad/model.p.bodySize.width*100),ys=model.layout.map(l=>l.y-l.ry-pad/model.p.bodySize.height*100),ye=model.layout.map(l=>l.y+l.ry+pad/model.p.bodySize.height*100);
    let x=H.clamp(Math.min(...xs),2,95),y=H.clamp(Math.min(...ys),2,43),w=Math.min(98-x,Math.max(...xe)-x),h=Math.min(48-y,Math.max(...ye)-y);
    if(['bar','visor'].includes(current.plate)){x=current.plate==='bar'?0:3;w=current.plate==='bar'?100:94;}
    if(current.plate==='circle'){
      const diameter=Math.max(w*model.p.bodySize.width/100,h*model.p.bodySize.height/100),nw=Math.min(94,diameter/model.p.bodySize.width*100),nh=diameter/model.p.bodySize.height*100;
      x=H.clamp(x+(w-nw)/2,3,97-nw);y=Math.max(2,y+(h-nh)/2);w=nw;h=nh;
    }
    return{x,y,w,h};
  }
  function renderPhone() {
    const c=current,m=model,phone=$('phone'),size=m.p.bodySize;
    phone.style.setProperty('--phone-color',c.color);phone.style.setProperty('--plate-color',c.plateColor);phone.style.setProperty('--ring-color',c.ringColor);
    phone.style.setProperty('--phone-radius',m.p.shape.radius+'px');phone.style.setProperty('--device-ratio',size.width+'/'+size.height);
    phone.style.setProperty('--device-width',Math.round(232*size.width/76)+'px');phone.style.setProperty('--device-height',Math.round(232*size.height/76)+'px');
    phone.style.setProperty('--device-depth',(m.thickness*1.7).toFixed(1)+'px');
    phone.dataset.finish=c.finish;phone.dataset.edges=c.edges;phone.dataset.material=c.body;
    const frame=$('phone-display');
    const bezel=m.p.bezel.mm;
    // Front glass reaches the housing edge; selected bezels are the dark border inside it.
    frame.style.inset='1.5px';frame.style.width='auto';frame.style.height='auto';frame.style.borderWidth=H.clamp(bezel*1.15,1.5,7).toFixed(2)+'px';
    const hole=document.querySelector('.phone-island');
    hole.style.left=c.frontX+'%';hole.style.top=c.frontY+'%';
    hole.className='phone-island '+(c.island?'dynamic-island':c.frontCamera);
    hole.hidden=c.frontCamera==='none';
    const plate=$('camera-plate'),r=plateGeometry();plate.style.cssText=`left:${r.x}%;top:${r.y}%;width:${r.w}%;height:${r.h}%;`;
    plate.dataset.shape=c.plate;plate.hidden=c.plate==='none';
    $('rear-cameras').innerHTML=lensMarkup(m.layout);$('inner-cameras').innerHTML=lensMarkup(m.layout,true);
    $('rear-flash').style.cssText=`left:${m.accessories.flash.x}%;top:${m.accessories.flash.y}%;`;
    $('inner-flash').style.cssText=`left:${m.accessories.flash.x}%;top:${m.accessories.flash.y}%;`;
    const lidar=m.accessories.lidar||{x:0,y:0};
    ['rear-lidar','inner-lidar'].forEach(id=>{$(id).hidden=!c.lidar;$(id).style.cssText=`left:${lidar.x}%;top:${lidar.y}%;`;});
    window.PhoneSolid.render(phone,c,m,r);
    $('rear-led').hidden=!c.led;phone.classList.toggle('accent-stripe',c.accentStripe);
    $('rear-led').style.cssText=`left:${c.ledX}%;top:${c.ledY}%;right:auto;bottom:auto;transform:translate(-50%,-50%);`;
    document.querySelector('.back-stripe').style.cssText=`left:${c.stripeX}%;top:${c.stripeY}%;bottom:auto;width:${c.stripeWidth}%;height:${c.stripeHeight}%;transform:translate(-50%,-50%) rotate(${c.stripeAngle}deg);`;
    $('back-engraving').textContent=c.engraving;
    $('logic-board').style.height=(m.boardBottom*100)+'%';
    const bottom=Math.max(...m.layout.map(l=>l.y+l.ry));
    $('logic-cpu').style.top=(bottom+2)+'%';
    document.querySelector('.logic-ram').style.top=(bottom+3)+'%';document.querySelector('.logic-storage').style.top=(bottom+3)+'%';
    $('thermal-pipe').style.top=(m.boardBottom*100-3)+'%';
    $('thermal-pipe').dataset.level=m.p.cooling.level;
    $('real-battery').style.top=(m.boardBottom*100+1.5)+'%';
    const coil=$('charging-coil'),batteryTop=m.boardBottom+.015,batteryHeight=Math.max(.1,.84-batteryTop);
    coil.hidden=!c.wireless&&!c.nfc;coil.classList.toggle('nfc-only',!c.wireless);
    if(c.wireless){const side=Math.min(size.width*.66,batteryHeight*size.height*.90),width=side/size.width*100,height=side/size.height*100;coil.style.cssText=`left:${50-width/2}%;top:${batteryTop*100+(batteryHeight*100-height)/2}%;width:${width}%;height:${height}%;`;}
    else coil.style.cssText=`left:13%;top:${(batteryTop+batteryHeight*.15)*100}%;width:74%;height:${batteryHeight*70}%;`;
    $('internal-storage').textContent=m.p.storageCapacity.name+' / '+m.p.storageType.name;
    $('camera-score').textContent=m.cameraScore;$('camera-summary-text').textContent=`${m.p.cameraCount.count} мод. · ${m.p.cameraMP.mp} МП · ${m.p.sensorSize.name} · ${m.p.zoom.name}`;
    $('day-bar').style.width=m.daylight+'%';$('night-bar').style.width=m.night+'%';$('day-value').textContent=Math.round(m.daylight);$('night-value').textContent=Math.round(m.night);
    $('storage-caption').textContent=`${m.p.storageCapacity.name} / ${m.p.storageType.name} · близько ${fmt(m.photoCount)} фото після 24 ГБ під систему й тест.`;
    $('camera-editor').style.setProperty('--editor-color',c.color);$('camera-editor').style.setProperty('--editor-ring',c.ringColor);$('camera-editor').style.aspectRatio=size.width+'/'+size.height;
  }
  function renderEditor() {
    const box=$('editor-lenses');
    if((editorSelection==='lidar'&&!current.lidar)||(editorSelection==='led'&&!current.led)||(editorSelection==='stripe'&&!current.accentStripe))editorSelection='camera:0';
    if(box.children.length!==model.layout.length)box.innerHTML=model.layout.map((l,i)=>`<button type="button" data-drag-lens="${i}" aria-label="Камера ${i+1}, перетягуй або рухай стрілками"><span>${i+1}</span></button>`).join('');
    const editor=$('camera-editor'),width=editor.clientWidth||Math.max(1,parseFloat(getComputedStyle(editor).width)-10);
    [...box.children].forEach((b,i)=>{const l=model.layout[i],diameter=(l.mm/model.p.bodySize.width*width).toFixed(3)+'px';b.style.left=l.x+'%';b.style.top=l.y+'%';b.style.width=diameter;b.style.height=diameter;b.classList.toggle('periscope',l.periscope);b.classList.toggle('editor-selected',editorSelection==='camera:'+i);b.disabled=locked;});
    const positions={flash:model.accessories.flash,lidar:model.accessories.lidar,led:{x:current.ledX,y:current.ledY},stripe:{x:current.stripeX,y:current.stripeY}};
    document.querySelectorAll('[data-drag-item]').forEach(b=>{const key=b.dataset.dragItem,p=positions[key];b.hidden=key==='lidar'?!current.lidar:key==='led'?!current.led:key==='stripe'?!current.accentStripe:false;b.disabled=locked;b.classList.toggle('editor-selected',editorSelection===key);if(p){b.style.left=p.x+'%';b.style.top=p.y+'%';}if(key==='stripe'){b.style.width=current.stripeWidth+'%';b.style.height=current.stripeHeight+'%';b.style.transform=`translate(-50%,-50%) rotate(${current.stripeAngle}deg)`;}});
    const names={flash:'спалах',lidar:'LiDAR',led:'індикатор',stripe:'смуга'};
    $('editor-selection-note').textContent=locked?'Тест триває — переміщення заблоковано.':'Обрано: '+(editorSelection.startsWith('camera:')?'камера '+(Number(editorSelection.split(':')[1])+1):names[editorSelection])+'. Потягни або рухай стрілками.';
  }
  function setupEditor() {
    const editor=$('camera-editor');let dragging=null;
    window.addEventListener('resize',()=>{if(tab==='design')renderEditor();});
    const buttonKey=b=>b.hasAttribute('data-drag-lens')?'camera:'+b.dataset.dragLens:b.dataset.dragItem;
    const position=key=>key.startsWith('camera:')?model.layout[Number(key.split(':')[1])]:key==='flash'||key==='lidar'?model.accessories[key]:{x:current[key==='led'?'ledX':'stripeX'],y:current[key==='led'?'ledY':'stripeY']};
    const move=(key,x,y)=>{if(key.startsWith('camera:')){const p=H.clone(current.cameraPositions);p[Number(key.split(':')[1])]={x:H.clamp(x,5,95),y:H.clamp(y,5,43)};onEdit('cameraPositions',p);}else{const prefix=key==='stripe'?'stripe':key;const rx=H.ranges[prefix+'X'],ry=H.ranges[prefix+'Y'];onEdit('editorPosition',{xKey:prefix+'X',yKey:prefix+'Y',x:H.clamp(x,...rx),y:H.clamp(y,...ry)});}};
    editor.addEventListener('pointerdown',e=>{const b=e.target.closest('[data-drag-lens],[data-drag-item]');if(!b||locked||e.button!==0)return;e.preventDefault();b.focus({preventScroll:true});editorSelection=buttonKey(b);const p=position(editorSelection),r=editor.getBoundingClientRect();dragging={key:editorSelection,dx:e.clientX-r.left-editor.clientLeft-p.x/100*editor.clientWidth,dy:e.clientY-r.top-editor.clientTop-p.y/100*editor.clientHeight};editor.setPointerCapture(e.pointerId);renderEditor();});
    editor.addEventListener('pointermove',e=>{if(dragging===null||locked)return;const r=editor.getBoundingClientRect();move(dragging.key,(e.clientX-r.left-editor.clientLeft-dragging.dx)/editor.clientWidth*100,(e.clientY-r.top-editor.clientTop-dragging.dy)/editor.clientHeight*100);});
    ['pointerup','pointercancel','lostpointercapture'].forEach(event=>editor.addEventListener(event,()=>{dragging=null;}));
    editor.addEventListener('keydown',e=>{const b=e.target.closest('[data-drag-lens],[data-drag-item]');if(!b||locked||!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(e.key))return;e.preventDefault();editorSelection=buttonKey(b);const p=position(editorSelection),step=e.shiftKey?5:1;move(editorSelection,p.x+(e.key==='ArrowLeft'?-2:e.key==='ArrowRight'?2:0)*step,p.y+(e.key==='ArrowUp'?-1:e.key==='ArrowDown'?1:0)*step);});
  }
  function rotate() {
    $('phone').style.setProperty('--turn-y',angle+'deg');$('phone').style.setProperty('--tilt-x',tilt+'deg');
    $('rotation-slider').value=((angle+540)%360)-180;
  }
  function view(which) {
    const inside=which==='inside';$('phone').classList.toggle('inside',inside);
    angle=which==='front'?-18:198;tilt=-7;rotate();
    ['front','rear','inside'].forEach(key=>{const active=which===(key==='rear'?'back':key);$(key+'-button').classList.toggle('active',active);$(key+'-button').setAttribute('aria-pressed',active);});
  }
  function setupRotation() {
    const stage=document.querySelector('.phone-stage');let drag;
    stage.addEventListener('selectstart',e=>e.preventDefault());
    stage.addEventListener('dragstart',e=>e.preventDefault());
    stage.addEventListener('pointerdown',e=>{if(e.button!==0||e.target.closest('button,input')||!e.target.closest('.phone'))return;e.preventDefault();window.getSelection()?.removeAllRanges();drag={x:e.clientX,y:e.clientY,angle,tilt};stage.setPointerCapture(e.pointerId);$('phone').classList.add('dragging');});
    stage.addEventListener('pointermove',e=>{if(!drag)return;angle=drag.angle+(e.clientX-drag.x)*.65;tilt=H.clamp(drag.tilt-(e.clientY-drag.y)*.2,-28,28);rotate();});
    ['pointerup','pointercancel','lostpointercapture'].forEach(event=>stage.addEventListener(event,()=>{drag=null;$('phone').classList.remove('dragging');}));
    $('rotation-slider').addEventListener('input',e=>{angle=Number(e.target.value);rotate();});
    $('rotate-left').addEventListener('click',()=>{angle-=45;rotate();});$('rotate-right').addEventListener('click',()=>{angle+=45;rotate();});
    $('reset-view').addEventListener('click',()=>view('front'));$('rear-button').addEventListener('click',()=>view('back'));rotate();
  }
  function referenceBuild() {
    const id=$('photo-reference').value;
    if(id.startsWith('saved:'))return getBuilds().find(b=>b.id===id.slice(6))?.config||H.clone(H.defaults);
    if(id==='flagship')return H.applyKit({...H.clone(H.defaults),cpu:'sd8elite',storageCapacity:'s512'},'xiaomi');
    if(id==='megapixels')return {...H.clone(H.defaults),sensorSize:'s31',cameraMP:'mp200',lens:'standard',ois:false};
    return {...H.clone(H.defaults),sensorMaker:'galaxycore',sensorSize:'s31',lens:'standard',cameraMP:'mp12',cameraCount:'c1',zoom:'z1',ois:false,aperture:2.2};
  }
  function openPhoto() {
    const previous=$('photo-reference').value;
    $('photo-reference').innerHTML='<option value="budget">Бюджетна камера · 12 МП</option><option value="flagship">Велика матриця · 1″ type</option><option value="megapixels">200 МП на малій матриці</option>'+getBuilds().map(b=>`<option value="saved:${esc(b.id)}">${esc(b.name)}</option>`).join('');
    if([...$('photo-reference').options].some(o=>o.value===previous))$('photo-reference').value=previous;
    if(!$('photo-dialog').open)$('photo-dialog').showModal();renderPhotos();
  }
  function renderPhotos() {
    const other=referenceBuild(),zoom=Number($('photo-zoom').value);
    const a=drawPhoto($('photo-current'),current,scene,zoom),b=drawPhoto($('photo-other'),other,scene,zoom);
    const spec=c=>{const m=H.model(c);return `${m.p.sensorMaker.name} · ${m.p.cameraMP.mp} МП · ${m.p.sensorSize.name} · ${m.p.lens.name}`;};
    $('photo-current-spec').textContent=spec(current);$('photo-reference-spec').textContent=spec(other);
    const metrics=p=>`<span>Деталі <b>${Math.round(p.detail)}/100</b></span><span>Шум <b>${Math.round(p.noise)}/100</b></span><span>Діафрагма <b>f/${p.aperture.toFixed(2)}</b></span><span>Зум <b>${p.digital>1?p.digital.toFixed(1)+'× цифровий':'оптичний / crop'}</b></span>`;
    $('photo-current-metrics').innerHTML=metrics(a);$('photo-other-metrics').innerHTML=metrics(b);
    const delta=a.score-b.score;
    $('photo-verdict').textContent=Math.abs(delta)<3?'При цих умовах камери близькі. Перевір ніч або більший зум.':delta>0?`Твоя камера краща на ${delta} ігрових балів у цій сцені. Порівняй дрібний текст, небо й контури об’єкта.`:`Друга камера краща на ${-delta} ігрових балів. Спробуй більшу матрицю, кращу оптику або OIS для ночі.`;
  }
  function drawPhoto(canvas,c,scenario,zoom) {
    const p=H.photoMetrics(c,scenario,zoom),w=720,h=520;
    const base=document.createElement('canvas');base.width=w;base.height=h;const x=base.getContext('2d');
    const night=scenario==='night';const sky=x.createLinearGradient(0,0,0,h);sky.addColorStop(0,night?'#12243a':'#7bafbf');sky.addColorStop(.65,night?'#3c4f5a':'#d5dfce');sky.addColorStop(1,night?'#182c32':'#779f83');x.fillStyle=sky;x.fillRect(0,0,w,h);
    x.fillStyle=night?'#e4debf':'#fff1c0';x.beginPath();x.arc(560,84,night?24:37,0,Math.PI*2);x.fill();
    if(night){x.fillStyle='#f1f1d4';for(let i=0;i<70;i++){const sx=(i*177.7)%w,sy=(i*53.13)%220;x.fillRect(sx,sy,i%4?1:2,1);}}
    const buildings=[{x:30,y:155,w:110,h:177},{x:150,y:206,w:92,h:130},{x:258,y:125,w:113,h:215},{x:390,y:177,w:121,h:169},{x:548,y:152,w:135,h:195}];
    buildings.forEach((b,i)=>{x.fillStyle=night?['#293839','#344242','#253b3c'][i%3]:['#bad0b9','#9db8a7','#c5c8a4'][i%3];x.fillRect(b.x,b.y,b.w,b.h);for(let row=0;row<7;row++)for(let col=0;col<5;col++){x.fillStyle=night?(row+col+i)%3?'#e9bf70':'#26393b':'#536f70';x.fillRect(b.x+10+col*(b.w-20)/5,b.y+13+row*22,9,11);}});
    x.fillStyle=night?'#52635d':'#d8d6ba';x.fillRect(0,329,w,16);x.fillStyle=night?'#1c3940':'#64999b';x.fillRect(0,345,w,175);
    for(let i=0;i<45;i++){x.fillStyle=night?'#c5ab6340':'#c4dfcb70';x.fillRect((i*197)%w,354+(i*19)%150,20+i%30,1.5);}
    x.fillStyle=night?'#8e9b89':'#e1d9bd';x.fillRect(53,282,162,44);x.fillStyle='#36574b';x.font='bold 21px Georgia';x.fillText('PHONE LAB',66,311);x.font='11px Arial';x.fillText('OPTICAL TEST · 01',73,324);
    for(let i=0;i<9;i++){x.strokeStyle=night?'#7d918c':'#375e54';x.lineWidth=1+i*.08;x.beginPath();x.moveTo(580+i*5,285);x.lineTo(580+i*5,335);x.stroke();}
    x.fillStyle=night?'#172e26':'#4e7756';for(let i=0;i<7;i++){x.beginPath();x.ellipse(80+i*95,330,25,55,Math.sin(i)*.25,0,Math.PI*2);x.fill();}
    const output=canvas.getContext('2d');output.clearRect(0,0,w,h);
    if(scenario==='portrait'){
      const blurred=document.createElement('canvas');blurred.width=w;blurred.height=h;const bx=blurred.getContext('2d');bx.filter=`blur(${p.bokeh}px)`;bx.drawImage(base,0,0);x.clearRect(0,0,w,h);x.drawImage(blurred,0,0);
    }
    // A matte studio figure is the focus target; the background remains identical.
    const face=x.createRadialGradient(325,290,10,350,320,104);face.addColorStop(0,night?'#c7b79a':'#f4dfb6');face.addColorStop(1,night?'#6c6858':'#b5a27e');
    x.fillStyle=night?'#254c42':'#73a48b';x.beginPath();x.ellipse(354,476,112,105,0,Math.PI,Math.PI*2);x.fill();x.fillStyle=face;x.beginPath();x.ellipse(354,326,71,91,0,0,Math.PI*2);x.fill();
    x.fillStyle='#34423b';x.beginPath();x.arc(328,315,5,0,Math.PI*2);x.arc(378,315,5,0,Math.PI*2);x.fill();x.strokeStyle='#776953';x.lineWidth=2.5;x.beginPath();x.moveTo(351,323);x.lineTo(345,349);x.lineTo(359,350);x.stroke();x.beginPath();x.arc(353,358,22,.3,Math.PI-.3);x.stroke();
    x.fillStyle=night?'#152b22':'#355b45';x.beginPath();x.ellipse(354,253,65,20,-.09,0,Math.PI*2);x.fill();
    x.fillStyle=night?'#a2bc9b':'#d6f0cd';x.font='bold 14px Arial';x.fillText('FOCUS / 01',312,447);x.strokeStyle=night?'#8eaa8a':'#d4edc9';for(let i=0;i<16;i++){x.lineWidth=i%3?1:2;x.beginPath();x.moveTo(316+i*5,456);x.lineTo(316+i*5,480);x.stroke();}
    const detailScale=H.clamp(.25+p.detail/135,.24,1)/Math.pow(p.digital,.3),small=document.createElement('canvas');small.width=Math.max(90,Math.round(w*detailScale));small.height=Math.round(h*small.width/w);const sx=small.getContext('2d');
    const cropW=w/zoom,cropH=h/zoom,focusY=H.clamp(h*.63-cropH/2,0,h-cropH);sx.drawImage(base,(w-cropW)/2,focusY,cropW,cropH,0,0,small.width,small.height);
    output.filter=`blur(${Math.max(0,(100-p.detail)*.016+p.motion)}px)`;output.drawImage(small,0,0,w,h);output.filter='none';
    const data=output.getImageData(0,0,w,h),pixels=data.data;
    let seed=34871;const noiseStrength=p.noise*(night?.8:.45);
    for(let i=0;i<pixels.length;i+=4){seed=(Math.imul(seed,1664525)+1013904223)>>>0;const n=((seed/4294967296)-.5)*noiseStrength;pixels[i]+=n;pixels[i+1]+=n*.9;pixels[i+2]+=n*1.2;}
    output.putImageData(data,0,0);output.fillStyle='#152f27b3';output.fillRect(0,h-26,w,26);output.fillStyle='#edf4de';output.font='10px Arial';output.fillText(`PHONE LAB · ${scenario.toUpperCase()} · ${zoom}× · SIMULATED IMAGE`,15,h-9);
    canvas.setAttribute('aria-label',`Ігрова фотопроба: деталі ${Math.round(p.detail)}/100, шум ${Math.round(p.noise)}/100, зум ${zoom}×`);return p;
  }
  window.PhoneWorkshop={render,view,openPhoto,titles};
})();
