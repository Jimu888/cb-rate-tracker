import { Page, Section, useState, useEffect, useRef, useGrokTheme, PointerEvent, KeyboardEvent, ChangeEvent, ReactNode } from "./grok-canvas";
import * as DATA from "./data.generated.js";

type Bank={code:string;name:string;rate:number;date:string;bp:number;observed:string};
const bankRaw:[string,string,number,string,number,string][]=DATA.bankRaw;
const banks:Bank[]=bankRaw.map((r)=>({code:r[0],name:r[1],rate:r[2],date:r[3],bp:r[4],observed:r[5]}));
type Month={month:string;count:number;btc:number;gold:number|null;prov?:boolean};
const monthlyRaw:[string,number,number|null,number|null][]=DATA.monthlyRaw;
const btcEnd:number[]=DATA.btcEnd;
const months:Month[]=[...monthlyRaw.map((r,k:number):Month=>({month:r[0],count:r[1],btc:btcEnd[k],gold:r[3] as number})),...DATA.monthlyExtra.map((r:[string,number,number,number|null,boolean]):Month=>({month:r[0],count:r[1],btc:r[2],gold:r[3],prov:r[4]}))];
const net:number[]=DATA.net;
const btc:number[]=DATA.btc;
const qOffsets:number[]=DATA.qOffsets;
const PROV_FROM=374,TODAY_I=375;
const EFFR_I=373;
const p27:number[]=DATA.p27;
const ROLL_BASE_MS=Date.UTC(2018,0,1);
const rollDay=(i:number)=>new Date(ROLL_BASE_MS+i*86400000).toISOString().slice(0,10);
const rollIdx:number[]=DATA.rollIdx;
const rollNet:number[]=DATA.rollNet;
const rollBtc:number[]=DATA.rollBtc;
const rollHor:number[]=DATA.rollHor;
const rollEffr:number[]=DATA.rollEffr;
const ROLL_PROX:number[][]=[[1438,1571],[1679,1949]];
const ROLL_PROV_FROM=2250;
const ROLL_KEYS={hike22:1059,btcLow:1224,cut24:1690,btcPeak:1953};
const changes:[number,number][]=[[0,3.89],[10,3.64],[157,3.63],[169,3.62],[196,3.63],[219,3.62],[225,3.63],[290,3.88],[364,3.89]];
const day=(i:number)=>new Date(Date.UTC(2025,11,1)+i*86400000).toISOString().slice(0,10);
const qset=new Set(qOffsets),eset=new Set(qOffsets.filter((i:number)=>i!==315&&i!==345&&i<=EFFR_I).concat([123,214]));
type Daily={i:number;date:string;net:number;btc:number;effr:number;price:number;qdate:string;edate:string;actual:boolean;prov:boolean};
let qi=0,ei=0;
const mkDaily=(c:string):Daily[]=>{let qj=0,ej=0;return btc.map((b:number,i:number):Daily=>{if(qset.has(i))qj=i;if(eset.has(i))ej=i;let e=3.89;changes.forEach((p:[number,number])=>{if(i>=p[0])e=p[1];});const n=c==="27"?Math.round((100-p27[i]-e)*10000)/100:net[i];return{i,date:day(i),net:n,btc:b,effr:e,price:c==="27"?p27[i]:100-e-net[i]/100,qdate:day(qj),edate:day(ej),actual:qset.has(i),prov:i>=PROV_FROM};});};
const daily26=mkDaily("26"),daily27=mkDaily("27"),daily=daily26;
const fmt=(v:number)=>v.toLocaleString("zh-CN",{maximumFractionDigits:2});
const bp=(v:number)=>(v>0?"+":"")+v.toFixed(1);
const dump=daily.filter((r:Daily)=>r.date>="2026-05-01"&&r.date<="2026-06-30");
const high=dump.reduce((a:Daily,b:Daily)=>a.btc>b.btc?a:b),low=dump.filter((r:Daily)=>r.i>=high.i).reduce((a:Daily,b:Daily)=>a.btc<b.btc?a:b);
const latest=daily[daily.length-1],may=dump[0],june=dump[dump.length-1];
const sustained=daily.find((r:Daily)=>r.date==="2026-05-04")!;
function useChartWidth(){const ref=useRef<HTMLDivElement>(null);const[width,setWidth]=useState(1000);useEffect(()=>{const el=ref.current;if(!el)return;const apply=(w:number)=>{if(w>0)setWidth(Math.max(320,w));};apply(el.clientWidth);const ro=new ResizeObserver((entries:ResizeObserverEntry[])=>apply(entries[0].contentRect.width));ro.observe(el);return()=>ro.disconnect();},[]);return{ref,width};}
type Opt={value:string;label:string};
const clamp=(v:number,a:number,b:number)=>Math.max(a,Math.min(b,v));
const kfmt=(v:number)=>v>=1000?(v/1000).toFixed(v>=100000?0:1)+"k":fmt(v);
const signed=(v:number,d:number)=>(v>0?"+":"")+v.toFixed(d);
function tag(key:string,x:number,y:number,w:number,label:string,fill:string,ink:string,font:string){return <g key={key} pointerEvents="none"><rect x={x} y={y-8} width={w} height={16} rx={2} fill={fill}/><text x={x+w/2} y={y+3.5} textAnchor="middle" fill={ink} fontSize={10.5} fontFamily={font} style={{fontVariantNumeric:"tabular-nums"}}>{label}</text></g>;}
function StatusBar(){
 const t=useGrokTheme();
 const items:[string,string][]=[["快照","2026-12-11 15:25 UTC+8"],["日频","ZQZ27 / ZQZ26 → 12-11 盘中 · EFFR → 12-09 · BTC → 12-11 现价"],["滚动","≈12m − EFFR · 2018-01→12-11 · 代理段虚线"],["月频","XAU 月均 → 2026-11 · BTC 月末价 · 12月=现价"],["来源","pyfedwatch/Yahoo · NY Fed · Coin Metrics"]];
 return <div style={{display:"flex",flexWrap:"wrap",gap:"2px 16px",padding:"6px 10px",border:"1px solid "+t.border.default,borderRadius:6,background:t.bg.subtle,fontFamily:t.font.mono,fontSize:11,lineHeight:"18px",color:t.text.tertiary}}>{items.map((p:[string,string])=><span key={p[0]}><span style={{color:t.text.secondary,marginRight:6}}>{p[0]}</span>{p[1]}</span>)}</div>;
}
function Panel({children}:{children?:ReactNode}){const t=useGrokTheme();return <div style={{border:"1px solid "+t.border.default,borderRadius:8,overflow:"hidden",background:t.bg.base}}>{children}</div>;}
function Toolbar({children}:{children?:ReactNode}){const t=useGrokTheme();return <div style={{display:"flex",flexWrap:"wrap",alignItems:"center",justifyContent:"space-between",gap:8,padding:"8px 10px",borderBottom:"1px solid "+t.border.subtle}}>{children}</div>;}
function Tabs({options,value,onChange}:{options:Opt[];value:string;onChange:(v:string)=>void}){
 const t=useGrokTheme();
 return <div role="tablist" style={{display:"flex",flexWrap:"wrap",gap:2,padding:2,borderRadius:6,border:"1px solid "+t.border.default,background:t.bg.subtle}}>{options.map((o:Opt)=>{const on=o.value===value;return <button key={o.value} type="button" role="tab" aria-selected={on} onClick={()=>onChange(o.value)} style={{border:"none",borderRadius:4,padding:"3px 10px",fontSize:12,lineHeight:"18px",fontFamily:t.font.family,cursor:"pointer",background:on?t.bg.elevated:"transparent",color:on?t.text.primary:t.text.tertiary,boxShadow:on?"inset 0 0 0 1px "+t.border.strong:"none",fontWeight:on?t.weight.medium:t.weight.regular}}>{o.label}</button>;})}</div>;
}
function Picker({label,value,options,onChange}:{label:string;value:string;options:Opt[];onChange:(v:string)=>void}){
 const t=useGrokTheme();
 return <label style={{display:"flex",alignItems:"center",gap:6,fontSize:11,letterSpacing:"0.06em",color:t.text.tertiary,maxWidth:"100%"}}>{label}<select value={value} onChange={(e:ChangeEvent<HTMLSelectElement>)=>onChange(e.currentTarget.value)} style={{fontFamily:t.font.mono,fontSize:12,padding:"3px 6px",borderRadius:4,border:"1px solid "+t.border.default,background:t.bg.subtle,color:t.text.primary,colorScheme:t.kind,maxWidth:"100%"}}>{options.map((o:Opt)=><option key={o.value} value={o.value}>{o.label}</option>)}</select></label>;
}
type Kpi={label:string;value:string;sub?:string;sign?:number};
function KpiStrip({items}:{items:Kpi[]}){
 const t=useGrokTheme();
 return <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(140px,1fr))",gap:1,background:t.border.subtle,borderBottom:"1px solid "+t.border.subtle}}>{items.map((k:Kpi)=><div key={k.label} style={{background:t.bg.base,padding:"10px 12px",minWidth:0}}><div style={{fontSize:10.5,letterSpacing:"0.08em",textTransform:"uppercase",color:t.text.tertiary}}>{k.label}</div><div style={{fontFamily:t.font.mono,fontVariantNumeric:"tabular-nums",fontSize:20,lineHeight:"28px",color:!k.sign?t.text.primary:k.sign>0?t.text.success:t.text.danger}}>{k.value}</div>{k.sub&&<div style={{fontFamily:t.font.mono,fontVariantNumeric:"tabular-nums",fontSize:11,color:t.text.tertiary}}>{k.sub}</div>}</div>)}</div>;
}
type Tick={k:string;v:string;sign?:number};
function Ticker({items}:{items:Tick[]}){
 const t=useGrokTheme();
 return <div aria-live="polite" style={{display:"flex",flexWrap:"wrap",gap:"2px 16px",padding:"6px 12px",fontSize:12,lineHeight:"18px",background:t.bg.subtle,borderBottom:"1px solid "+t.border.subtle}}>{items.map((it:Tick)=><span key={it.k} style={{whiteSpace:"nowrap"}}><span style={{color:t.text.tertiary,marginRight:6}}>{it.k}</span><span style={{fontFamily:t.font.mono,fontVariantNumeric:"tabular-nums",color:!it.sign?t.text.primary:it.sign>0?t.text.success:t.text.danger}}>{it.v}</span></span>)}</div>;
}
type Pt={i:number;v:number;prov:boolean};
type HP={title:string;color:string;floor:number;ceiling:number;ticks:number[];value:(r:Month)=>number|null;tick:(v:number)=>string;tag:(v:number)=>string;spot?:number};
function HikeCompareChart({rows,selected,onSelect}:{rows:Month[];selected:string;onSelect:(s:string)=>void}){
 const t=useGrokTheme(),{ref,width}=useChartWidth(),W=width,narrow=W<600,mono=t.font.mono;
 const L=8,R=narrow?52:62,pr=W-R,plotH=narrow?118:138,gap=40,top0=26,lastI=rows.length-1,plotBot=top0+3*plotH+2*gap,H=plotBot+30;
 const x=(i:number)=>L+i/Math.max(1,lastI)*(pr-L);
 const found=rows.findIndex((r:Month)=>r.month===selected),idx=found<0?lastI:found,active=rows[idx];
 const gl=(v:number)=>Math.log10(v);
 const panels:HP[]=[
 {title:"加息方向 · 家",color:t.dataviz.categorical[0],floor:0,ceiling:38,ticks:[0,10,20,30],value:(r:Month)=>r.count,tick:(v:number)=>String(v),tag:(v:number)=>String(Math.round(v))},
 {title:"BTC 月末价 · 12月=最新",color:t.dataviz.other,floor:0,ceiling:120000,ticks:[0,40000,80000,120000],value:(r:Month)=>r.btc,tick:(v:number)=>v?(v/1000)+"k":"0",tag:(v:number)=>kfmt(v)},
 {title:"黄金月均 · USD/oz · 对数",color:t.dataviz.categorical[2],floor:3,ceiling:gl(6000),ticks:[gl(1000),gl(2000),gl(3000),gl(5000)],value:(r:Month)=>r.gold===null?null:gl(r.gold),tick:(v:number)=>Math.round(Math.pow(10,v)/1000)+"k",tag:(v:number)=>fmt(Math.round(Math.pow(10,v)))}];
 const move=(e:PointerEvent<SVGSVGElement>)=>{const r=e.currentTarget.getBoundingClientRect();const px=(e.clientX-r.left)/r.width*W;onSelect(rows[clamp(Math.round((px-L)/(pr-L)*lastI),0,lastI)].month);};
 const key=(e:KeyboardEvent<SVGSVGElement>)=>{if(e.key==="ArrowLeft"||e.key==="ArrowRight"){e.preventDefault();onSelect(rows[clamp(idx+(e.key==="ArrowRight"?1:-1),0,lastI)].month);}};
 const n=narrow?4:6,xt=Array.from({length:n},(_:unknown,i:number)=>Math.round(i*lastI/(n-1)));
 return <div ref={ref} style={{width:"100%"}}><svg width="100%" viewBox={"0 0 "+W+" "+H} onPointerMove={move} onPointerDown={move} onKeyDown={key} tabIndex={0} role="img" aria-label="加息央行数、BTC和黄金月均价三面板同步十字线" style={{display:"block",fontFamily:t.font.family,touchAction:"pan-y",cursor:"crosshair"}}>
 {panels.map((p:HP,pi:number)=>{const top=top0+pi*(plotH+gap),bot=top+plotH;const y=(v:number)=>bot-plotH*(v-p.floor)/(p.ceiling-p.floor);const pts:Pt[]=[];rows.forEach((r:Month,i:number)=>{const v=p.value(r);if(v!==null)pts.push({i,v,prov:!!r.prov});});const solid=pts.filter((q:Pt)=>!q.prov),pv=pts.find((q:Pt)=>q.prov),lp=solid[solid.length-1],tailP=pv||lp;const path=solid.map((q:Pt,k:number)=>(k?"L":"M")+x(q.i)+","+y(q.v)).join(" ");const area=path+" L"+x(lp.i)+","+bot+" L"+x(solid[0].i)+","+bot+" Z";const lastV=tailP.v,av=p.value(active);
  return <g key={p.title}><rect x={L} y={top} width={pr-L} height={plotH} fill="none" stroke={t.border.subtle}/>{xt.map((i:number)=><line key={"v"+i} x1={x(i)} x2={x(i)} y1={top} y2={bot} stroke={t.border.subtle} strokeDasharray="2 3"/>)}{p.ticks.map((v:number)=><g key={v}><line x1={L} x2={pr} y1={y(v)} y2={y(v)} stroke={t.border.subtle}/><text x={pr+6} y={y(v)+3.5} fill={t.text.tertiary} fontSize={10.5} fontFamily={mono}>{p.tick(v)}</text></g>)}<text x={pr-4} y={top-8} textAnchor="end" fill={t.text.secondary} fontSize={12}>{p.title}</text><path d={area} fill={p.color} opacity={0.07}/><path d={path} fill="none" stroke={p.color} strokeWidth={1.6}/>{pv&&<path d={"M"+x(lp.i)+","+y(lp.v)+" L"+x(pv.i)+","+y(pv.v)} fill="none" stroke={p.color} strokeWidth={1.6} strokeDasharray="4 3"/>}{pv&&<circle cx={x(pv.i)} cy={y(pv.v)} r={4} fill={t.bg.base} stroke={p.color} strokeWidth={1.6}/>}{av!==null&&<g pointerEvents="none"><line x1={L} x2={pr} y1={y(av)} y2={y(av)} stroke={t.text.tertiary} strokeDasharray="3 3" opacity={0.7}/><circle cx={x(idx)} cy={y(av)} r={3.5} fill={active.prov?t.bg.base:p.color} stroke={active.prov?p.color:t.bg.base} strokeWidth={1.5}/></g>}{tag("last",pr+2,y(lastV),R-4,p.tag(lastV),p.color,t.text.onColor,mono)}{av!==null&&idx!==tailP.i&&tag("cur",pr+2,y(av),R-4,p.tag(av),t.text.primary,t.bg.base,mono)}{p.spot!==undefined&&(()=>{const sv=p.spot,yy=y(sv),ly=y(lastV),ty=Math.abs(yy-ly)<17?ly+(yy>=ly?17:-17):yy;return <g pointerEvents="none"><line x1={x(lastI)} x2={pr} y1={yy} y2={yy} stroke={t.text.primary} strokeDasharray="2 2" opacity={0.6}/><path d={"M"+x(lastI)+","+(yy-5)+" L"+(x(lastI)+5)+","+yy+" L"+x(lastI)+","+(yy+5)+" L"+(x(lastI)-5)+","+yy+" Z"} fill={t.text.primary} stroke={t.bg.base} strokeWidth={1}/>{tag("spot",pr+2,ty,R-4,"◆"+kfmt(sv),t.text.primary,t.bg.base,mono)}</g>;})()}</g>;})}
 <line x1={x(idx)} x2={x(idx)} y1={top0} y2={plotBot} stroke={t.text.secondary} strokeDasharray="3 3" opacity={0.8} pointerEvents="none"/>
 {xt.map((i:number)=><text key={"x"+i} x={x(i)} y={H-10} textAnchor={i===0?"start":i===lastI?"end":"middle"} fill={t.text.tertiary} fontSize={10.5} fontFamily={mono}>{rows[i].prov?rows[i].month+" 至今":rows[i].month}</text>)}
 {tag("xb",clamp(x(idx)-(active.prov?42:30),L,pr-(active.prov?84:60)),H-14,active.prov?84:60,active.prov?active.month+" 至今":active.month,t.text.primary,t.bg.base,mono)}
 </svg></div>;
}
function NetCompareChart({rows,selected,onSelect,c}:{rows:Daily[];selected:number;onSelect:(i:number)=>void;c:string}){
 const t=useGrokTheme(),{ref,width}=useChartWidth(),W=width,narrow=W<600,mono=t.font.mono;
 const L=8,R=narrow?58:66,pr=W-R,top=26,netH=narrow?140:170,btcTop=top+netH+44,btcH=narrow?120:150,bot=btcTop+btcH,H=bot+30;
 const cn=c==="27"?"ZQZ27":"ZQZ26",nmin=Math.min(0,...rows.map((r:Daily)=>r.net)),nmax=Math.max(0,...rows.map((r:Daily)=>r.net)),span=nmax-nmin,step=span<=120?25:span<=300?50:100,vmin=Math.floor((nmin-4)/step)*step,vmax=Math.ceil((nmax+4)/step)*step,nticks=Array.from({length:Math.round((vmax-vmin)/step)+1},(_:unknown,k:number)=>vmin+k*step);
 const first=rows[0].i,last=rows[rows.length-1].i,x=(i:number)=>L+(i-first)/Math.max(1,last-first)*(pr-L),yn=(v:number)=>top+(vmax-v)/(vmax-vmin)*netH,yb=(v:number)=>btcTop+(105000-v)/65000*btcH;
 const sr=rows.filter((r:Daily)=>!r.prov),tr=rows.filter((r:Daily)=>r.i>=PROV_FROM-1),pth=(a:Daily[],f:(r:Daily)=>number)=>a.map((r:Daily,i:number)=>(i?"L":"M")+x(r.i)+","+f(r)).join(" ");const d=pth(sr,(r:Daily)=>yn(r.net)),dp=tr.length>1?pth(tr,(r:Daily)=>yn(r.net)):"";const area="M"+x(first)+","+yn(0)+" "+rows.map((r:Daily)=>"L"+x(r.i)+","+yn(r.net)).join(" ")+" L"+x(last)+","+yn(0)+" Z";
 const bd=pth(sr,(r:Daily)=>yb(r.btc)),bdp=tr.length>1?pth(tr,(r:Daily)=>yb(r.btc)):"";const drop=rows.filter((r:Daily)=>r.i>=high.i&&r.i<=low.i).map((r:Daily,i:number)=>(i?"L":"M")+x(r.i)+","+yb(r.btc)).join(" ");
 const idx=clamp(selected,first,last),s=rows[idx-first],e=rows[rows.length-1],pos=t.dataviz.categorical[0],neg=t.dataviz.categorical[1],btcC=t.dataviz.other;
 const move=(ev:PointerEvent<SVGSVGElement>)=>{const r=ev.currentTarget.getBoundingClientRect();const px=(ev.clientX-r.left)/r.width*W;onSelect(clamp(Math.round(first+(px-L)/(pr-L)*(last-first)),first,last));};
 const key=(ev:KeyboardEvent<SVGSVGElement>)=>{if(ev.key==="ArrowLeft"||ev.key==="ArrowRight"){ev.preventDefault();onSelect(clamp(idx+(ev.key==="ArrowRight"?1:-1),first,last));}};
 const n=narrow?4:6,xt=Array.from({length:n},(_:unknown,i:number)=>Math.round(first+(last-first)*i/(n-1)));
 const shadeStart=Math.max(first,may.i),shadeEnd=Math.min(last,june.i);
 const vgrid=(y1:number,y2:number)=>xt.map((i:number)=><line key={"g"+y1+"-"+i} x1={x(i)} x2={x(i)} y1={y1} y2={y2} stroke={t.border.subtle} strokeDasharray="2 3"/>);
 return <div ref={ref} style={{width:"100%"}}><svg width="100%" viewBox={"0 0 "+W+" "+H} onPointerMove={move} onPointerDown={move} onKeyDown={key} tabIndex={0} role="img" aria-label="利率净定价与BTC日价双面板同步十字线" style={{display:"block",fontFamily:t.font.family,touchAction:"pan-y",cursor:"crosshair"}}>
 <defs><clipPath id="nc-pos"><rect x={L} y={top} width={pr-L} height={yn(0)-top}/></clipPath><clipPath id="nc-neg"><rect x={L} y={yn(0)} width={pr-L} height={top+netH-yn(0)}/></clipPath></defs>
 {shadeEnd>shadeStart&&<rect x={x(shadeStart)} y={top} width={x(shadeEnd)-x(shadeStart)} height={bot-top} fill={t.dataviz.other} opacity={0.07}/>}
 <rect x={L} y={top} width={pr-L} height={netH} fill="none" stroke={t.border.subtle}/><rect x={L} y={btcTop} width={pr-L} height={btcH} fill="none" stroke={t.border.subtle}/>
 {vgrid(top,top+netH)}{vgrid(btcTop,bot)}
 <text x={pr-4} y={top-8} textAnchor="end" fill={t.text.secondary} fontSize={12}>净定价 · bp · {cn} − EFFR</text>
 {nticks.map((v:number)=><g key={"n"+v}><line x1={L} x2={pr} y1={yn(v)} y2={yn(v)} stroke={v===0?t.border.strong:t.border.subtle} strokeDasharray={v===0?"4 3":undefined}/><text x={pr+6} y={yn(v)+3.5} fill={t.text.tertiary} fontSize={10.5} fontFamily={mono}>{v>0?"+":""}{v}</text></g>)}
 <path d={area} fill={pos} opacity={0.16} clipPath="url(#nc-pos)"/><path d={area} fill={neg} opacity={0.16} clipPath="url(#nc-neg)"/><path d={d} fill="none" stroke={pos} strokeWidth={1.6} clipPath="url(#nc-pos)"/><path d={d} fill="none" stroke={neg} strokeWidth={1.6} clipPath="url(#nc-neg)"/>{dp&&<path d={dp} fill="none" stroke={pos} strokeWidth={1.6} strokeDasharray="4 3"/>}{tr.filter((r:Daily)=>r.prov).map((r:Daily)=><circle key={"pn"+r.i} cx={x(r.i)} cy={yn(r.net)} r={3.5} fill={t.bg.base} stroke={r.net>0?pos:neg} strokeWidth={1.5}/>)}
 {c==="26"&&[daily26.find((r:Daily)=>r.date==="2026-03-20")!,sustained].filter((r:Daily)=>r.i>=first&&r.i<=last).map((r:Daily)=><g key={r.date}><circle cx={x(r.i)} cy={yn(r.net)} r={3} fill={pos}/><text x={Math.min(x(r.i)+6,pr-100)} y={yn(r.net)-10} fill={t.text.secondary} fontSize={11}>{r.date==="2026-03-20"?"03-20 短暂转正":"05-04 持续为正"}</text></g>)}
 <text x={pr-4} y={btcTop-8} textAnchor="end" fill={t.text.secondary} fontSize={12}>BTC · USD · 线性</text>
 {[40000,60000,80000,100000].map((v:number)=><g key={"b"+v}><line x1={L} x2={pr} y1={yb(v)} y2={yb(v)} stroke={t.border.subtle}/><text x={pr+6} y={yb(v)+3.5} fill={t.text.tertiary} fontSize={10.5} fontFamily={mono}>{v/1000}k</text></g>)}
 <path d={bd} fill="none" stroke={btcC} strokeWidth={1.5}/>{bdp&&<path d={bdp} fill="none" stroke={btcC} strokeWidth={1.5} strokeDasharray="4 3"/>}{tr.filter((r:Daily)=>r.prov).map((r:Daily)=><circle key={"pb"+r.i} cx={x(r.i)} cy={yb(r.btc)} r={3.5} fill={t.bg.base} stroke={btcC} strokeWidth={1.5}/>)}<path d={drop} fill="none" stroke={t.dataviz.negative} strokeWidth={2.2}/>
 {[high,low].filter((r:Daily)=>r.i>=first&&r.i<=last).map((r:Daily)=><g key={"mark"+r.date}><circle cx={x(r.i)} cy={yb(r.btc)} r={3} fill={t.dataviz.negative}/><text x={clamp(x(r.i),L+28,pr-28)} y={yb(r.btc)+(r.i===high.i?-10:18)} textAnchor="middle" fill={t.text.secondary} fontSize={10.5} fontFamily={mono}>{fmt(r.btc)}</text></g>)}
 <g pointerEvents="none"><line x1={L} x2={pr} y1={yn(s.net)} y2={yn(s.net)} stroke={t.text.tertiary} strokeDasharray="3 3" opacity={0.7}/><line x1={L} x2={pr} y1={yb(s.btc)} y2={yb(s.btc)} stroke={t.text.tertiary} strokeDasharray="3 3" opacity={0.7}/><line x1={x(idx)} x2={x(idx)} y1={top} y2={bot} stroke={t.text.secondary} strokeDasharray="3 3" opacity={0.8}/><circle cx={x(idx)} cy={yn(s.net)} r={3.5} fill={s.net>0?pos:neg} stroke={t.bg.base} strokeWidth={1.5}/><circle cx={x(idx)} cy={yb(s.btc)} r={3.5} fill={btcC} stroke={t.bg.base} strokeWidth={1.5}/></g>
 {tag("nl",pr+2,yn(e.net),R-4,signed(e.net,1),e.net>0?pos:neg,t.text.onColor,mono)}{tag("bl",pr+2,yb(e.btc),R-4,kfmt(e.btc),btcC,t.text.onColor,mono)}
 {idx!==last&&tag("nc",pr+2,yn(s.net),R-4,signed(s.net,1),t.text.primary,t.bg.base,mono)}{idx!==last&&tag("bc",pr+2,yb(s.btc),R-4,kfmt(s.btc),t.text.primary,t.bg.base,mono)}
 {xt.map((i:number)=><text key={"x"+i} x={x(i)} y={H-10} textAnchor={i===first?"start":i===last?"end":"middle"} fill={t.text.tertiary} fontSize={10.5} fontFamily={mono}>{day(i).slice(5)}</text>)}
 {tag("xb",clamp(x(idx)-38,L,pr-76),H-14,76,s.date,t.text.primary,t.bg.base,mono)}
 </svg></div>;
}
type RollRow={i:number;date:string;net:number;btc:number;effr:number;hor:number;prox:boolean;prov:boolean};
const rollProxSet=(()=>{const s=new Set<number>();ROLL_PROX.forEach((p:number[])=>{for(let k=p[0];k<=p[1];k++)s.add(k);});return s;})();
const rollRows:RollRow[]=rollIdx.map((di:number,i:number):RollRow=>({i,date:rollDay(di),net:rollNet[i],btc:rollBtc[i],effr:rollEffr[i],hor:rollHor[i],prox:rollProxSet.has(i),prov:i>=ROLL_PROV_FROM}));
function RollNetChart({rows,selected,onSelect,cmp}:{rows:RollRow[];selected:number;onSelect:(i:number)=>void;cmp:boolean}){
 const t=useGrokTheme(),{ref,width}=useChartWidth(),W=width,narrow=W<600,mono=t.font.mono;
 const L=8,R=narrow?58:66,pr=W-R,top=26,netH=narrow?140:170,btcTop=top+netH+78,btcH=narrow?130:160,bot=btcTop+btcH,H=bot+30;
 const nmin=Math.min(0,...rows.map((r:RollRow)=>r.net)),nmax=Math.max(0,...rows.map((r:RollRow)=>r.net)),span=Math.max(1,nmax-nmin),step=span<=200?50:100,vmin=Math.floor((nmin-10)/step)*step,vmax=Math.ceil((nmax+10)/step)*step,nticks=Array.from({length:Math.round((vmax-vmin)/step)+1},(_:unknown,k:number)=>vmin+k*step);
 const bmax=Math.max(120000, ...rows.map((r:RollRow)=>r.btc));
 const last=rows.length-1,xi=(li:number)=>L+li/Math.max(1,last)*(pr-L),yn=(v:number)=>top+(vmax-v)/(vmax-vmin)*netH,yb=(v:number)=>btcTop+(bmax-v)/bmax*btcH;
 const segs=(pred:(r:RollRow)=>boolean)=>{const out:number[][]=[];let a=-1;rows.forEach((r:RollRow,li:number)=>{if(pred(r)){if(a<0)a=li;}else if(a>=0){out.push([a,li-1]);a=-1;}});if(a>=0)out.push([a,last]);return out;};
 const solid=segs((r:RollRow)=>!r.prox&&!r.prov),proxy=segs((r:RollRow)=>r.prox&&!r.prov),prov=segs((r:RollRow)=>r.prov);
 const line=(a:number,b:number,f:(r:RollRow)=>number)=>Array.from({length:b-a+1},(_:unknown,k:number)=>((k?"L":"M")+xi(a+k)+","+f(rows[a+k]))).join("");
 const area="M"+xi(0)+","+yn(0)+" "+rows.map((r:RollRow,li:number)=>"L"+xi(li)+","+yn(r.net)).join(" ")+" L"+xi(last)+","+yn(0)+" Z";
 const idx=clamp(selected,0,last),s=rows[idx],e=rows[last],pos=t.dataviz.categorical[0],neg=t.dataviz.categorical[1],btcC=t.dataviz.other;
 const move=(ev:PointerEvent<SVGSVGElement>)=>{const r=ev.currentTarget.getBoundingClientRect();onSelect(clamp(Math.round(((ev.clientX-r.left)/r.width*W-L)/(pr-L)*last),0,last));};
 const key=(ev:KeyboardEvent<SVGSVGElement>)=>{if(ev.key==="ArrowLeft"||ev.key==="ArrowRight"){ev.preventDefault();onSelect(clamp(idx+(ev.key==="ArrowRight"?1:-1),0,last));}};
 const n=narrow?4:6,xt=Array.from({length:n},(_:unknown,i:number)=>Math.round(i*last/(n-1)));
 const marks=[{k:ROLL_KEYS.hike22,lab:"22-03 加息"},{k:ROLL_KEYS.btcLow,lab:"22-11 BTC低"},{k:ROLL_KEYS.cut24,lab:"24-09 降息"}].map((m:{k:number;lab:string})=>({li:rows.findIndex((r:RollRow)=>r.date===rollRows[m.k].date),lab:m.lab})).filter((m:{li:number;lab:string})=>m.li>=0);
 const vgrid=(y1:number,y2:number)=>xt.map((i:number)=><line key={"g"+y1+"-"+i} x1={xi(i)} x2={xi(i)} y1={y1} y2={y2} stroke={t.border.subtle} strokeDasharray="2 3"/>);
 type CM={li:number;lab:string;x:number;w:number;lane:number};
 const cmpDefs:{d:string;lab:string}[]=[{d:"2022-06-14",lab:"22-06 峰值"},{d:"2022-11-09",lab:"22-11 熊底"},{d:"2022-12-16",lab:"22-12 近零"},{d:"2026-04-29",lab:"26-04 转正"},{d:"2026-09-16",lab:"26-09 高点"},{d:"2026-12-11",lab:"最新"}];
 const cmpMarks:CM[]=[];
 if(cmp){cmpDefs.forEach((m:{d:string;lab:string})=>{const li=rows.findIndex((r:RollRow)=>r.date===m.d);if(li<0)return;const w=[...m.lab].reduce((a:number,ch:string)=>a+(ch.charCodeAt(0)>255?11:6.3),0)+10;cmpMarks.push({li,lab:m.lab,x:xi(li),w,lane:0});});
    const ends=[-1e9,-1e9,-1e9];
  cmpMarks.forEach((m:CM)=>{let lx=clamp(m.x-m.w/2,L,pr-m.w);let lane=-1;for(let k=0;k<3;k++){if(ends[k]+6<=lx){lane=k;break;}}if(lane<0){lane=ends[1]<ends[0]?1:0;if(ends[2]<ends[lane])lane=2;lx=clamp(ends[lane]+6,L,pr-m.w);}m.lane=lane;m.x=lx;ends[lane]=lx+m.w;});
 }
 const refOn=cmp&&vmax>=100&&vmin<=75;
 const refLab=(v:number,txt:string,below:boolean)=>{const y=yn(v)+(below?12:-4);const w=[...txt].reduce((a:number,ch:string)=>a+(ch.charCodeAt(0)>255?10:6),0)+6;return <g key={"rl"+v}><rect x={L+2} y={y-9.5} width={w} height={12} rx={2} fill={t.bg.base} opacity={0.9}/><text x={L+4} y={y} textAnchor="start" fill={t.text.secondary} fontSize={10} fontFamily={mono}>{txt}</text></g>;};
 return <div ref={ref} style={{width:"100%"}}><svg width="100%" viewBox={"0 0 "+W+" "+H} onPointerMove={move} onPointerDown={move} onKeyDown={key} tabIndex={0} role="img" aria-label="滚动12个月净定价与BTC" style={{display:"block",fontFamily:t.font.family,touchAction:"pan-y",cursor:"crosshair"}}>
 <defs><clipPath id="rn-pos"><rect x={L} y={top} width={pr-L} height={Math.max(1,yn(0)-top)}/></clipPath><clipPath id="rn-neg"><rect x={L} y={yn(0)} width={pr-L} height={Math.max(1,top+netH-yn(0))}/></clipPath></defs>
 <rect x={L} y={top} width={pr-L} height={netH} fill="none" stroke={t.border.subtle}/><rect x={L} y={btcTop} width={pr-L} height={btcH} fill="none" stroke={t.border.subtle}/>
 {vgrid(top,top+netH)}{vgrid(btcTop,bot)}
 <text x={pr-4} y={top-8} textAnchor="end" fill={t.text.secondary} fontSize={12}>净定价 · bp · 滚动≈12m − EFFR</text>
 {nticks.map((v:number)=><g key={"n"+v}><line x1={L} x2={pr} y1={yn(v)} y2={yn(v)} stroke={v===0?t.border.strong:t.border.subtle} strokeDasharray={v===0?"4 3":undefined}/><text x={pr+6} y={yn(v)+3.5} fill={t.text.tertiary} fontSize={10.5} fontFamily={mono}>{v>0?"+":""}{v}</text></g>)}
 <path d={area} fill={pos} opacity={0.12} clipPath="url(#rn-pos)"/><path d={area} fill={neg} opacity={0.12} clipPath="url(#rn-neg)"/>
 {solid.map((p:number[],si:number)=>{const d=line(p[0],p[1],(r:RollRow)=>yn(r.net));return <g key={"ns"+si}><path d={d} fill="none" stroke={pos} strokeWidth={1.5} clipPath="url(#rn-pos)"/><path d={d} fill="none" stroke={neg} strokeWidth={1.5} clipPath="url(#rn-neg)"/></g>;})}
 {proxy.map((p:number[],si:number)=>{const d=line(p[0],p[1],(r:RollRow)=>yn(r.net));return <g key={"np"+si}><path d={d} fill="none" stroke={pos} strokeWidth={1.5} strokeDasharray="4 3" opacity={0.9} clipPath="url(#rn-pos)"/><path d={d} fill="none" stroke={neg} strokeWidth={1.5} strokeDasharray="4 3" opacity={0.9} clipPath="url(#rn-neg)"/></g>;})}
 {prov.map((p:number[],si:number)=><g key={"nv"+si}><path d={line(p[0],p[1],(r:RollRow)=>yn(r.net))} fill="none" stroke={pos} strokeWidth={1.5} strokeDasharray="4 3"/>{Array.from({length:p[1]-p[0]+1},(_:unknown,k:number)=>{const r=rows[p[0]+k];return <circle key={r.i} cx={xi(p[0]+k)} cy={yn(r.net)} r={3.5} fill={t.bg.base} stroke={r.net>0?pos:neg} strokeWidth={1.5}/>;})}</g>)}
 {refOn&&<g pointerEvents="none"><line x1={L} x2={pr} y1={yn(75)} y2={yn(75)} stroke={t.text.tertiary} strokeDasharray="6 3" strokeWidth={1.1}/>{refLab(75,"+75 ≈ 3次",true)}<line x1={L} x2={pr} y1={yn(100)} y2={yn(100)} stroke={t.text.tertiary} strokeDasharray="2 3" strokeWidth={1}/>{refLab(100,"+100 ≈ 3次·加息前",false)}</g>}
 {!cmp&&marks.map((m:{li:number;lab:string})=><g key={m.lab}><circle cx={xi(m.li)} cy={yn(rows[m.li].net)} r={3} fill={pos}/><text x={Math.min(xi(m.li)+6,pr-90)} y={yn(rows[m.li].net)-10} fill={t.text.secondary} fontSize={11}>{m.lab}</text></g>)}
 {cmpMarks.map((m:CM)=>{const r=rows[m.li],x=xi(m.li),ync=r.net>0?pos:neg;return <g key={m.lab} pointerEvents="none"><line x1={x} x2={x} y1={top} y2={bot} stroke={t.text.tertiary} strokeDasharray="2 3" opacity={0.55}/><circle cx={x} cy={yn(r.net)} r={3.2} fill={t.bg.base} stroke={ync} strokeWidth={1.6}/><circle cx={x} cy={yb(r.btc)} r={3.2} fill={t.bg.base} stroke={btcC} strokeWidth={1.6}/><rect x={m.x} y={top+netH+4+m.lane*18} width={m.w} height={13} rx={2} fill={t.bg.base} opacity={0.9}/><text x={m.x+m.w/2} y={top+netH+14+m.lane*18} textAnchor="middle" fill={t.text.secondary} fontSize={10} fontFamily={mono}>{m.lab}</text></g>;})}
 <text x={pr-4} y={btcTop-8} textAnchor="end" fill={t.text.secondary} fontSize={12}>BTC · USD · 线性</text>
 {[0,30000,60000,90000,120000].filter((v:number)=>v<=bmax).map((v:number)=><g key={"b"+v}><line x1={L} x2={pr} y1={yb(v)} y2={yb(v)} stroke={t.border.subtle}/><text x={pr+6} y={yb(v)+3.5} fill={t.text.tertiary} fontSize={10.5} fontFamily={mono}>{v/1000}k</text></g>)}
 {solid.map((p:number[],si:number)=><path key={"bs"+si} d={line(p[0],p[1],(r:RollRow)=>yb(r.btc))} fill="none" stroke={btcC} strokeWidth={1.4}/>)}
 {proxy.map((p:number[],si:number)=><path key={"bp"+si} d={line(p[0],p[1],(r:RollRow)=>yb(r.btc))} fill="none" stroke={btcC} strokeWidth={1.4} strokeDasharray="4 3"/>)}
 {prov.map((p:number[],si:number)=><g key={"bv"+si}><path d={line(p[0],p[1],(r:RollRow)=>yb(r.btc))} fill="none" stroke={btcC} strokeWidth={1.4} strokeDasharray="4 3"/>{Array.from({length:p[1]-p[0]+1},(_:unknown,k:number)=>{const r=rows[p[0]+k];return <circle key={"b"+r.i} cx={xi(p[0]+k)} cy={yb(r.btc)} r={3.5} fill={t.bg.base} stroke={btcC} strokeWidth={1.5}/>;})}</g>)}
 <g pointerEvents="none"><line x1={L} x2={pr} y1={yn(s.net)} y2={yn(s.net)} stroke={t.text.tertiary} strokeDasharray="3 3" opacity={0.7}/><line x1={L} x2={pr} y1={yb(s.btc)} y2={yb(s.btc)} stroke={t.text.tertiary} strokeDasharray="3 3" opacity={0.7}/><line x1={xi(idx)} x2={xi(idx)} y1={top} y2={bot} stroke={t.text.secondary} strokeDasharray="3 3" opacity={0.8}/><circle cx={xi(idx)} cy={yn(s.net)} r={3.5} fill={s.net>0?pos:neg} stroke={t.bg.base} strokeWidth={1.5}/><circle cx={xi(idx)} cy={yb(s.btc)} r={3.5} fill={btcC} stroke={t.bg.base} strokeWidth={1.5}/></g>
 {tag("nl",pr+2,yn(e.net),R-4,signed(e.net,1),e.net>0?pos:neg,t.text.onColor,mono)}{tag("bl",pr+2,yb(e.btc),R-4,kfmt(e.btc),btcC,t.text.onColor,mono)}
 {idx!==last&&tag("nc",pr+2,yn(s.net),R-4,signed(s.net,1),t.text.primary,t.bg.base,mono)}{idx!==last&&tag("bc",pr+2,yb(s.btc),R-4,kfmt(s.btc),t.text.primary,t.bg.base,mono)}
 {xt.map((i:number)=><text key={"x"+i} x={xi(i)} y={H-10} textAnchor={i===0?"start":i===last?"end":"middle"} fill={t.text.tertiary} fontSize={10.5} fontFamily={mono}>{rows[i].date.slice(2)}</text>)}
 {tag("xb",clamp(xi(idx)-38,L,pr-76),H-14,76,s.date.slice(2),t.text.primary,t.bg.base,mono)}
 </svg></div>;
}
export default function App(){

 const[snapshot,setSnapshot]=useState("latest"),[period,setPeriod]=useState("2016"),[month,setMonth]=useState("2026-12"),[range,setRange]=useState("latest"),[selected,setSelected]=useState(latest.i),[contract,setContract]=useState("27"),[rollRange,setRollRange]=useState("since21"),[rollSel,setRollSel]=useState(rollRows.length-1),[cmpOn,setCmpOn]=useState("on");
 const all=banks.map((b:Bank):Bank=>{if(snapshot!=="slide")return b;if(b.code==="GB")return{...b,bp:-25};if(b.code==="AU")return{...b,bp:25};if(b.code==="MX")return{...b,bp:-25};if(b.code==="SE")return{...b,bp:-25};if(b.code==="PE"||b.code==="RS")return{...b,bp:-25};return b;});
 const count=all.filter((b:Bank)=>b.bp>0).length,diff=count-19;
 const h=months.filter((r:Month)=>r.month>=period),m=h.find((r:Month)=>r.month===month)||h[h.length-1];
 const mi=months.findIndex((r:Month)=>r.month===m.month),prev=mi>0?months[mi-1]:m,lastMonth=months.filter((r:Month)=>!r.prov).slice(-1)[0];
 const act=contract==="27"?daily27:daily26,aL=act[act.length-1],cn=contract==="27"?"ZQZ27":"ZQZ26",mayA=act.find((r:Daily)=>r.date==="2026-05-01")!,juneA=act.find((r:Daily)=>r.date==="2026-06-30")!;
 const rows=act.filter((r:Daily)=>range==="window"?r.date>="2026-05-01"&&r.date<="2026-06-30":range==="slide"?r.date<="2026-09-21":true),active=act[clamp(selected,rows[0].i,rows[rows.length-1].i)];
 const dd=(low.btc/high.btc-1)*100,mom=(m.btc/prev.btc-1)*100;
 const rView=rollRows.filter((r:RollRow)=>rollRange==="full"?true:rollRange==="since21"?r.date>="2021-01-01":rollRange==="bear"?r.date>="2022-01-01"&&r.date<="2023-06-30":r.date>="2025-12-01");
 const rLi0=rView.findIndex((r:RollRow)=>r.i===rollSel),rLi=rLi0>=0?rLi0:rView.length-1,rActive=rView[rLi]||rollRows[rollRows.length-1],rLast=rollRows[rollRows.length-1];
 return <Page title="几木的加息与利率预期跟踪器" width="wide" lang="zh-Hans" palette={["#1E9E6A","#D64F4F","#C99A2E"]} summary="加息广度、利率预期与 BTC / 黄金。">
 <StatusBar/>
 <Section heading="央行加息广度">
  <Panel>
   <Toolbar><div style={{display:"flex",flexWrap:"wrap",gap:8}}><Tabs value={snapshot} onChange={setSnapshot} options={[{value:"latest",label:"最新 · 23/38"},{value:"slide",label:"截图 · 19/38"}]}/><Tabs value={period} onChange={setPeriod} options={[{value:"2016",label:"2016—"},{value:"2020",label:"2020—"},{value:"2024",label:"2024—"}]}/></div><Picker label="月份" value={m.month} onChange={setMonth} options={h.map((r:Month)=>({value:r.month,label:r.prov?r.month+" 至今":r.month}))}/></Toolbar>
   <KpiStrip items={[{label:"加息方向",value:count+" / 38",sub:snapshot==="slide"?"2026-11-02":"2026-12-11"},{label:"占比",value:(count/38*100).toFixed(1)+"%",sub:"等权 · n=38"},{label:"较 11-02",value:(diff>0?"+":"")+diff,sub:"19 → "+count,sign:diff},{label:"月度最新",value:lastMonth.count+" / 38",sub:lastMonth.month+" 月末"}]}/>
   <Ticker items={[{k:"月份",v:m.prov?m.month+" 至今":m.month},{k:"加息",v:m.count+" / 38"},{k:"环比",v:(m.count-prev.count>0?"+":"")+(m.count-prev.count),sign:m.count-prev.count},{k:m.prov?"BTC 最新 12-11 15:36":"BTC 月末",v:"$"+fmt(m.btc)},{k:"BTC Δ",v:signed(mom,1)+"%",sign:mom},{k:"XAU 月均",v:m.gold===null?"—":"$"+fmt(m.gold)}]}/>
   <div style={{padding:"8px 2px 2px"}}><HikeCompareChart rows={h} selected={m.month} onSelect={setMonth}/></div>
  </Panel>
 </Section>
 <Section heading="利率预期翻转 × BTC">
  <Panel>
   <Toolbar><div style={{display:"flex",flexWrap:"wrap",gap:8}}><Tabs value={contract} onChange={setContract} options={[{value:"27",label:"2027年底 · ZQZ27"},{value:"26",label:"2026年底 · ZQZ26"}]}/><Tabs value={range} onChange={setRange} options={[{value:"latest",label:"至 12-11"},{value:"slide",label:"原图 12-01—09-21"},{value:"window",label:"5—6月"}]}/></div><Picker label="日期" value={String(active.i)} onChange={(v:string)=>setSelected(Number(v))} options={rows.map((r:Daily)=>({value:String(r.i),label:r.date+(r.prov?" · 暂定":r.actual?"":" · 沿用前值")}))}/></Toolbar>
   <KpiStrip items={[{label:cn+" 最新净定价",value:bp(aL.net)+" bp",sub:aL.date.slice(5)+" 盘中 · 暂定 · EFFR为加息前",sign:aL.net},{label:"BTC 最新",value:"$"+fmt(latest.btc),sub:"12-11 15:36 UTC+8 · CoinGecko"},{label:"5/1 → 6/30",value:bp(juneA.net-mayA.net)+" bp",sub:bp(mayA.net)+" → "+bp(juneA.net),sign:juneA.net-mayA.net},{label:"5—6月 区间高点 → 低点",value:dd.toFixed(2)+"%",sub:high.date.slice(5)+" "+(high.btc/1000).toFixed(1)+"k → "+low.date.slice(5)+" "+(low.btc/1000).toFixed(1)+"k",sign:dd},{label:cn+" · EFFR",value:aL.price.toFixed(3),sub:"隐含 "+(100-aL.price).toFixed(3)+"% · EFFR "+aL.effr.toFixed(2)+"% 沿用 "+aL.edate.slice(5)}]}/>
   <Ticker items={[{k:"日期",v:active.date+(active.prov?(active.i===TODAY_I?" · 盘中暂定":" · 暂定"):active.actual?"":" · 沿用")},{k:"净定价",v:bp(active.net)+" bp",sign:active.net},{k:cn,v:active.price.toFixed(3)},{k:"隐含",v:(100-active.price).toFixed(3)+"%"},{k:"EFFR",v:active.effr.toFixed(2)+"%"+(active.prov?" · 沿用 "+active.edate.slice(5):"")},{k:active.i===TODAY_I?"BTC 现价 15:36":"BTC",v:"$"+fmt(active.btc)},{k:"期货日",v:active.qdate}]}/>
   <div style={{padding:"8px 2px 2px"}}><NetCompareChart rows={rows} selected={active.i} onSelect={setSelected} c={contract}/></div>
  </Panel>
 </Section>
 <Section heading="滚动≈12m 净定价 × BTC">
  <Panel>
   <Toolbar><div style={{display:"flex",flexWrap:"wrap",gap:8}}><Tabs value={rollRange} onChange={setRollRange} options={[{value:"full",label:"全历史 2018—"},{value:"since21",label:"自 2021"},{value:"bear",label:"2022 熊底"},{value:"year",label:"近一年"}]}/><Tabs value={cmpOn} onChange={setCmpOn} options={[{value:"on",label:"对照标记 开"},{value:"off",label:"关"}]}/></div><Picker label="日期" value={String(rActive.i)} onChange={(v:string)=>setRollSel(Number(v))} options={rView.map((r:RollRow)=>({value:String(r.i),label:r.date+(r.prov?" · 暂定":r.prox?" · 代理":"")}))}/></Toolbar>
   <KpiStrip items={[{label:"滚动净定价",value:bp(rLast.net)+" bp",sub:rLast.date.slice(5)+(rLast.prov?" · 暂定":"")+" · 期限 "+rLast.hor+"m",sign:rLast.net},{label:"BTC",value:"$"+fmt(rLast.btc),sub:rLast.prov?"12-11 15:36 UTC+8 · CoinGecko":rLast.date},{label:"22-11 BTC低",value:bp(rollRows[ROLL_KEYS.btcLow].net)+" bp",sub:rollRows[ROLL_KEYS.btcLow].date+" · $"+fmt(rollRows[ROLL_KEYS.btcLow].btc),sign:rollRows[ROLL_KEYS.btcLow].net},{label:"22-03 加息",value:bp(rollRows[ROLL_KEYS.hike22].net)+" bp",sub:rollRows[ROLL_KEYS.hike22].date,sign:rollRows[ROLL_KEYS.hike22].net},{label:"口径",value:"≈12m − EFFR",sub:"虚线=代理期限 · 空心=暂定"}]}/>
   <Ticker items={[{k:"日期",v:rActive.date+(rActive.prov?" · 暂定":rActive.prox?" · 代理 "+rActive.hor+"m":"")},{k:"净定价",v:bp(rActive.net)+" bp",sign:rActive.net},{k:"期限",v:rActive.hor+"m"},{k:"隐含",v:(rActive.effr+rActive.net/100).toFixed(3)+"%"},{k:"EFFR",v:rActive.effr.toFixed(2)+"%"},{k:"BTC",v:"$"+fmt(rActive.btc)}]}/>
   <div style={{padding:"8px 2px 2px"}}><RollNetChart rows={rView} selected={rLi} onSelect={(li:number)=>setRollSel(rView[li].i)} cmp={cmpOn==="on"}/></div>
  </Panel>
 </Section>
 </Page>;
}