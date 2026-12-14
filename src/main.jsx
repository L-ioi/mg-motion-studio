import React, { useEffect, useMemo, useRef, useState } from 'react'
import { createRoot } from 'react-dom/client'
import JSZip from 'jszip'
import {
  Play, Pause, RotateCcw, 下载, Film, Type, Shapes, BarChart3,
  Layers, Sparkles, Settings2, Monitor, Smartphone, Square, Upload,
  ChevronDown, Plus, Trash2, Eye, EyeOff, Lock, Unlock, ArrowUp,
  ArrowDown, KeyRound, Image as ImageIcon, FileImage, X, 保存,
  FolderOpen, 复制
} from 'lucide-react'
import './style.css'

const models = [
  { id:'title', name:'标题包装', category:'文字', icon:Type, desc:'主标题与副标题组合' },
  { id:'kinetic', name:'文字动效', category:'文字', icon:Sparkles, desc:'逐字显现与动态强调' },
  { id:'shapes', name:'几何图形', category:'图形', icon:Shapes, desc:'扁平几何形状组合' },
  { id:'counter', name:'数字增长', category:'数据', icon:BarChart3, desc:'数字递增与进度展示' },
  { id:'infographic', name:'信息模块', category:'信息', icon:Layers, desc:'卡片式信息排版' },
  { id:'transition', name:'图形转场', category:'转场', icon:Film, desc:'色块遮罩与运动转场' },
]
const presets = [
  ['title','极简标题','上浮',1.0,'#B8F36B'],['title','居中聚焦','原位淡入',.85,'#8BE0D1'],['title','侧边标识','上浮',1.2,'#F3B66B'],['title','细线强调','原位淡入',1.0,'#A9B8FF'],['title','品牌开场','上浮',1.35,'#E8A7D4'],
  ['kinetic','逐字显现','上浮',.8,'#B8F36B'],['kinetic','快速打字','原位淡入',1.35,'#8BE0D1'],['kinetic','节奏跳入','上浮',1.1,'#F3B66B'],['kinetic','轻柔浮现','原位淡入',.7,'#A9B8FF'],['kinetic','强调标题','上浮',1.5,'#E8A7D4'],
  ['shapes','几何交错','上浮',1.0,'#B8F36B'],['shapes','圆形聚合','原位淡入',.85,'#8BE0D1'],['shapes','方块旋转','上浮',1.2,'#F3B66B'],['shapes','线面构成','原位淡入',1.0,'#A9B8FF'],['shapes','节奏图形','上浮',1.4,'#E8A7D4'],
  ['counter','数字递增','上浮',1.0,'#B8F36B'],['counter','进度达成','原位淡入',1.1,'#8BE0D1'],['counter','年度数据','上浮',.9,'#F3B66B'],['counter','数据聚焦','原位淡入',1.25,'#A9B8FF'],['counter','百分比展示','上浮',1.35,'#E8A7D4'],
  ['infographic','三栏信息','上浮',1.0,'#B8F36B'],['infographic','模块卡片','原位淡入',.9,'#8BE0D1'],['infographic','步骤说明','上浮',1.2,'#F3B66B'],['infographic','产品卖点','原位淡入',1.0,'#A9B8FF'],['infographic','清单展示','上浮',1.3,'#E8A7D4'],
  ['transition','横向遮罩','上浮',1.0,'#B8F36B'],['transition','色块推进','原位淡入',.8,'#8BE0D1'],['transition','章节切换','上浮',1.15,'#F3B66B'],['transition','品牌转场','原位淡入',1.3,'#A9B8FF'],['transition','极简收尾','上浮',.95,'#E8A7D4']
].map((v,i)=>({id:`preset-${i+1}`,model:v[0],name:v[1],direction:v[2],speed:v[3],accent:v[4]}))

const defaults = {
  title:'让创意动起来', subtitle:'把复杂的信息，变成清晰的视觉语言',
  accent:'#B8F36B', bg:'#171A20', text:'#F5F6F2', secondary:'#A6ABB5',
  duration:5, speed:1, fontSize:76, x:50, y:48, scale:100, rotation:0,
  progress:78, number:2026, direction:'上浮', easing:'平滑', showDecor:true
}
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v))
const ease=(t)=>t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2
const lerp=(a,b,t)=>a+(b-a)*t

