/* Real product names; all prices, scores, power and compatibility are gameplay estimates. */
(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.PhoneHardware = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';
  const formatInches = (mm, digits = 1) => (mm / 25.4).toLocaleString('uk-UA', { minimumFractionDigits: digits, maximumFractionDigits: digits }) + '″';
  const option = (id, name, price, values = {}) => ({ id, name, price, spec: '', ...values });
  const parts = {
    body: [option('plastic','Полікарбонат',300,{thermal:.032,mass:35}),option('aluminum','Алюміній',850,{thermal:.065,mass:52}),option('glass','Скло + алюміній',1050,{thermal:.047,mass:67}),option('titanium','Титан + скло',1900,{thermal:.052,mass:61}),option('ceramic','Кераміка',1500,{thermal:.039,mass:80}),option('magnesium','Магнієвий сплав',1700,{thermal:.080,mass:47})],
    bodySize: [option('mini','Mini',100,{width:68,height:141,inch:5.8}),option('compact','Compact',200,{width:72,height:151,inch:6.1}),option('regular','Regular',300,{width:76,height:160,inch:6.5}),option('plus','Plus',400,{width:80,height:168,inch:6.7}),option('max','Max',550,{width:84,height:176,inch:6.9}),option('mega','Mega',800,{width:89,height:184,inch:7.1})].map(p => ({ ...p, name: p.name + ' · ' + p.inch.toLocaleString('uk-UA', { minimumFractionDigits:1, maximumFractionDigits:1 }) + '″', spec: 'Клас за максимальною діагоналлю екрана' })),
    cpu: [],
    panel: [option('ips','IPS LCD',300,{oled:false,watts:1.1}),option('oled','OLED',650,{oled:true,watts:.85}),option('amoled','AMOLED',950,{oled:true,watts:.92}),option('ltpo','LTPO AMOLED',1500,{oled:true,watts:.74}),option('miniled','Mini LED LCD',1400,{oled:false,watts:1.35})],
    screen: [option('hd','720p / HD+',250,{resolution:'720p',cost:.74}),option('fhd','1080p / FHD+',500,{resolution:'1080p',cost:1}),option('1k5','1220p / 1.5K',850,{resolution:'1220p',cost:1.26}),option('qhd','1440p / QHD+',1300,{resolution:'1440p',cost:1.68}),option('4k','2160p / 4K',2100,{resolution:'2160p',cost:2.7})],
    refresh: [60,75,90,120,144,165].map((hz,i)=>option('hz'+hz,hz+' Гц',[0,100,220,450,700,1000][i],{hz})),
    displaySize: [5.4,5.8,6.1,6.3,6.5,6.7,6.9,7.1].map((inch,i)=>option('d'+inch.toString().replace('.',''),inch.toFixed(1)+'″',[0,50,100,170,250,350,480,650][i],{inch})),
    bezel: [option('b6','6 мм · класичні',0,{mm:6}),option('b4','4 мм · стандартні',60,{mm:4}),option('b28','2,8 мм · тонкі',180,{mm:2.8}),option('b18','1,8 мм · преміум',420,{mm:1.8}),option('b12','1,2 мм · ультратонкі',850,{mm:1.2})],
    ram: [3,4,6,8,12,16,24].map((gb,i)=>option('r'+gb,gb+' ГБ / '+['LPDDR4','LPDDR4X','LPDDR5','LPDDR5','LPDDR5X','LPDDR5X','LPDDR5X'][i],[400,650,950,1400,2100,2900,4300][i],{gb,bandwidth:[.78,.88,1,1.06,1.12,1.18,1.24][i],watts:[.3,.38,.48,.62,.82,1.03,1.3][i]})),
    battery: [option('b3000','3000 мА·год / Slim',450,{mah:3000,maxWatts:6,mass:45,bulk:.7}),option('b4000','4000 мА·год / Daily',650,{mah:4000,maxWatts:8,mass:57,bulk:.9}),option('b5000','5000 мА·год / Balance',900,{mah:5000,maxWatts:11,mass:68,bulk:1.1}),option('b5500','5500 мА·год / Silicon',1400,{mah:5500,maxWatts:13,mass:64,bulk:.95}),option('b6500','6500 мА·год / Endurance',1550,{mah:6500,maxWatts:15,mass:86,bulk:1.45}),option('b8000','8000 мА·год / Marathon',2100,{mah:8000,maxWatts:18,mass:103,bulk:1.8})],
    cooling: [option('passive','Базова пластина',150,{conductance:.019,mass:3,size:.1,watts:0,level:1}),option('graphene','Графітовий шар',400,{conductance:.040,mass:5,size:.2,watts:0,level:2}),option('pipe','Мідна теплова трубка',750,{conductance:.070,mass:10,size:.6,watts:0,level:3}),option('vapor','Випарна камера',1200,{conductance:.115,mass:16,size:.9,watts:0,level:4}),option('fan','Active Air',1700,{conductance:.175,mass:23,size:1.1,watts:.4,level:5}),option('dual','Twin Turbo',2500,{conductance:.25,mass:32,size:1.4,watts:.8,level:6})],
    storageCapacity: [64,128,256,512,1024,2048].map((gb,i)=>option('s'+gb,gb>=1024?(gb/1024)+' ТБ':gb+' ГБ',[180,350,650,1150,2200,4200][i],{gb})),
    storageType: [option('emmc','eMMC 5.1',0,{io:.58,watts:.16}),option('ufs21','UFS 2.1',180,{io:.75,watts:.20}),option('ufs22','UFS 2.2',300,{io:.82,watts:.21}),option('ufs30','UFS 3.0',500,{io:.91,watts:.23}),option('ufs31','UFS 3.1',650,{io:.96,watts:.24}),option('ufs40','UFS 4.0',1100,{io:1,watts:.20}),option('ufs41','UFS 4.1',1500,{io:1.03,watts:.19}),option('nvme','NVMe · ігрова сумісність',1400,{io:1.02,watts:.30})],
    sensorMaker: [option('sony','Sony',250,{quality:1.05}),option('samsung','Samsung ISOCELL',220,{quality:1.03}),option('omnivision','OmniVision',140,{quality:1}),option('galaxycore','GalaxyCore',50,{quality:.85}),option('smartsens','SmartSens',150,{quality:.98})],
    sensorSize: [option('s31','1/3.1″',120,{area:.32}),option('s276','1/2.76″',220,{area:.42}),option('s2','1/2″',400,{area:.65}),option('s156','1/1.56″',750,{area:1}),option('s13','1/1.3″',1300,{area:1.5}),option('s1','1″ type',2400,{area:2.6})],
    lens: [option('standard','Стандартна / 5P',100,{quality:.83}),option('coated','Просвітлена / 6P',280,{quality:.94}),option('aspheric','Асферична / 7P',550,{quality:1.04}),option('leica','Leica · стилізація',950,{quality:1.12}),option('zeiss','ZEISS · стилізація',950,{quality:1.12}),option('pro','8P + захисне скло',1300,{quality:1.17})],
    cameraMP: [12,24,48,50,64,108,200].map((mp,i)=>option('mp'+mp,mp+' МП',[100,160,270,300,420,650,1100][i],{mp})),
    cameraCount: [1,2,3,4,5].map((count,i)=>option('c'+count,count+' '+(count===1?'модуль':'модулі'),[0,220,500,950,1450][i],{count})),
    zoom: [option('z1','Без телефото',0,{zoom:1}),option('z2','2× телефото',500,{zoom:2}),option('z3','3× телефото',850,{zoom:3}),option('z5','5× перископ',1500,{zoom:5}),option('z10','10× перископ',2500,{zoom:10})],
    frontMP: [8,12,16,24,32,50].map((mp,i)=>option('f'+mp,mp+' МП',[80,140,220,320,450,650][i],{mp})),
    plate: [option('none','Окремі кільця',0),option('rounded','Заокруглений острів',220),option('square','Квадратна плита',180),option('circle','Круглий острів',320),option('visor','Панорама / visor',350),option('bar','Смуга на всю ширину',280)],
    finish: [option('matte','Матовий',0),option('gloss','Глянцевий',100),option('frosted','Сатинове скло',180),option('brushed','Шліфований метал',220),option('leather','Текстура екошкіри',250),option('transparent','Прозора кришка',450)],
    shape: [option('soft','М’які кути',0,{radius:36}),option('balanced','М’який прямокутник',0,{radius:28}),option('boxy','Гострі кути',80,{radius:17}),option('pebble','Галька',160,{radius:46}),option('square','Майже квадратні',100,{radius:9})],
    edges: [option('flat','Плоский екран',0),option('2d5','2.5D · легке заокруглення',120),option('curved','Вигнуті краї',300),option('waterfall','Екран-водоспад',650),option('quad','Вигини з 4 сторін',850)],
    frontCamera: [option('center','Отвір по центру',0),option('left','Отвір зліва',0),option('right','Отвір справа',0),option('notch','Виріз / чубчик',100),option('under','Під екраном',650),option('none','Без фронталки',-80)]
  };
  const chipRows = [
    ['sd695','Snapdragon 695','Qualcomm',1500,78,3.5],['sd778','Snapdragon 778G','Qualcomm',2100,105,4],['sd6g1','Snapdragon 6 Gen 1','Qualcomm',1850,95,3.7],['sd7sg2','Snapdragon 7s Gen 2','Qualcomm',2300,109,4.1],['sd7pg2','Snapdragon 7+ Gen 2','Qualcomm',3100,155,4.8],['sd7pg3','Snapdragon 7+ Gen 3','Qualcomm',3900,185,5.1],['sd8g1','Snapdragon 8 Gen 1','Qualcomm',3500,175,8.2],['sd8pg1','Snapdragon 8+ Gen 1','Qualcomm',4100,192,6.9],['sd8g2','Snapdragon 8 Gen 2','Qualcomm',4900,219,6.4],['sd8g3','Snapdragon 8 Gen 3','Qualcomm',6500,260,7.5],['sd8elite','Snapdragon 8 Elite','Qualcomm',9200,330,8.5],
    ['g85','MediaTek Helio G85','MediaTek',850,46,3.5],['g99','MediaTek Helio G99','MediaTek',1200,68,3.1],['d6080','Dimensity 6080','MediaTek',1500,79,3.4],['d7050','Dimensity 7050','MediaTek',1900,96,3.8],['d7200','Dimensity 7200','MediaTek',2400,119,3.4],['d8200','Dimensity 8200','MediaTek',3100,155,4.7],['d8300','Dimensity 8300','MediaTek',3900,192,5.8],['d8400','Dimensity 8400','MediaTek',4600,224,5.6],['d9000','Dimensity 9000','MediaTek',3700,182,6.3],['d9200','Dimensity 9200','MediaTek',4900,218,6.8],['d9300','Dimensity 9300','MediaTek',6200,266,7.8],['d9400','Dimensity 9400','MediaTek',8500,325,8],
    ['tensor2','Google Tensor G2','Google',2200,102,5.4],['tensor3','Google Tensor G3','Google',3100,140,6.2],['tensor4','Google Tensor G4','Google',4300,168,5.7],
    ['ex1380','Exynos 1380','Samsung',1700,93,4.1],['ex1480','Exynos 1480','Samsung',2600,123,4.5],['ex2200','Exynos 2200','Samsung',3000,155,7.4],['ex2400','Exynos 2400','Samsung',5800,242,7.6],
    ['t606','UNISOC T606','UNISOC',650,37,2.8],['t616','UNISOC T616','UNISOC',850,48,3],['t760','UNISOC T760','UNISOC',1300,73,3.8],['t820','UNISOC T820','UNISOC',1800,101,4.2],
    ['a15','Apple A15 Bionic','Apple',3300,171,4.8],['a16','Apple A16 Bionic','Apple',4700,204,5.1],['a17pro','Apple A17 Pro','Apple',6300,251,6.5],['a18pro','Apple A18 Pro','Apple',8800,320,6.8]
  ];
  parts.cpu = chipRows.map(([id,name,brand,price,performance,watts])=>option(id,name,price,{brand,performance,watts,spec:`${brand} · ${performance} ігр. од. · ${watts} ігр. Вт`}));
  const keys = Object.keys(parts);
  const defaults = {
    body:'aluminum',bodySize:'regular',cpu:'d7200',panel:'oled',screen:'fhd',refresh:'hz90',displaySize:'d63',bezel:'b28',ram:'r6',battery:'b5000',cooling:'pipe',storageCapacity:'s128',storageType:'ufs22',sensorMaker:'sony',sensorSize:'s2',lens:'coated',cameraMP:'mp50',cameraCount:'c3',zoom:'z1',frontMP:'f12',plate:'rounded',finish:'matte',shape:'balanced',edges:'flat',frontCamera:'center',
    color:'#92c9b8',plateColor:'#a9d0c3',ringColor:'#394c46',cameraKit:'custom',cameraPositions:[{x:23,y:12},{x:47,y:12},{x:23,y:25},{x:47,y:25},{x:71,y:12}],
    lidar:false,island:false,nfc:true,wireless:false,stereo:true,led:false,ois:true,variableAperture:false,aperture:1.8,lensScale:1,platePadding:4,frontX:50,frontY:6,flashX:69,flashY:14,lidarX:74,lidarY:21,ledX:88,ledY:76,stripeX:70.5,stripeY:50,stripeWidth:17,stripeHeight:80,stripeAngle:0,engraving:'PHONE LAB',accentStripe:false
  };
  const flags = ['lidar','island','nfc','wireless','stereo','led','ois','variableAperture','accentStripe'];
  const decorationKeys=['lidarX','lidarY','ledX','ledY','stripeX','stripeY','stripeWidth','stripeHeight','stripeAngle'];
  const ranges = {aperture:[1.4,4],lensScale:[.75,1.25],platePadding:[0,10],frontX:[12,88],frontY:[4,18],flashX:[8,92],flashY:[6,43],lidarX:[8,92],lidarY:[6,43],ledX:[8,92],ledY:[8,92],stripeX:[0,100],stripeY:[0,100],stripeWidth:[2,40],stripeHeight:[10,100],stripeAngle:[-90,90]};
  const kits = [
    {id:'custom',name:'Власний набір'},
    {id:'iphone',name:'За мотивами iPhone 16 Pro',values:{sensorMaker:'sony',sensorSize:'s13',cameraMP:'mp48',cameraCount:'c3',lens:'coated',zoom:'z5',frontMP:'f12',ois:true,variableAperture:false,aperture:1.8,lidar:true,island:true,plate:'rounded',layout:'triangle'}},
    {id:'xiaomi',name:'За мотивами Xiaomi 14 Ultra',values:{sensorMaker:'sony',sensorSize:'s1',cameraMP:'mp50',cameraCount:'c4',lens:'leica',zoom:'z5',frontMP:'f32',ois:true,variableAperture:true,aperture:1.63,lidar:false,plate:'circle',layout:'square'}},
    {id:'pixel',name:'За мотивами Pixel 9 Pro',values:{sensorMaker:'samsung',sensorSize:'s13',cameraMP:'mp50',cameraCount:'c3',lens:'aspheric',zoom:'z5',frontMP:'f50',ois:true,variableAperture:false,aperture:1.7,lidar:false,plate:'visor',layout:'horizontal'}},
    {id:'galaxy',name:'За мотивами Galaxy S24 Ultra',values:{sensorMaker:'samsung',sensorSize:'s13',cameraMP:'mp200',cameraCount:'c4',lens:'aspheric',zoom:'z5',frontMP:'f12',ois:true,variableAperture:false,aperture:1.7,lidar:false,plate:'none',layout:'vertical'}},
    {id:'xperia',name:'За мотивами Xperia 1 VI',values:{sensorMaker:'sony',sensorSize:'s156',cameraMP:'mp48',cameraCount:'c3',lens:'zeiss',zoom:'z3',frontMP:'f12',ois:true,variableAperture:false,aperture:1.9,lidar:false,plate:'rounded',layout:'vertical'}}
  ];
  const layouts = {
    triangle:[{x:22,y:12},{x:47,y:19},{x:22,y:27},{x:48,y:33},{x:72,y:12}],
    vertical:[{x:22,y:10},{x:22,y:24},{x:22,y:38},{x:47,y:14},{x:47,y:30}],
    horizontal:[{x:17,y:16},{x:40,y:16},{x:63,y:16},{x:84,y:16},{x:40,y:31}],
    square:[{x:30,y:13},{x:62,y:13},{x:30,y:28},{x:62,y:28},{x:78,y:38}],
    diagonal:[{x:18,y:9},{x:35,y:18},{x:52,y:27},{x:69,y:36},{x:84,y:10}]
  };
  const clamp = (n,a,b)=>Math.max(a,Math.min(b,n));
  const clone = obj=>JSON.parse(JSON.stringify(obj));
  const part = (c,k)=>parts[k].find(p=>p.id===c[k]);
  function validConfig(c) {
    return !!c && keys.every(k=>parts[k].some(p=>p.id===c[k])) && flags.every(k=>typeof c[k]==='boolean') && ['color','plateColor','ringColor'].every(k=>/^#[0-9a-f]{6}$/i.test(c[k])) && Object.entries(ranges).every(([k,[a,b]])=>Number.isFinite(c[k])&&c[k]>=a&&c[k]<=b) && typeof c.engraving==='string'&&c.engraving.length<=22 && Array.isArray(c.cameraPositions)&&c.cameraPositions.length===5&&c.cameraPositions.every(p=>p&&Number.isFinite(p.x)&&Number.isFinite(p.y)&&p.x>=0&&p.x<=100&&p.y>=0&&p.y<=50) && kits.some(k=>k.id===c.cameraKit);
  }
  const displayDimensions = inch=>({width:inch*25.4/Math.sqrt(1+Math.pow(19.5/9,2)),height:inch*25.4/Math.sqrt(1+Math.pow(9/19.5,2))});
  function fits(c,size=part(c,'bodySize'),display=part(c,'displaySize')) {
    const d=displayDimensions(display.inch),b=part(c,'bezel').mm;
    return display.inch<=size.inch && d.width+2*b+1<=size.width && d.height+2*b+1<=size.height;
  }
  function reconcile(input,changedKey) {
    const c=clone(input),notes=[];
    if (!fits(c)) {
      if (changedKey==='displaySize') {
        const size=parts.bodySize.find(s=>fits(c,s));
        if(size){c.bodySize=size.id;notes.push('Корпус збільшено: '+size.name);}
        else {
          c.bodySize=parts.bodySize.at(-1).id;
          const b=[...parts.bezel].find(b=>fits({...c,bezel:b.id}));
          if(b)c.bezel=b.id;
          notes.push('Для великого екрана підібрано більший корпус і тонші рамки.');
        }
      } else {
        const display=[...parts.displaySize].reverse().find(d=>fits(c,part(c,'bodySize'),d));
        if(display){c.displaySize=display.id;notes.push('Екран підігнано під корпус: '+display.name);}
        else {
          c.displaySize=parts.displaySize[0].id;
          const b=parts.bezel.find(b=>fits({...c,bezel:b.id}));
          if(b)c.bezel=b.id;
          notes.push('Для компактного корпуса зменшено екран і ширину рамок.');
        }
      }
    }
    if(part(c,'cameraCount').count===1 && c.zoom!=='z1'){c.zoom='z1';notes.push('Телефото потребує щонайменше двох модулів.');}
    if(c.frontCamera==='none' && c.island){c.island=false;notes.push('Без фронталки острів вимкнено.');}
    return {config:c,notes};
  }
  function applyKit(c,id) {
    const kit=kits.find(k=>k.id===id);
    if(!kit||!kit.values)return {...clone(c),cameraKit:'custom'};
    const {layout,...values}=kit.values;
    return reconcile({...clone(c),...values,cameraKit:id,cameraPositions:clone(layouts[layout])},'cameraKit').config;
  }
  function cameraLayout(c) {
    const size=part(c,'bodySize'),sensor=part(c,'sensorSize'),count=part(c,'cameraCount').count;
    const mainMM=(10.5+Math.sqrt(sensor.area)*3.4)*c.lensScale;
    const result=[];
    for(let i=0;i<count;i++) {
      const mm=(i===0?mainMM:(i===count-1&&c.zoom!=='z1'?mainMM*.88:mainMM*.80));
      const rx=mm/size.width*50,ry=mm/size.height*50;
      let x=clamp(c.cameraPositions[i].x,rx+3,97-rx),y=clamp(c.cameraPositions[i].y,ry+3,45-ry);
      const collides=(xx,yy)=>result.some(p=>Math.hypot((xx-p.x)*size.width/100,(yy-p.y)*size.height/100)<(mm+p.mm)/2+1.2);
      if(collides(x,y)) {
        const spots=[];
        for(let yy=ry+3;yy<=45-ry;yy+=2)for(let xx=rx+3;xx<=97-rx;xx+=2)if(!collides(xx,yy))spots.push({x:xx,y:yy,d:Math.hypot(xx-x,(yy-y)*2)});
        spots.sort((a,b)=>a.d-b.d); if(spots[0])({x,y}=spots[0]);
      }
      result.push({x,y,mm,rx,ry,label:i===0?'MAIN':i===count-1&&c.zoom!=='z1'?'TELE':i===1?'ULTRA':'AUX',periscope:i===count-1&&part(c,'zoom').zoom>=5});
    }
    return result;
  }
  function model(c) {
    if(!validConfig(c))throw new Error('Некоректна збірка');
    const p=Object.fromEntries(keys.map(k=>[k,part(c,k)]));
    const d=displayDimensions(p.displaySize.inch),layout=cameraLayout(c);
    p.body={...p.body,color:c.color,radius:p.shape.radius,material:p.body.name,space:(p.bodySize.width*p.bodySize.height)/(76*160)};
    p.screen={...p.screen,hz:p.refresh.hz,oled:p.panel.oled,watts:p.panel.watts*Math.pow(p.displaySize.inch/6.3,2)*(1+(p.refresh.hz-60)/180)*(p.screen.cost*.28+.72)};
    const cameraMass=9+p.cameraCount.count*3.2+p.sensorSize.area*3+p.zoom.zoom*.65+(c.ois?2:0)+(c.lidar?2:0);
    const cameraBottom=Math.max(...layout.map(l=>l.y+l.ry))/100;
    const boardBottom=Math.max(.36,cameraBottom+.16);
    const fit=clamp(1.28+p.body.space*.28-p.battery.bulk*.28-p.cooling.size*.13-cameraMass*.0018-(boardBottom-.32)*.4,.55,1.08);
    const conductance=p.body.thermal+p.cooling.conductance*fit;
    const ramFactor=p.ram.bandwidth*(.72+.28*Math.min(1,p.ram.gb/6));
    const extrasPower=(c.island?.035:0)+(c.led?.06:0)+(c.stereo?.08:0)+p.storageType.watts;
    const peakWatts=p.cpu.watts+p.screen.watts+p.ram.watts+p.cooling.watts+.45+extrasPower;
    const powerFactor=Math.min(1,p.battery.maxWatts/peakWatts);
    const rawFPS=p.cpu.performance*ramFactor*Math.pow(powerFactor,.8)/p.screen.cost;
    let price=keys.reduce((sum,k)=>sum+p[k].price,0)+(c.lidar?850:0)+(c.island?260:0)+(c.nfc?100:0)+(c.wireless?450:0)+(c.stereo?180:0)+(c.led?140:0)+(c.ois?420:0)+(c.variableAperture?850:0)+(c.accentStripe?80:0);
    const weight=27+p.body.mass*p.body.space+p.battery.mass+p.cooling.mass+p.ram.gb*.3+cameraMass+(c.wireless?8:0)+(p.storageCapacity.gb>=1024?2:0);
    const mass=10+p.body.mass*.08+p.battery.mass*.035+p.cooling.mass*.10+cameraMass*.05;
    const thickness=6.1+p.battery.bulk*1.5+p.cooling.size*.65+(p.sensorSize.area>1.5?.3:0);
    const protrusion=1.2+p.sensorSize.area*.8+p.zoom.zoom*.09+(c.variableAperture?.35:0);
    const wh=p.battery.mah*3.85/1000*.91;
    const isp=clamp(.78+p.cpu.performance/800,.8,1.15);
    const daylight=clamp(32+Math.sqrt(p.cameraMP.mp)*3.5+p.sensorSize.area*8+p.lens.quality*12+isp*7,0,100);
    const night=clamp((15+Math.sqrt(p.sensorSize.area)*29)*p.sensorMaker.quality*p.lens.quality*Math.pow(1.8/c.aperture,.7)+(c.ois?12:0)+isp*6,0,100);
    const cameraScore=Math.round(daylight*.48+night*.42+Math.min(10,p.zoom.zoom*1.5));
    const warnings=[];
    if(fit<.85)warnings.push('Мало місця для охолодження: '+Math.round(fit*100)+'% ефективності.');
    if(p.storageType.io<.8)warnings.push('Повільний накопичувач спричиняє підвантаження у складних сценах.');
    if(p.cameraMP.mp>100&&p.sensorSize.area<.65)warnings.push('Багато мегапікселів на малій матриці: деталізація не рятує нічні фото.');
    if(p.zoom.zoom>1&&p.cameraCount.count<2)warnings.push('Окремому телевику бракує модуля.');
    if(!fits(c))warnings.push('Несумісні габарити корпуса й екрана.');
    const accessories={};
    function placeAccessory(x,y,radius){
      const collides=(xx,yy)=>layout.some(l=>Math.hypot((xx-l.x)*p.bodySize.width/100,(yy-l.y)*p.bodySize.height/100)<l.mm/2+radius+1)||Object.values(accessories).some(a=>Math.hypot((xx-a.x)*p.bodySize.width/100,(yy-a.y)*p.bodySize.height/100)<radius+a.radius+1);
      if(collides(x,y)){const spots=[];for(let yy=6;yy<44;yy+=2)for(let xx=8;xx<94;xx+=2)if(!collides(xx,yy))spots.push({x:xx,y:yy,d:Math.hypot(xx-x,(yy-y)*2)});spots.sort((a,b)=>a.d-b.d);if(spots[0])({x,y}=spots[0]);}
      return{x,y,radius};
    }
    accessories.flash=placeAccessory(c.flashX,c.flashY,2);
    if(c.lidar)accessories.lidar=placeAccessory(c.lidarX,c.lidarY,2.1);
    return {p,price,fit,conductance,ramFactor,rawFPS,peakWatts,powerFactor,weight,mass,wh,thickness,protrusion,score:Math.round(rawFPS*7),extrasPower,io:p.storageType.io,layout,accessories,boardBottom,display:d,daylight,night,cameraScore,warnings,photoMB:p.cameraMP.mp*.22,photoCount:Math.floor(Math.max(0,p.storageCapacity.gb-24)*1024/(p.cameraMP.mp*.22))};
  }
  function migrate(old) {
    if(!old||typeof old!=='object')return null;
    const updated=clone(old);
    for(const key of decorationKeys)if(!Object.prototype.hasOwnProperty.call(updated,key))updated[key]=defaults[key];
    if(!Object.prototype.hasOwnProperty.call(old,'lidarX')&&Number.isFinite(old.flashX))updated.lidarX=clamp(old.flashX+5,12,87);
    if(!Object.prototype.hasOwnProperty.call(old,'lidarY')&&Number.isFinite(old.flashY))updated.lidarY=clamp(old.flashY+7,8,43);
    if(!Object.prototype.hasOwnProperty.call(old,'stripeHeight')&&old.accentStripe)updated.stripeHeight=100;
    if(updated.displaySize==='d72')updated.displaySize='d71';
    if(validConfig(updated))return fits(updated)?updated:reconcile(updated,'displaySize').config;
    const bodyMap={mint:['plastic','#91cdb9','compact'],graphite:['aluminum','#596666','regular'],lilac:['glass','#b9acd0','regular'],silver:['aluminum','#c6d0cd','plus'],coral:['plastic','#eaa994','mini'],sand:['magnesium','#d8c89e','max']};
    const cpuMap={g4:'sd695',e6:'d7200',g7:'sd7pg2',nova:'d8300',apex:'sd8g3',ultra:'sd8elite'};
    const screens={hd60:['hd','ips','hz60'],fhd60:['fhd','ips','hz60'],fhd90:['fhd','oled','hz90'],fhd120:['fhd','amoled','hz120'],qhd144:['qhd','ltpo','hz144'],fhd165:['fhd','oled','hz165']};
    if(!bodyMap[old.body]||!cpuMap[old.cpu]||!screens[old.screen]||!['ram','battery','cooling'].every(k=>parts[k].some(p=>p.id===old[k])))return null;
    const [body,color,bodySize]=bodyMap[old.body],[screen,panel,refresh]=screens[old.screen];
    return reconcile({...clone(defaults),body,color,plateColor:color,bodySize,cpu:cpuMap[old.cpu],screen,panel,refresh,ram:old.ram,battery:old.battery,cooling:old.cooling},'bodySize').config;
  }
  const fingerprint=c=>JSON.stringify([...keys,...flags,...Object.keys(ranges),'color','plateColor','ringColor','engraving','cameraPositions'].map(k=>c[k]));
  function randomConfig() {
    const c=clone(defaults);
    keys.forEach(k=>c[k]=parts[k][Math.floor(Math.random()*parts[k].length)].id);
    ['color','plateColor','ringColor'].forEach(k=>c[k]='#'+Math.floor(Math.random()*0xffffff).toString(16).padStart(6,'0'));
    flags.forEach(k=>c[k]=Math.random()>.5);
    c.cameraPositions=clone(Object.values(layouts)[Math.floor(Math.random()*Object.values(layouts).length)]);
    return reconcile(c,'displaySize').config;
  }
  function photoMetrics(c,scene='day',zoom=1) {
    const m=model(c),optical=m.p.cameraCount.count>1?m.p.zoom.zoom:1;
    const digital=Math.max(1,zoom/optical);
    const detail=clamp(((scene==='night'?m.night:m.daylight)+(scene==='portrait'&&c.lidar?6:0))/Math.pow(digital,.55),5,100);
    const noise=clamp((100-(scene==='night'?m.night:m.daylight))*(scene==='night'?.8:.2)+Math.max(0,m.p.cameraMP.mp/m.p.sensorSize.area-120)*.025,1,90);
    const aperture=c.variableAperture&&scene==='day'?Math.max(c.aperture,2.8):c.aperture;
    const bokeh=scene==='portrait'?clamp(Math.sqrt(m.p.sensorSize.area)*8/aperture,1,12):0;
    const motion=scene==='night'?(c.ois?.2:1.5)*(100-m.night)/60:0;
    return {detail,noise,aperture,bokeh,motion,optical,digital,score:Math.round(clamp(detail-noise*.12-motion*2,0,100))};
  }
  return {parts,keys,defaults,flags,ranges,kits,layouts,clone,clamp,validConfig,reconcile,applyKit,cameraLayout,model,migrate,fingerprint,randomConfig,displayDimensions,fits,photoMetrics,formatInches};
});
