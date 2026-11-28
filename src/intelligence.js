export const defaults={Insights:true,Health:true,Forecast:true,Anomalies:true,months:6,sensitivity:15};
export const normalize=x=>({...Object.fromEntries(['Insights','Health','Forecast','Anomalies'].map(k=>[k,typeof x?.[k]==='boolean'?x[k]:true])),months:[3,6,12].includes(+x?.months)?+x.months:6,sensitivity:[10,15,20,25].includes(+x?.sensitivity)?+x.sensitivity:15});
const sum=(a,k)=>a.reduce((s,r)=>s+Number(r[k]||0),0),mean=a=>a.length?a.reduce((s,v)=>s+v,0)/a.length:null,clamp=x=>Math.max(0,Math.min(100,x));
const weighted=a=>sum(a,'litres')>0?sum(a,'km')/sum(a,'litres'):null;
const month=(d,n)=>new Date(Date.UTC(+d.slice(0,4),+d.slice(5,7)-1+n,1)).toISOString().slice(0,7);
const days=(a,b)=>(Date.parse(b)-Date.parse(a))/86400000;
export function analyze({fuel,service,cycles,now,months=6,sensitivity=15,range='Default',due,last,evRate,efficiency}){
 const valid=r=>r.date<=now&&Number.isFinite(+r.km)&&+r.km>=0; fuel=fuel.filter(valid);service=service.filter(valid);cycles=cycles.filter(r=>valid(r)&&r.litres>0&&Number.isFinite(r.value)&&r.value>0).sort((a,b)=>a.date.localeCompare(b.date));
 const count=range==='Month'?1:range==='1 Year'?12:range==='6 Months'?6:months;
 const start=range==='All'?'0000-01-01':month(now,1-count)+'-01';const current=cycles.filter(r=>r.date>=start),fr=fuel.filter(r=>r.date>=start),sr=service.filter(r=>r.date>=start);
 const previousStart=range==='All'?start:month(start,-count)+'-01';const prev=cycles.filter(r=>r.date<start&&r.date>=previousStart);const avg=weighted(current),prior=weighted(prev);const change=avg!=null&&prior>0?(avg/prior-1)*100:null;
 const anomalies=current.map(r=>{const i=cycles.indexOf(r),base=weighted(cycles.slice(Math.max(0,i-6),i));return {...r,base,drop:base?(1-r.value/base)*100:null,eligible:i>=5};}).filter(r=>r.eligible&&r.drop>=sensitivity);
 const readings=[...fuel,...service].sort((a,b)=>a.date.localeCompare(b.date));const first=readings[0],end=readings.at(-1);const daily=first&&end&&days(first.date,end.date)>0&&end.km>first.km?(end.km-first.km)/days(first.date,end.date):null;const remaining=Math.max(0,due-last),eta=daily?Math.ceil(remaining/daily):null;
 const periodic=service.filter(r=>r.type==='Periodic').sort((a,b)=>a.km-b.km);const intervals=periodic.slice(1).map((r,i)=>r.km-periodic[i].km).filter(v=>v>0);
 const stability=a=>a.length>=3&&mean(a)>0?clamp(100-100*Math.sqrt(mean(a.map(v=>(v-mean(a))**2)))/mean(a)):null;
 const firstMonth=fuel.map(r=>r.date.slice(0,7)).sort()[0];const history=Array.from({length:6},(_,i)=>month(now,i-6)).filter(m=>firstMonth&&m>firstMonth).map(m=>{const f=fuel.filter(r=>r.date.startsWith(m)),s=service.filter(r=>r.date.startsWith(m)),cy=cycles.filter(r=>r.date.startsWith(m));return {m,fuel:sum(f,'amount'),service:sum(s,'amount'),km:sum(cy,'km'),litres:sum(cy,'litres'),total:sum(f,'amount')+sum(s,'amount'),hasFuel:f.length>0};});
 const components=[{name:'Service compliance',weight:40,value:periodic.length?clamp(100-Math.max(0,last-due)/100):null},{name:'Fuel efficiency stability',weight:30,value:stability(current.map(r=>r.value))},{name:'Maintenance consistency',weight:20,value:intervals.length?clamp(100-mean(intervals.map(v=>Math.abs(v-10000)))/100):null},{name:'Expense stability',weight:10,value:stability(history.map(r=>r.total))}];const available=components.filter(r=>r.value!==null),score=available.length>=2?Math.round(available.reduce((s,r)=>s+r.value*r.weight,0)/sum(available,'weight')):null;
 const weights=[5,10,15,20,20,30].slice(-history.length);const wavg=k=>history.reduce((s,r,i)=>s+r[k]*weights[i],0)/weights.reduce((a,b)=>a+b,0);const forecast=history.length>=3&&history.every(r=>r.hasFuel)?{fuel:wavg('fuel'),service:wavg('service'),km:wavg('km'),litres:wavg('litres'),spread:Math.sqrt(mean(history.map(r=>(r.total-mean(history.map(x=>x.total)))**2)))}:null;
 const insights=[];const add=(title,value,detail,kind='positive')=>insights.push({title,value,detail,kind});
 if(change!==null)add('Mileage change',(change>=0?'+':'')+change.toFixed(1)+'%','Weighted mileage versus previous comparable window; closing refill date determines period.',change>=0?'positive':'alert');
 const prevFuel=fuel.filter(r=>r.date<start&&r.date>=previousStart);if(sum(prevFuel,'amount')>0&&fr.length)add('Fuel expense change',((sum(fr,'amount')/sum(prevFuel,'amount')-1)*100).toFixed(1)+'%','Spending comparison may reflect driving distance and price changes.',sum(fr,'amount')<=sum(prevFuel,'amount')?'positive':'info');
 if(current.length)add('Best mileage',Math.max(...current.map(r=>r.value)).toFixed(2)+' km/L','Highest completed cycle in selected period.','info');
 if(anomalies.length)add('Mileage anomaly detected',anomalies.length+' flagged','Review fuel quantity, odometer, driving conditions and tyre pressure.','alert');
 if(eta!==null)add('Next service prediction',eta+' days','Based on recorded driving rate and existing 10,000 km service interval.','info');
 if(fr.length>1&&efficiency>0){const km=Math.max(...fr.map(r=>r.km))-Math.min(...fr.map(r=>r.km));if(km>0)add('EV energy comparison','₹'+Math.round(sum(fr,'amount')-km/efficiency*evRate).toLocaleString('en-IN'),'Estimated savings using existing dashboard assumptions; fuel purchases and distance may not align exactly.','info');}
 return {insights,score,components,eta,remaining,daily,history,forecast,anomalies,current,cycles,avg,latest:current.at(-1)?.value};
}
