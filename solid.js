/* Closed CSS 3D extrusions. The screen and rear cover are caps; perimeter walls join them. */
(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.PhoneSolid=api;})(typeof globalThis!=='undefined'?globalThis:this,function(){
  'use strict';
  const SCALE=232/76;
  const round=n=>Number(n.toFixed(5));
  function roundedOutline(width,height,radius,steps=16){
    const r=Math.max(0,Math.min(radius,width/2,height/2)),points=[];
    for(const [cx,cy,start]of [[width-r,r,-90],[width-r,height-r,0],[r,height-r,90],[r,r,180]])for(let i=0;i<=steps;i++){
      const a=(start+i/steps*90)*Math.PI/180;points.push({x:cx+r*Math.cos(a),y:cy+r*Math.sin(a)});
    }
    return points;
  }
  function ellipseOutline(width,height,steps=64){return Array.from({length:steps},(_,i)=>{const a=i/steps*Math.PI*2;return{x:width/2+Math.cos(a)*width/2,y:height/2+Math.sin(a)*height/2};});}
  function sidePanels(points,back,front,offsetX=0,offsetY=0){
    if(front<=back)return[];
    const panels=[];
    for(let i=0;i<points.length;i++){
      const a=points[i],b=points[(i+1)%points.length],dx=b.x-a.x,dy=b.y-a.y,length=Math.hypot(dx,dy);
      if(length<1e-6)continue;
      panels.push({x:a.x+offsetX,y:a.y+offsetY,z:back,tx:dx/length,ty:dy/length,length,depth:front-back,nx:dy/length,ny:-dx/length});
    }
    return panels;
  }
  function shade(hex,nx,ny){
    const rgb=[1,3,5].map(i=>parseInt(hex.slice(i,i+2),16));
    const brightness=.91+(-nx*.55-ny*.75)*.15;
    return 'rgb('+rgb.map(v=>Math.round(Math.max(0,Math.min(255,v*brightness)))).join(',')+')';
  }
  function wallMarkup(panels,color,kind){
    return panels.map(p=>{
      // Adjacent wall patches overlap by a fraction of a pixel to suppress raster seams.
      const overlap=.65,x=p.x-p.tx*overlap,y=p.y-p.ty*overlap;
      const matrix=[p.tx,p.ty,0,0,0,0,1,0,p.nx,p.ny,0,0,x,y,p.z-.08,1].map(round).join(',');
      const fill=kind==='body-solid-wall'?`linear-gradient(180deg,${shade(color,p.nx-.5,p.ny-.4)},${shade(color,p.nx,p.ny)} 18% 80%,${shade(color,p.nx+.4,p.ny+.3)})`:shade(color,p.nx,p.ny);
      return `<div class="solid-wall ${kind}" style="width:${round(p.length+overlap*2)}px;height:${round(p.depth+.16)}px;background:${fill};transform:matrix3d(${matrix})"></div>`;
    }).join('');
  }
  const cache=new WeakMap();
  function attach(phone){
    if(cache.has(phone))return cache.get(phone);
    phone.querySelector('.frame-stack')?.remove();
    let shell=phone.querySelector('.solid-shell');
    if(!shell){shell=document.createElement('div');shell.className='solid-shell';shell.id='solid-shell';phone.prepend(shell);}
    const rear=document.createElement('div');rear.className='rear-solid';
    const inner=document.createElement('div');inner.className='rear-solid-inner';rear.append(inner);
    const walls=document.createElement('div');walls.className='camera-solid-walls';inner.append(walls);
    for(const id of ['camera-plate','rear-cameras','rear-flash','rear-lidar'])inner.append(document.getElementById(id));
    phone.append(rear);
    const buttons=document.createElement('div');buttons.className='solid-buttons';phone.append(buttons);
    const ports=document.createElement('div');ports.className='solid-bottom-ports';ports.innerHTML='<i></i><span></span><i></i>';phone.append(ports);
    const state={shell,rear,inner,walls,buttons,ports,bodyKey:'',cameraKey:''};cache.set(phone,state);return state;
  }
  const plateRadius=(shape,w,h)=>Math.min(w/2,h/2,shape==='square'?6:shape==='visor'?30:shape==='bar'?3:16);
  function plateContains(x,y,p){
    x-=p.x;y-=p.y;
    if(x<0||y<0||x>p.w||y>p.h)return false;
    if(p.shape==='circle')return Math.pow((x-p.w/2)/(p.w/2),2)+Math.pow((y-p.h/2)/(p.h/2),2)<=1;
    const r=plateRadius(p.shape,p.w,p.h);
    return Math.hypot(Math.max(r-x,0,x-(p.w-r)),Math.max(r-y,0,y-(p.h-r)))<=r;
  }
  function render(phone,c,m,rect){
    const state=attach(phone),width=Math.round(SCALE*m.p.bodySize.width),height=Math.round(SCALE*m.p.bodySize.height),depth=round(SCALE*m.thickness),radius=m.p.shape.radius;
    const material={aluminum:'#aebcaf',glass:'#9caea6',titanium:'#a5ac9e',ceramic:'#c0cdbd',magnesium:'#8d9f90'};
    const frameColor=c.body==='plastic'?c.color:material[c.body]||c.color;
    phone.style.setProperty('--device-depth',depth+'px');
    const bodyKey=JSON.stringify([width,height,depth,radius,frameColor]);
    if(bodyKey!==state.bodyKey){
      state.bodyKey=bodyKey;
      state.shell.innerHTML=wallMarkup(sidePanels(roundedOutline(width,height,radius),-depth/2,depth/2),frameColor,'body-solid-wall');
      state.buttons.innerHTML='';
      for(const [side,top,length]of [[1,.30,36],[-1,.23,48],[-1,.16,18]]){
        const bw=Math.min(9,Math.max(6,depth*.34)),bd=1.2,r=2,group=document.createElement('div');group.className='solid-button';group.dataset.side=side===1?'right':'left';
        // Rotate around the mounting edge, not the default element center.
        // A small inset keeps the button base embedded in the side wall.
        group.style.cssText=`width:${bw}px;height:${length}px;transform:translate3d(${side===1?width-.2:.2}px,${height*top}px,${side===1?bw/2:-bw/2}px) rotateY(${side*90}deg);`;
        group.innerHTML=wallMarkup(sidePanels(roundedOutline(bw,length,r,6),0,bd),frameColor,'button-solid-wall')+`<div class="solid-button-cap" style="border-radius:${r}px;background:${frameColor};transform:translateZ(${bd}px)"></div>`;
        state.buttons.append(group);
      }
      state.ports.style.cssText=`width:${width}px;height:${depth}px;transform:translate3d(0,${height+.12}px,${-depth/2}px) rotateX(90deg);`;
    }
    const rw=width-2,rh=height-2;
    const plate={shape:c.plate,x:rect.x/100*rw,y:rect.y/100*rh,w:rect.w/100*rw,h:rect.h/100*rh};
    const hasPlate=c.plate!=='none';
    const plateDepth=hasPlate?round(Math.min(1.4,.45+m.p.sensorSize.area*.25+m.p.zoom.zoom*.04)*SCALE):0;
    const lensDepth=round(Math.max(m.protrusion,.9)*SCALE);
    state.rear.style.setProperty('--plate-depth',plateDepth+'px');
    state.rear.style.setProperty('--lens-depth',lensDepth+'px');
    state.rear.dataset.plateDepth=plateDepth;state.rear.dataset.lensDepth=lensDepth;
    const key=JSON.stringify([width,height,plate,plateDepth,lensDepth,c.plateColor,c.ringColor,m.layout]);
    if(key!==state.cameraKey){
      state.cameraKey=key;let markup='';
      if(hasPlate){const outline=c.plate==='circle'?ellipseOutline(plate.w,plate.h,96):roundedOutline(plate.w,plate.h,plateRadius(c.plate,plate.w,plate.h));markup+=wallMarkup(sidePanels(outline,0,plateDepth,plate.x,plate.y),c.plateColor,'plate-solid-wall');}
      for(const l of m.layout){
        const diameter=l.mm*SCALE,x=l.x/100*rw,y=l.y/100*rh,base=hasPlate&&plateContains(x,y,plate)?plateDepth:0;
        markup+=wallMarkup(sidePanels(ellipseOutline(diameter,diameter,64),base,lensDepth,x-diameter/2,y-diameter/2),c.ringColor,'lens-solid-wall');
      }
      state.walls.innerHTML=markup;
    }
    for(const [id,p]of [['rear-flash',m.accessories.flash],['rear-lidar',m.accessories.lidar]]){
      if(!p)continue;
      const z=(hasPlate&&plateContains(p.x/100*rw,p.y/100*rh,plate)?plateDepth:0)+.18;
      document.getElementById(id).style.transform=`translate(-50%,-50%) translateZ(${z}px)`;
    }
  }
  return{roundedOutline,ellipseOutline,sidePanels,plateContains,render,SCALE};
});
