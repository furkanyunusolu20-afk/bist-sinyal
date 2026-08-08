export const dynamic = "force-dynamic";
function ema(a,n){let k=2/(n+1),p=null,o=[];for(const x of a){p=p===null?x:x*k+p*(1-k);o.push(p)}return o}
function sma(a,n){let o=Array(a.length).fill(null),s=0;for(let i=0;i<a.length;i++){s+=a[i];if(i>=n)s-=a[i-n];if(i>=n-1)o[i]=s/n}return o}
function rsi(c,n=14){let o=Array(c.length).fill(null),g=0,l=0;for(let i=1;i<c.length;i++){let d=c[i]-c[i-1];g=(g*(n-1)+Math.max(d,0))/n;l=(l*(n-1)+Math.max(-d,0))/n;if(i>=n)o[i]=l===0?100:100-100/(1+g/l)}return o}
export async function GET(req){
 const {searchParams}=new URL(req.url); let symbol=(searchParams.get("symbol")||"YAPRK").toUpperCase().replace(".IS","");
 if(!/^[A-Z0-9]{2,8}$/.test(symbol))return Response.json({error:"Geçersiz hisse kodu"},{status:400});
 const end=Math.floor(Date.now()/1000),start=end-730*86400;
 const u=`https://query1.finance.yahoo.com/v8/finance/chart/${encodeURIComponent(symbol)}.IS?period1=${start}&period2=${end}&interval=1d&events=history`;
 try{
  const rr=await fetch(u,{cache:"no-store"}); if(!rr.ok)throw Error("Veri sağlayıcı yanıt vermedi");
  const j=await rr.json(),q=j?.chart?.result?.[0]; if(!q)throw Error("Hisse bulunamadı");
  const z=q.indicators.quote[0],c=[],v=[],h=[],l=[];
  for(let i=0;i<q.timestamp.length;i++)if(z.close[i]!=null){c.push(z.close[i]);v.push(z.volume[i]||0);h.push(z.high[i]);l.push(z.low[i])}
  if(c.length<210)throw Error("Yeterli geçmiş veri yok");
  const e20=ema(c,20),e50=ema(c,50),e200=ema(c,200),R=rsi(c),e12=ema(c,12),e26=ema(c,26),mac=e12.map((x,i)=>x-e26[i]),ms=ema(mac,9),vm=sma(v,20),i=c.length-1;
  let buy=0,sell=0,reasons=[];
  if(c[i]>e20[i]){buy+=10;reasons.push("Fiyat EMA20 üzerinde")}else{sell+=10;reasons.push("Fiyat EMA20 altında")}
  if(e20[i]>e50[i]){buy+=10;reasons.push("EMA20 > EMA50")}else{sell+=10;reasons.push("EMA20 < EMA50")}
  if(e50[i]>e200[i]){buy+=10;reasons.push("EMA50 > EMA200")}else{sell+=10;reasons.push("EMA50 < EMA200")}
  if(R[i]>=45&&R[i]<=65){buy+=10;reasons.push("RSI sağlıklı bölgede")}else if(R[i]<35){buy+=6;reasons.push("RSI düşük")}else if(R[i]>70){sell+=10;reasons.push("RSI aşırı alım")}else buy+=3;
  if(mac[i]>ms[i]){buy+=15;reasons.push("MACD pozitif")}else{sell+=15;reasons.push("MACD negatif")}
  if(vm[i]&&v[i]>vm[i]*1.2){buy+=12;reasons.push("Hacim ortalamanın üzerinde")}else buy+=4;
  if(i>=5&&c[i]>c[i-5]){buy+=5;reasons.push("5 günlük momentum pozitif")}else sell+=5;
  const score=Math.round((100*buy/(buy+sell))*10)/10;
  const signal=score>=75?"GÜÇLÜ AL":score>=60?"AL":score<=25?"GÜÇLÜ SAT":score<=40?"SAT":"BEKLE";
  return Response.json({symbol,score,signal,price:c[i],rsi:R[i],ema20:e20[i],ema50:e50[i],ema200:e200[i],macd:mac[i],volumeRatio:v[i]/vm[i],support:Math.min(...l.slice(-20)),reasons});
 }catch(e){return Response.json({error:e.message||"Veri alınamadı"},{status:502})}
}