function trackAt(layer,time){
  const frames=[...(layer.keyframes||[])].sort((a,b)=>a.time-b.time)
  if(!frames.length)return {x:layer.x,y:layer.y,scale:layer.scale,opacity:layer.opacity}
  if(time<=frames[0].time)return {...frames[0]}
  if(time>=frames[frames.length-1].time)return {...frames[frames.length-1]}
  let a=frames[0],b=frames[frames.length-1]
  for(let i=0;i<frames.length-1;i++){if(time>=frames[i].time&&time<=frames[i+1].time){a=frames[i];b=frames[i+1];break}}
  const span=Math.max(.0001,b.time-a.time), t=ease(clamp((time-a.time)/span,0,1))
  return {x:lerp(a.x,b.x,t),y:lerp(a.y,b.y,t),scale:lerp(a.scale,b.scale,t),opacity:lerp(a.opacity,b.opacity,t)}
}
function drawScene(ctx,w,h,model,p,t,transparent=false){
  ctx.clearRect(0,0,w,h)
  if(!transparent){ctx.fillStyle=p.bg;ctx.fillRect(0,0,w,h)}
  const u=clamp(t/p.duration,0,1), e=ease(u), cx=w*p.x/100, cy=h*p.y/100
  const accent=p.accent, fg=p.text, muted=p.secondary
  const font=(size,weight=700)=>`${weight} ${size}px ${p.fontFamily||'Inter, "PingFang SC", "Microsoft YaHei", sans-serif'}`
  const line=(x1,y1,x2,y2,color,width=2)=>{ctx.strokeStyle=color;ctx.lineWidth=width;ctx.beginPath();ctx.moveTo(x1,y1);ctx.lineTo(x2,y2);ctx.stroke()}
  const round=(x,y,ww,hh,r,color)=>{ctx.fillStyle=color;ctx.beginPath();ctx.roundRect(x,y,ww,hh,r);ctx.fill()}
  ctx.save();ctx.translate(cx,cy);ctx.rotate(p.rotation*Math.PI/180);ctx.scale(p.scale/100,p.scale/100)
  if(model==='title'||model==='kinetic'){
    const rise=p.direction==='上浮'?(1-e)*70:0, alpha=clamp(u*3,0,1)
    ctx.globalAlpha=alpha
    if(p.showDecor){round(-w*.36,-h*.27,7,h*.54,4,accent);line(-w*.31,h*.22,w*.30,h*.22,accent,2);ctx.fillStyle=accent;ctx.beginPath();ctx.arc(w*.30,h*.22,5,0,Math.PI*2);ctx.fill()}
    ctx.textAlign='left';ctx.textBaseline='middle';ctx.font=font(p.fontSize)
    if(model==='kinetic'){
      const chars=[...p.title].slice(0,40), widths=chars.map(ch=>ctx.measureText(ch).width), gap=p.fontSize*.06
      let xx=-widths.reduce((a,b)=>a+b,0)/2-gap*(chars.length-1)/2
      chars.forEach((ch,i)=>{const local=clamp(u*1.8-i*.075,0,1);ctx.globalAlpha=local;ctx.fillStyle=fg;ctx.fillText(ch,xx,-h*.04+(1-ease(local))*45);xx+=widths[i]+gap})
    }else{ctx.fillStyle=fg;ctx.fillText(p.title,-w*.31,-h*.06+rise)}
    ctx.globalAlpha=alpha;ctx.font=font(Math.max(16,p.fontSize*.25),500);ctx.fillStyle=muted;ctx.fillText(p.subtitle,-w*.31,h*.12+rise*.5)
    if(p.showDecor){ctx.font=font(14,600);ctx.fillStyle=accent;ctx.fillText('MOTION / DESIGN',-w*.31,-h*.22+rise*.5)}
  }else if(model==='shapes'){
    ctx.globalAlpha=clamp(u*2.5,0,1);ctx.save();ctx.rotate(e*Math.PI*.5);round(-w*.18,-h*.16,w*.23*e,h*.23*e,18,accent);ctx.restore()
    ctx.beginPath();ctx.arc(w*.12,-h*.06,h*.13*e,0,Math.PI*2);ctx.fillStyle=fg;ctx.fill()
    ctx.save();ctx.translate(-w*.02,h*.16);ctx.rotate(-e*.8);ctx.fillStyle=accent;ctx.globalAlpha=.55;ctx.fillRect(-h*.09,-h*.09,h*.18,h*.18);ctx.restore()
    line(-w*.31,h*.29,w*.29,h*.29,fg,2);ctx.font=font(18,600);ctx.fillStyle=muted;ctx.textAlign='center';ctx.fillText('FORM / MOTION / BALANCE',0,h*.37)
  }else if(model==='counter'){
    ctx.globalAlpha=clamp(u*2,0,1);ctx.textAlign='center';ctx.textBaseline='middle';ctx.font=font(22,600);ctx.fillStyle=muted;ctx.fillText('累计完成项目',0,-h*.2)
    ctx.font=font(112);ctx.fillStyle=fg;ctx.fillText(Math.round(p.number*e).toLocaleString(),0,-h*.015)
    round(-w*.27,h*.14,w*.54,h*.018,8,fg);round(-w*.27,h*.14,w*.54*clamp(p.progress/100*e,0,1),h*.018,8,accent)
    ctx.font=font(18,600);ctx.fillStyle=accent;ctx.fillText(`${Math.round(p.progress*e)}%`,0,h*.25)
  }else if(model==='infographic'){
    const cards=[['01','策略规划','让内容更有方向'],['02','视觉设计','建立统一的表达'],['03','动态呈现','让信息自然流动']]
    const cw=w*.22,ch=h*.36,gap=w*.035,start=-1.5*cw-gap
    cards.forEach((c,i)=>{const x=start+i*(cw+gap),d=clamp((u-i*.12)*2.5,0,1);ctx.globalAlpha=d;round(x,-ch/2+(1-ease(d))*45,cw,ch,14,'rgba(255,255,255,.07)');round(x+18,-ch/2+18,34,4,2,accent);ctx.textAlign='left';ctx.fillStyle=accent;ctx.font=font(15,700);ctx.fillText(c[0],x+18,-ch/2+60+(1-ease(d))*45);ctx.fillStyle=fg;ctx.font=font(24,700);ctx.fillText(c[1],x+18,-ch/2+112+(1-ease(d))*45);ctx.fillStyle=muted;ctx.font=font(14,500);ctx.fillText(c[2],x+18,-ch/2+151+(1-ease(d))*45)})
  }else if(model==='transition'){
    ctx.globalAlpha=1;ctx.fillStyle=accent;ctx.fillRect(-w/2,-h/2,w*clamp(u*1.5,0,1),h)
    ctx.fillStyle=fg;ctx.font=font(48);ctx.textAlign='center';ctx.fillText('NEXT CHAPTER',0,0);ctx.fillStyle=muted;ctx.font=font(16,500);ctx.fillText('A NEW VISUAL STORY',0,45)
  }
  ctx.restore()
}
function App(){
  const canvasRef=useRef(null),raf=useRef(null),last=useRef(0),recording=useRef(false)
  const [model,setModel]=useState('title'),[params,setParams]=useState(defaults),[playing,setPlaying]=useState(true),[time,setTime]=useState(0),[ratio,setRatio]=useState('16:9')
  const [category,setCategory]=useState('全部'),[presetId,setPresetId]=useState('preset-1')
  const [layers,setLayers]=useState([{id:'scene',name:'主动画场景',type:'scene',visible:true,locked:false,x:50,y:48,scale:100,opacity:100,keyframes:[]}])
  const [selected,setSelected]=useState('scene'),[notice,setNotice]=useState(''),[exporting,setExporting]=useState(false)
  const [fontName,setFontName]=useState('')
  const active=models.find(m=>m.id===model), selectedLayer=layers.find(l=>l.id===selected)||layers[0]
  const dims=ratio==='16:9'?[960,540]:ratio==='9:16'?[540,960]:[720,720]
  const update=(k,v)=>setParams(p=>({...p,[k]:v}))
  const updateLayer=(id,patch)=>setLayers(ls=>ls.map(l=>l.id===id?{...l,...patch}:l))
  const setAnimatedProperty=(id,key,value)=>{
    setLayers(ls=>ls.map(l=>{
      if(l.id!==id)return l
      if((l.keyframes||[]).length){
        const frames=[...l.keyframes],idx=frames.findIndex(k=>Math.abs(k.time-time)<.035)
        if(idx>=0)frames[idx]={...frames[idx],[key]:value}
        else frames.push({time:+time.toFixed(2),x:trackAt(l,time).x,y:trackAt(l,time).y,scale:trackAt(l,time).scale,opacity:trackAt(l,time).opacity,[key]:value})
        return {...l,keyframes:frames.sort((a,b)=>a.time-b.time)}
      }
      return {...l,[key]:value}
    }))
  }
  const shownPresets=presets.filter(p=>category==='全部'||models.find(m=>m.id===p.model)?.category===category)
  const applyPreset=(pr)=>{setPresetId(pr.id);setModel(pr.model);setParams(p=>({...p,accent:pr.accent,direction:pr.direction,speed:pr.speed}));setTime(0);setPlaying(true)}
  const render=(t,transparent=false)=>{
    const canvas=canvasRef.current,ctx=canvas?.getContext('2d',{alpha:true});if(!canvas||!ctx)return
    const base=layers.find(l=>l.id==='scene')
    const tr=base?trackAt(base,t):{x:50,y:48,scale:100,opacity:100}
    if(base?.visible===false){ctx.clearRect(0,0,canvas.width,canvas.height);if(!transparent){ctx.fillStyle=params.bg;ctx.fillRect(0,0,canvas.width,canvas.height)}}
    const pp={...params,fontFamily:fontName||undefined,x:tr.x,y:tr.y,scale:params.scale*tr.scale/100}
    if(transparent)pp.bg='rgba(0,0,0,0)'
    if(base?.visible!==false){ctx.save();ctx.globalAlpha=tr.opacity/100;drawScene(ctx,canvas.width,canvas.height,model,pp,t,transparent);ctx.restore()}
    layers.filter(l=>l.type==='asset'&&l.visible&&l.src).forEach(l=>{
      const v=trackAt(l,t)
      if(l._img?.complete){ctx.save();ctx.globalAlpha=v.opacity/100;ctx.translate(canvas.width*v.x/100,canvas.height*v.y/100);ctx.rotate((l.rotation||0)*Math.PI/180);ctx.scale(v.scale/100,v.scale/100);const iw=l._img.naturalWidth||l._img.width,ih=l._img.naturalHeight||l._img.height;const maxW=canvas.width*.42,maxH=canvas.height*.65,s=Math.min(maxW/iw,maxH/ih,1)*(l.size||100)/100;ctx.drawImage(l._img,-iw*s/2,-ih*s/2,iw*s,ih*s);ctx.restore()}
    })
  }
  useEffect(()=>{const c=canvasRef.current;if(!c)return;c.width=dims[0];c.height=dims[1];render(time,false)},[ratio])
  useEffect(()=>{render(time,false)},[model,params,time,layers,fontName])
  useEffect(()=>{
    const loop=stamp=>{if(!last.current)last.current=stamp;const dt=(stamp-last.current)/1000;last.current=stamp;if(playing)setTime(v=>{const n=v+dt*params.speed;return n>params.duration?0:n});raf.current=requestAnimationFrame(loop)}
    raf.current=requestAnimationFrame(loop);return()=>{cancelAnimationFrame(raf.current);last.current=0}
  },[playing,params.speed,params.duration])
  const seek=v=>{setTime(v);setPlaying(false)}
  const addKeyframe=()=>{
    if(!selectedLayer)return
    const key={time:+time.toFixed(2),x:selectedLayer.x,y:selectedLayer.y,scale:selectedLayer.scale,opacity:selectedLayer.opacity}
    const frames=[...(selectedLayer.keyframes||[]).filter(k=>Math.abs(k.time-key.time)>.01),key].sort((a,b)=>a.time-b.time)
    updateLayer(selected,{keyframes:frames});setNotice(`已在 ${key.time.toFixed(2)} 秒添加关键帧`)
  }
  const deleteKeyframe=(idx)=>updateLayer(selected,{keyframes:selectedLayer.keyframes.filter((_,i)=>i!==idx)})
  const addAsset=async(file)=>{
    if(!file)return
    if(file.type.startsWith('font/')||/\.(ttf|otf|woff2?)$/i.test(file.name)){const family=`Custom-${Date.now()}`;const ff=new FontFace(family,`url(${URL.createObjectURL(file)})`);await ff.load();document.fonts.add(ff);setFontName(family);setNotice(`字体 ${file.name} 已载入，可在系统字体列表中使用`);return}
    if(!file.type.startsWith('image/')&&!file.name.endsWith('.svg')){setNotice('请选择 PNG、JPG、WebP 或 SVG 图片，或字体文件。');return}
    const src=await new Promise((resolve,reject)=>{const r=new FileReader();r.onload=()=>resolve(r.result);r.onerror=reject;r.readAsDataURL(file)})
    const img=new Image();img.onload=()=>{const id=`asset-${Date.now()}`;const layer={id,name:file.name,type:'asset',src,_img:img,visible:true,locked:false,x:50,y:50,scale:100,opacity:100,size:100,rotation:0,keyframes:[]};setLayers(ls=>[...ls,layer]);setSelected(id);setNotice(`已添加素材：${file.name}`)};img.src=src
  }
  const moveLayer=(id,dir)=>setLayers(ls=>{const a=[...ls],i=a.findIndex(x=>x.id===id),j=i+dir;if(i<0||j<0||j>=a.length)return ls;[a[i],a[j]]=[a[j],a[i]];return a})
  const deleteLayer=id=>{if(id==='scene')return;setLayers(ls=>ls.filter(l=>l.id!==id));if(selected===id)setSelected('scene')}
  const downloadBlob=(blob,name)=>{const a=document.createElement('a'),url=URL.createObjectURL(blob);a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),3000)}
  const exportPngSequence=async()=>{
    const canvas=canvasRef.current;if(!canvas)return
    setExporting(true);setPlaying(false)
    try{
      const zip=new JSZip(),frames=Math.ceil(params.duration*30),folder=zip.folder('mg-png-sequence')
      const originalTime=time
      for(let i=0;i<frames;i++){
        const t=i/30;render(t,true)
        const blob=await new Promise(resolve=>canvas.toBlob(resolve,'image/png'))
        if(blob)folder.file(`frame_${String(i+1).padStart(5,'0')}.png`,blob)
        if(i%15===0){await new Promise(r=>setTimeout(r,0))}
      }
      folder.file('README.txt',`MG Motion Studio PNG sequence\nFrame rate: 30 fps\nDuration: ${params.duration}s\nCanvas: ${dims[0]}x${dims[1]}\nBackground: transparent\nImport the numbered PNG files as an image sequence in Premiere Pro or After Effects.`)
      const blob=await zip.generateAsync({type:'blob'});downloadBlob(blob,'mg-transparent-png-sequence.zip');setTime(originalTime);render(originalTime,false);setNotice(`已导出 ${frames} 张透明 PNG 帧。`)
    }catch(e){setNotice('PNG 序列导出失败，请检查浏览器内存或缩短动画时长。')}
    finally{setExporting(false)}
  }
  const exportWebm=async()=>{
    const canvas=canvasRef.current
    if(!canvas.captureStream||!window.MediaRecorder){setNotice('当前浏览器不支持 WebM 录制，请使用新版 Chrome 或 Edge。');return}
    const stream=canvas.captureStream(30),mime=['video/webm;codecs=vp9','video/webm;codecs=vp8','video/webm'].find(x=>MediaRecorder.isTypeSupported(x))
    if(!mime){setNotice('浏览器不支持 WebM 编码。');return}
    setExporting(true);setPlaying(false);setTime(0);const chunks=[],rec=new MediaRecorder(stream,{mimeType:mime,videoBitsPerSecond:12000000})
    rec.ondataavailable=e=>{if(e.data.size)chunks.push(e.data)}
    rec.onstop=()=>{downloadBlob(new Blob(chunks,{type:mime}),'mg-video.webm');stream.getTracks().forEach(t=>t.stop());setExporting(false);setNotice('WebM 已导出。透明 Alpha 是否保留取决于浏览器编码器。')}
    rec.start();const start=performance.now()
    const tick=()=>{const elapsed=(performance.now()-start)/1000;const t=Math.min(params.duration,elapsed);setTime(t);render(t,false);if(elapsed>=params.duration)rec.stop();else requestAnimationFrame(tick)}
    requestAnimationFrame(tick)
  }
  const exportMp4=async()=>{
    const canvas=canvasRef.current
    if(!canvas.captureStream||!window.MediaRecorder){setNotice('当前浏览器不支持录制，请使用新版 Chrome 或 Edge。');return}
    const stream=canvas.captureStream(30),mime=['video/webm;codecs=vp9','video/webm;codecs=vp8','video/webm'].find(x=>MediaRecorder.isTypeSupported(x))
    if(!mime){setNotice('浏览器不支持 WebM 编码。');return}
    setExporting(true);setPlaying(false);setTime(0);const chunks=[],rec=new MediaRecorder(stream,{mimeType:mime,videoBitsPerSecond:16000000})
    rec.ondataavailable=e=>{if(e.data.size)chunks.push(e.data)}
    rec.onstop=async()=>{
      stream.getTracks().forEach(t=>t.stop())
      const webm=new Blob(chunks,{type:mime})
      try{
        const form=new FormData();form.append('video',webm,'mg-video.webm')
        const response=await fetch(`${import.meta.env.VITE_MP4_API_URL || 'http://localhost:3001'}/api/convert-mp4`,{method:'POST',body:form})
        if(!response.ok)throw new Error('FFmpeg service not available')
        downloadBlob(await response.blob(),'mg-video.mp4');setNotice('MP4 视频已导出。')
      }catch(e){downloadBlob(webm,'mg-video.webm');setNotice('MP4 转码服务不可用，已下载 WebM。请启动 npm run server 并安装 FFmpeg 后再导出 MP4。')}
      finally{setExporting(false)}
    }
    rec.start();const start=performance.now()
    const tick=()=>{const elapsed=(performance.now()-start)/1000,t=Math.min(params.duration,elapsed);setTime(t);render(t,false);if(elapsed>=params.duration)rec.stop();else requestAnimationFrame(tick)}
    requestAnimationFrame(tick)
  }
  const projectPayload=()=>({format:'mg-motion-studio-project',version:3,model,params,ratio,layers:layers.map(({_img,...l})=>l),presetId})
  const saveProject=()=>{const payload=projectPayload();downloadBlob(new Blob([JSON.stringify(payload,null,2)],{type:'application/json'}),'mg-motion-project.json');setNotice('工程文件已保存，可随时重新导入继续编辑。')}
  const loadProject=async(file)=>{
    if(!file)return
    try{
      const data=JSON.parse(await file.text())
      if(data.format!=='mg-motion-studio-project')throw new Error('invalid project')
      const restored=await Promise.all((data.layers||[]).map(async l=>{
        if(l.type!=='asset'||!l.src)return l
        const img=new Image();await new Promise((resolve,reject)=>{img.onload=resolve;img.onerror=reject;img.src=l.src})
        return {...l,_img:img}
      }))
      setModel(data.model||'title');setParams({...defaults,...data.params});setRatio(data.ratio||'16:9');setLayers(restored.length?restored:[{id:'scene',name:'主动画场景',type:'scene',visible:true,locked:false,x:50,y:48,scale:100,opacity:100,keyframes:[]}]);setPresetId(data.presetId||'preset-1');setTime(0);setPlaying(false);setNotice('工程文件已打开。')
    }catch(e){setNotice('工程文件无法读取，请选择 MG Motion Studio 导出的 JSON 工程。')}
  }
  const duplicateKeyframe=(idx)=>{const k=selectedLayer.keyframes[idx];if(!k)return;const next={...k,time:+Math.min(params.duration,k.time+.25).toFixed(2)};updateLayer(selected,{keyframes:[...selectedLayer.keyframes,next].sort((a,b)=>a.time-b.time)});setNotice('已复制关键帧（向后偏移 0.25 秒）')}
  const reset=()=>{setParams(defaults);setTime(0);setPlaying(false);setLayers([{id:'scene',name:'主动画场景',type:'scene',visible:true,locked:false,x:50,y:48,scale:100,opacity:100,keyframes:[]}])}
  const currentTrack=selectedLayer?trackAt(selectedLayer,time):{x:50,y:50,scale:100,opacity:100}
  return <div className="app">
    <header className="topbar"><div className="brand"><div className="brandMark">M</div><div><b>MG MOTION STUDIO</b><small>PARAMETRIC MOTION DESIGNER · 2.0</small></div></div><div className="topActions"><span className="saved"><i/>本地项目</span><label className="ghost fileOpen"><FolderOpen size={15}/> 打开工程<input type="file" accept="application/json,.json" onChange={e=>loadProject(e.target.files?.[0])}/></label><button className="ghost" onClick={saveProject}><Save size={15}/> 保存工程</button><button className="ghost" onClick={reset}><RotateCcw size={15}/> 重置项目</button><button className="primary" onClick={exportMp4} disabled={exporting}><Download size={15}/> 导出 MP4</button></div></header>
    <main className="layout">
      <aside className="sidebar">
        <div className="sideTitle"><span>动画模型库</span><span className="count">30 PRESETS</span></div>
        <div className="filters">{['全部','文字','图形','数据','信息','转场'].map(c=><button key={c} className={category===c?'filter active':'filter'} onClick={()=>setCategory(c)}>{c}</button>)}</div>
        <div className="presetList">{shownPresets.map(pr=>{const m=models.find(x=>x.id===pr.model),Icon=m.icon;return <button key={pr.id} className={presetId===pr.id?'preset active':'preset'} onClick={()=>applyPreset(pr)}><span className="presetIcon"><Icon size={15}/></span><span><b>{pr.name}</b><small>{m.name} · {pr.speed}×</small></span></button>})}</div>
        <div className="sideFoot"><Sparkles size={15}/><span>6 类模型 · 30 种预设</span></div>
      </aside>
      <section className="workspace">
        <div className="workspaceHead"><div><div className="eyebrow">LIVE PREVIEW / 01</div><h1>{active.name}</h1><p>{active.desc} · 关键帧与素材实时合成</p></div><div className="ratioSwitch">{[['16:9',Monitor],['9:16',Smartphone],['1:1',Square]].map(([r,I])=><button key={r} className={ratio===r?'selected':''} onClick={()=>setRatio(r)}><I size={14}/>{r}</button>)}</div></div>
        <div className="stage"><div className="canvasWrap"><canvas ref={canvasRef}/></div><div className="stageMeta"><span><i/>实时渲染</span><span>{dims[0]} × {dims[1]} PX</span><span>30 FPS</span><span>ALPHA READY</span></div></div>
        <div className="timeline"><div className="transport"><button className="play" onClick={()=>setPlaying(!playing)}>{playing?<Pause size={17}/>:<Play size={17}/>}</button><span className="timecode">{time.toFixed(2)}s <em>/ {params.duration.toFixed(1)}s</em></span><div className="scrub"><input aria-label="时间轴" type="range" min="0" max={params.duration} step=".01" value={Math.min(time,params.duration)} onChange={e=>seek(+e.target.value)}/><div className="ticks"><span>00:00</span><span>{(params.duration/2).toFixed(1)}s</span><span>{params.duration.toFixed(1)}s</span></div></div><button className="iconBtn" onClick={()=>{setTime(0);setPlaying(false)}}><RotateCcw size={16}/></button></div>
          <div className="keyframeBar"><div><KeyRound size={14}/> <b>关键帧</b><small>选中图层后，在当前时间记录属性</small></div><button className="keyBtn" onClick={addKeyframe}><Plus size={14}/> 添加关键帧</button></div>
          <div className="keyframeTrack">
            {(selectedLayer?.keyframes || []).length === 0 ? (
              <span className="emptyTrack">暂无关键帧 · 调整图层属性后点击「添加关键帧」</span>
            ) : (
              (selectedLayer.keyframes || []).map((k, i) => (
                <button
                  key={i}
                  className="keyDot"
                  style={{ left: (k.time / params.duration * 100) + '%' }}
                  title={(k.time.toFixed(2)) + 's'}
                  onClick={() => seek(k.time)}
                >
                  <i />
                  <span>{k.time.toFixed(2)}s</span>
                  <Copy size={10} onClick={e => { e.stopPropagation(); duplicateKeyframe(i); }} />
                  <X size={10} onClick={e => { e.stopPropagation(); deleteKeyframe(i); }} />
                </button>
              ))
            )}
          </div>
        </div>
      </section>
      <aside className="inspector">
        <div className="inspectorHead"><div><div className="eyebrow">EDITOR / 02</div><h2><Settings2 size={18}/> 属性检查器</h2></div><button className="resetSmall" onClick={()=>setParams(defaults)}>重置参数</button></div>
        <div className="panelScroll">
          <section className="controlGroup"><h3>动画内容 <span>CONTENT</span></h3><label>主标题<input value={params.title} onChange={e=>update('title',e.target.value)}/></label><label>副标题<input value={params.subtitle} onChange={e=>update('subtitle',e.target.value)}/></label><label>自定义字体<select value={fontName} onChange={e=>setFontName(e.target.value)}><option value="">系统默认字体</option>{fontName&&<option value={fontName}>{fontName}</option>}</select></label></section>
          <section className="controlGroup"><h3>视觉样式 <span>APPEARANCE</span></h3><div className="colorRow">{[['背景','bg'],['主题','accent'],['文字','text']].map(([n,k])=><label key={k} className="colorControl"><span>{n}</span><input type="color" value={params[k]} onChange={e=>update(k,e.target.value)}/></label>)}</div><label>标题字号 <b>{params.fontSize}px</b><input type="range" min="24" max="120" value={params.fontSize} onChange={e=>update('fontSize',+e.target.value)}/></label><label>动画时长 <b>{params.duration.toFixed(1)}s</b><input type="range" min="2" max="15" step=".5" value={params.duration} onChange={e=>{update('duration',+e.target.value);setTime(0)}}/></label><label>播放速度 <b>{params.speed.toFixed(1)}×</b><input type="range" min=".3" max="2.5" step=".1" value={params.speed} onChange={e=>update('speed',+e.target.value)}/></label></section>
          <section className="controlGroup"><h3>图层属性 <span>LAYER TRANSFORM</span></h3><div className="selectedLayerName">{selectedLayer?.name||'未选择图层'}</div>{selectedLayer&&<><label>水平位置 <b>{Math.round(currentTrack.x)}%</b><input type="range" min="0" max="100" value={Math.round(currentTrack.x)} disabled={selectedLayer.locked} onChange={e=>setAnimatedProperty(selected,'x',+e.target.value)}/></label><label>垂直位置 <b>{Math.round(currentTrack.y)}%</b><input type="range" min="0" max="100" value={Math.round(currentTrack.y)} disabled={selectedLayer.locked} onChange={e=>setAnimatedProperty(selected,'y',+e.target.value)}/></label><label>缩放 <b>{Math.round(currentTrack.scale)}%</b><input type="range" min="10" max="250" value={Math.round(currentTrack.scale)} disabled={selectedLayer.locked} onChange={e=>setAnimatedProperty(selected,'scale',+e.target.value)}/></label><label>透明度 <b>{Math.round(currentTrack.opacity)}%</b><input type="range" min="0" max="100" value={Math.round(currentTrack.opacity)} disabled={selectedLayer.locked} onChange={e=>setAnimatedProperty(selected,'opacity',+e.target.value)}/></label></>}</section>
          <section className="controlGroup"><h3>图层管理 <span>LAYERS</span></h3><div className="layerActions"><label className="uploadBtn"><Upload size={13}/> 导入图片 / SVG<input type="file" accept="image/png,image/jpeg,image/webp,image/svg+xml,.svg" onChange={e=>addAsset(e.target.files?.[0])}/></label><label className="uploadBtn"><Type size={13}/> 上传字体<input type="file" accept=".ttf,.otf,.woff,.woff2,font/*" onChange={e=>addAsset(e.target.files?.[0])}/></label></div><div className="layerList">{[...layers].reverse().map(l=><div key={l.id} className={selected===l.id?'layerRow selected':'layerRow'} onClick={()=>setSelected(l.id)}><span className="layerThumb">{l.type==='scene'?<Film size={14}/>:<ImageIcon size={14}/>}</span><span className="layerName">{l.name}</span><button title={l.visible?'隐藏':'显示'} onClick={e=>{e.stopPropagation();updateLayer(l.id,{visible:!l.visible})}}>{l.visible?<Eye size={13}/>:<EyeOff size={13}/>}</button><button title={l.locked?'解锁':'锁定'} onClick={e=>{e.stopPropagation();updateLayer(l.id,{locked:!l.locked})}}>{l.locked?<Lock size={13}/>:<Unlock size={13}/>}</button><button title="上移" onClick={e=>{e.stopPropagation();moveLayer(l.id,1)}}><ArrowUp size={13}/></button><button title="下移" onClick={e=>{e.stopPropagation();moveLayer(l.id,-1)}}><ArrowDown size={13}/></button>{l.id!=='scene'&&<button title="删除" onClick={e=>{e.stopPropagation();deleteLayer(l.id)}}><Trash2 size={13}/></button>}</div>)}</div></section>
        </div>
        <div className="exportBox"><div className="exportTitle"><Download size={16}/> 导出与交付</div><button className="exportBtn" disabled={exporting} onClick={exportMp4}>导出 MP4 视频 <span>H.264</span></button><button className="exportBtn" disabled={exporting} onClick={exportWebm}>导出 WebM 视频 <span>VIDEO</span></button><button className="exportBtn transparent" disabled={exporting} onClick={exportPngSequence}>导出透明 PNG 序列 <span>ZIP / ALPHA</span></button><p>PNG 序列为逐帧透明图片，可导入 Premiere / After Effects。WebM Alpha 需检查浏览器编码器支持。</p></div>
      </aside>
    </main>
    {notice&&<div className="toast" onClick={()=>setNotice('')}>{notice}<button>×</button></div>}
    {exporting&&<div className="exporting"><div className="spinner"/><b>正在处理导出…</b><span>请保持页面在前台，完成后将自动下载文件</span></div>}
  </div>
}
createRoot(document.getElementById('root')).render(<App/>)
