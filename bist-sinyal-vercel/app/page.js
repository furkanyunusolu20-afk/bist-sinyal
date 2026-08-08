"use client";
import {useEffect,useRef,useState} from "react";

function TVChart({symbol}) {
  const ref=useRef(null);
  useEffect(()=>{
    if(!ref.current)return;
    ref.current.innerHTML="";
    const s=document.createElement("script");
    s.src="https://s3.tradingview.com/external-embedding/embed-widget-advanced-chart.js";
    s.async=true;
    s.innerHTML=JSON.stringify({
      autosize:true,symbol:"BIST:"+symbol,interval:"D",timezone:"Europe/Istanbul",
      theme:"dark",style:"1",locale:"tr",allow_symbol_change:true,
      calendar:false,hide_top_toolbar:false,hide_legend:false,
      support_host:"https://www.tradingview.com"
    });
    ref.current.appendChild(s);
  },[symbol]);
  return <div className="chart"><div className="tv" ref={ref}/></div>
}

function pill(s){let c=s.includes("AL")?"g":s.includes("SAT")?"r":"y";return <span className={"pill "+c}>{s}</span>}

export default function Home(){
 const [symbol,setSymbol]=useState("YAPRK"),[input,setInput]=useState("YAPRK");
 const [data,setData]=useState(null),[loading,setLoading]=useState(false),[error,setError]=useState("");
 const [scan,setScan]=useState(["YAPRK","THYAO","ASELS","TUPRS","BIMAS","AKBNK"]);
 async function load(sym){
   sym=sym.toUpperCase().replace(".IS","");
   setSymbol(sym);setLoading(true);setError("");
   try{const r=await fetch("/api/quote?symbol="+encodeURIComponent(sym));const j=await r.json();if(!r.ok)throw Error(j.error||"Veri alınamadı");setData(j)}
   catch(e){setError(e.message)} finally{setLoading(false)}
 }
 async function scanAll(){
   setLoading(true);setError("");let arr=[];
   for(const s of scan){try{const r=await fetch("/api/quote?symbol="+s);if(r.ok)arr.push(await r.json())}catch{}}
   arr.sort((a,b)=>b.score-a.score); if(arr[0]){setData(arr[0]);setSymbol(arr[0].symbol)}
   setLoading(false);
 }
 useEffect(()=>{load("YAPRK")},[]);
 return <main className="wrap">
   <header className="top"><div><div className="logo">BIST <i>SİNYAL</i></div><div className="muted">TradingView grafik + teknik sinyal motoru</div></div><div className="muted">{loading?"Veriler alınıyor…":"Hazır"}</div></header>
   <section className="panel controls">
    <input className="input" value={input} onChange={e=>setInput(e.target.value.toUpperCase())} onKeyDown={e=>e.key==="Enter"&&load(input)}/>
    <button className="btn" onClick={()=>load(input)}>HİSSEYİ ANALİZ ET</button>
    <button className="btn" onClick={scanAll}>BIST LİSTESİNİ TARA</button>
   </section>
   {error&&<div className="panel" style={{marginTop:12,color:"#ff8797"}}>{error}</div>}
   {data&&<div className="grid">
     <section className="panel"><TVChart symbol={symbol}/></section>
     <aside className="panel">
       <div className="muted">{data.symbol}</div>
       <div className={"signal "+(data.signal.includes("AL")?"green":data.signal.includes("SAT")?"red":"yellow")}>{data.signal}</div>
       <div className="score">{data.score}<span className="muted">/100</span></div>
       <div className="metrics">
         <div className="metric"><small>Fiyat</small><b>{data.price.toFixed(2)}</b></div>
         <div className="metric"><small>RSI</small><b>{data.rsi.toFixed(1)}</b></div>
         <div className="metric"><small>EMA20</small><b>{data.ema20.toFixed(2)}</b></div>
         <div className="metric"><small>EMA50</small><b>{data.ema50.toFixed(2)}</b></div>
         <div className="metric"><small>EMA200</small><b>{data.ema200.toFixed(2)}</b></div>
         <div className="metric"><small>MACD</small><b>{data.macd.toFixed(3)}</b></div>
         <div className="metric"><small>Hacim / Ort.</small><b>{data.volumeRatio.toFixed(2)}x</b></div>
         <div className="metric"><small>Destek 20G</small><b>{data.support.toFixed(2)}</b></div>
       </div>
       <h3 style={{fontSize:14,marginTop:20}}>Sinyal gerekçeleri</h3>
       <ul>{data.reasons.map((x,i)=><li key={i} style={{marginBottom:6}}>{x}</li>)}</ul>
     </aside>
   </div>}
   <section className="panel" style={{marginTop:16}}>
    <h2 style={{fontSize:16}}>Hızlı BIST Tarama</h2>
    {data&&<table className="table"><thead><tr><th>Hisse</th><th>Sinyal</th><th>Skor</th><th>Fiyat</th><th>RSI</th></tr></thead>
    <tbody><tr className="row"><td><b>{data.symbol}</b></td><td>{pill(data.signal)}</td><td>{data.score}</td><td>{data.price.toFixed(2)}</td><td>{data.rsi.toFixed(1)}</td></tr></tbody></table>}
    <div className="note">Bu sürüm Vercel üzerinde backend üzerinden veri alır; tarayıcıdaki önceki CORS problemi bu mimaride oluşmaz. TradingView grafiği yalnızca görselleştirme içindir. Sinyaller yatırım tavsiyesi değildir.</div>
   </section>
 </main>
}