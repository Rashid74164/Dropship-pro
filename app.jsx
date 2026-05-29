const { useState, useMemo } = React;

const GS = () => (
  React.createElement('style', null, `
    @import url('https://fonts.googleapis.com/css2?family=Syne:wght@600;700;800;900&family=DM+Mono:wght@400;500&family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap');
    *{box-sizing:border-box;margin:0;padding:0;}
    ::-webkit-scrollbar{display:none;}*{scrollbar-width:none;}
    button,input,select,textarea{font-family:'Plus Jakarta Sans',sans-serif;}
    input::placeholder,textarea::placeholder{color:#2a2c35;}
    @keyframes fadeUp{from{opacity:0;transform:translateY(16px)}to{opacity:1;transform:translateY(0)}}
    @keyframes pulse{0%,100%{opacity:1}50%{opacity:0.4}}
    .screen{animation:fadeUp 0.3s cubic-bezier(.16,1,.3,1);}
    .pulse{animation:pulse 2s infinite;}
    .tag{display:inline-flex;align-items:center;gap:4px;border-radius:20px;padding:3px 10px;font-size:10px;font-weight:700;letter-spacing:0.3px;}
  `)
);

const CURRENCIES = { INR:"₹", USD:"$", GBP:"£", EUR:"€", AED:"د.إ", SGD:"S$", CAD:"C$", AUD:"A$" };
const PAYMENT_METHODS = ["UPI","Credit Card","Debit Card","Net Banking","Cash on Delivery","PayPal","Stripe","Razorpay","Paytm","PhonePe","Google Pay","Apple Pay","Amazon Pay","Bank Transfer","Crypto","Other"];
const PLATFORMS = ["Shopify","Amazon","Flipkart","Meesho","WooCommerce","Etsy","eBay","Manual","Other"];
const AFF_PLATFORMS = ["Instagram","YouTube","Facebook","Twitter/X","Blog","TikTok","WhatsApp","Telegram","Pinterest","Other"];
const AD_PLATFORMS = ["Meta Ads","Google Ads","Instagram Ads","YouTube Ads","Snapchat Ads","Other"];
const COST_TYPES = ["Ad Spend","Tool/Software","Shipping","Product Sample","Agency Fee","Packaging","Other"];
const FX = { INR:1, USD:83.2, GBP:105.4, EUR:90.1, AED:22.6, SGD:61.8, CAD:61.1, AUD:54.3 };
const toINR = (amount, cur) => amount * (FX[cur] || 1);
const fromINR = (amount, cur) => amount / (FX[cur] || 1);
const sym = (c) => CURRENCIES[c] || c;

const Tag = ({ label, color }) =>
  React.createElement('span', { className:"tag", style:{ background:color+"18", color, border:`1px solid ${color}30` } }, label);

const Inp = ({ label, value, onChange, type="text", placeholder }) =>
  React.createElement('div', { style:{ marginBottom:11 } },
    label && React.createElement('div', { style:{ color:"#555", fontSize:10, fontWeight:700, marginBottom:4, letterSpacing:0.8, textTransform:"uppercase" } }, label),
    React.createElement('input', {
      value, onChange:e=>onChange(e.target.value), type, placeholder:placeholder||"",
      style:{ width:"100%", background:"#0c0d11", border:"1px solid #1c1e28", borderRadius:11, outline:"none", color:"#e8e9ef", padding:"11px 13px", fontSize:13 }
    })
  );

const Sel = ({ label, value, onChange, options }) =>
  React.createElement('div', { style:{ marginBottom:11 } },
    label && React.createElement('div', { style:{ color:"#555", fontSize:10, fontWeight:700, marginBottom:4, letterSpacing:0.8, textTransform:"uppercase" } }, label),
    React.createElement('select', {
      value, onChange:e=>onChange(e.target.value),
      style:{ width:"100%", background:"#0c0d11", border:"1px solid #1c1e28", borderRadius:11, color:"#e8e9ef", padding:"11px 13px", fontSize:13, outline:"none" }
    }, options.map(o => React.createElement('option', { key:o, value:o }, o)))
  );

const Modal = ({ title, onClose, children }) =>
  React.createElement('div', {
    style:{ position:"fixed", inset:0, background:"rgba(0,0,0,0.9)", zIndex:9999, display:"flex", alignItems:"flex-end", justifyContent:"center" }
  },
    React.createElement('div', {
      style:{ background:"#0c0d11", border:"1px solid #1c1e28", borderRadius:"24px 24px 0 0", width:"100%", maxWidth:480, maxHeight:"90vh", overflowY:"auto", padding:"22px 18px 50px", animation:"fadeUp 0.24s cubic-bezier(.16,1,.3,1)" }
    },
      React.createElement('div', { style:{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:18 } },
        React.createElement('div', { style:{ color:"#fff", fontWeight:800, fontSize:17, fontFamily:"'Syne',sans-serif" } }, title),
        React.createElement('button', { onClick:onClose, style:{ background:"#1c1e28", border:"none", color:"#777", borderRadius:9, width:30, height:30, cursor:"pointer", fontSize:14 } }, "✕")
      ),
      children
    )
  );

const Btn = ({ label, color="#34d37a", onClick, full, small }) =>
  React.createElement('button', {
    onClick,
    style:{ background:`linear-gradient(135deg,${color},${color}cc)`, color:color==="#34d37a"||color==="#f59e0b"?"#000":"#fff", border:"none", borderRadius:12, padding:small?"8px 16px":"12px 20px", fontWeight:800, fontSize:small?11:13, cursor:"pointer", width:full?"100%":"auto", letterSpacing:0.2 }
  }, label);

const BarChart = ({ data, color="#34d37a", height=80 }) => {
  const max = Math.max(...data.map(d=>d.v), 1);
  return React.createElement('div', { style:{ display:"flex", alignItems:"flex-end", gap:4, height } },
    data.map((d,i) =>
      React.createElement('div', { key:i, style:{ flex:1, display:"flex", flexDirection:"column", alignItems:"center", gap:3 } },
        React.createElement('div', { style:{ width:"100%", height:`${(d.v/max)*100}%`, minHeight:3, borderRadius:"3px 3px 0 0", background:i===data.length-1?color:`${color}44` } }),
        d.l && React.createElement('div', { style:{ color:"#333", fontSize:7 } }, d.l)
      )
    )
  );
};

const DonutChart = ({ segments, size=110 }) => {
  const total = segments.reduce((a,s)=>a+s.v,0)||1;
  let offset = 0;
  const r=42, circ=2*Math.PI*r;
  const els = [
    React.createElement('circle', { key:"bg", cx:"50", cy:"50", r:r, fill:"none", stroke:"#1a1c24", strokeWidth:"12" }),
    ...segments.map((s,i) => {
      const dash=(s.v/total)*circ, gap=circ-dash;
      const el = React.createElement('circle', { key:i, cx:"50", cy:"50", r:r, fill:"none", stroke:s.color, strokeWidth:"12", strokeDasharray:`${dash} ${gap}`, strokeDashoffset:-offset, style:{ transform:"rotate(-90deg)", transformOrigin:"50% 50%" } });
      offset+=dash; return el;
    }),
    React.createElement('text', { key:"txt", x:"50", y:"54", textAnchor:"middle", fill:"#fff", fontSize:"11", fontWeight:"700", fontFamily:"Syne" }, `${Math.round((segments[0]?.v/total)*100)||0}%`)
  ];
  return React.createElement('svg', { width:size, height:size, viewBox:"0 0 100 100" }, els);
};

// ─── SEED DATA ────────────────────────────────────────────────────────────────
const initProducts = [
  { id:1, name:"Wireless Earbuds X3", sku:"WE-X3", platform:"Shopify", costPrice:320, sellPrice:1299, stock:142, sold:88, currency:"INR" },
  { id:2, name:"Posture Corrector Pro", sku:"PC-P", platform:"Amazon", costPrice:8.5, sellPrice:24.99, stock:75, sold:210, currency:"USD" },
  { id:3, name:"LED Strip Lights 5m", sku:"LS-5M", platform:"Flipkart", costPrice:180, sellPrice:849, stock:300, sold:145, currency:"INR" },
  { id:4, name:"Mini Projector M1", sku:"MP-M1", platform:"Shopify", costPrice:28, sellPrice:89.99, stock:30, sold:62, currency:"USD" },
];
const initSales = [
  { id:1, productName:"Wireless Earbuds X3", platform:"Shopify", qty:3, sellPrice:1299, costPrice:320, currency:"INR", paymentMethod:"UPI", paymentCurrency:"INR", buyer:"Ravi Kumar", date:"2026-05-28", note:"" },
  { id:2, productName:"Posture Corrector Pro", platform:"Amazon", qty:1, sellPrice:24.99, costPrice:8.5, currency:"USD", paymentMethod:"Credit Card", paymentCurrency:"USD", buyer:"Emma Wilson", date:"2026-05-27", note:"" },
  { id:3, productName:"LED Strip Lights 5m", platform:"Flipkart", qty:5, sellPrice:849, costPrice:180, currency:"INR", paymentMethod:"Cash on Delivery", paymentCurrency:"INR", buyer:"Priya Shah", date:"2026-05-26", note:"" },
  { id:4, productName:"Mini Projector M1", platform:"Shopify", qty:2, sellPrice:89.99, costPrice:28, currency:"USD", paymentMethod:"PayPal", paymentCurrency:"USD", buyer:"James Carter", date:"2026-05-25", note:"" },
];
const initAffiliates = [
  { id:1, name:"Sneha Agarwal", platform:"Instagram", link:"snhlink.co/ds1", clicks:12400, conversions:396, commission:12, earned:18420, currency:"INR", status:"Active" },
  { id:2, name:"Mike Johnson", platform:"YouTube", link:"mjlink.co/ds2", clicks:34100, conversions:1978, commission:10, earned:892, currency:"USD", status:"Active" },
];
const initCosts = [
  { id:1, type:"Ad Spend", platform:"Meta Ads", amount:4500, currency:"INR", date:"2026-05-28", note:"Earbuds retargeting" },
  { id:2, type:"Ad Spend", platform:"Google Ads", amount:120, currency:"USD", date:"2026-05-27", note:"Projector keywords" },
  { id:3, type:"Tool/Software", platform:"Other", amount:999, currency:"INR", date:"2026-05-25", note:"Shopify subscription" },
];
const initPayouts = [
  { id:1, to:"Sneha Agarwal", method:"UPI", amount:18420, currency:"INR", status:"Paid", date:"2026-05-20", note:"May commission" },
  { id:2, to:"Mike Johnson", method:"PayPal", amount:892, currency:"USD", status:"Pending", date:"2026-05-29", note:"May commission" },
];
const initDevices = [
  { id:1, type:"iPhone 15 Pro", os:"iOS 17", icon:"📱", online:true, lastSeen:"Now", location:"Mumbai, IN", tasks:["Review new orders"], trusted:true },
  { id:2, type:"Samsung Galaxy S24", os:"Android 14", icon:"📱", online:true, lastSeen:"Now", location:"Delhi, IN", tasks:[], trusted:true },
  { id:3, type:"MacBook Pro", os:"macOS 14", icon:"💻", online:false, lastSeen:"4h ago", location:"Bangalore, IN", tasks:[], trusted:true },
  { id:4, type:"Windows PC", os:"Windows 11", icon:"🖥️", online:false, lastSeen:"6h ago", location:"London, UK", tasks:[], trusted:true },
  { id:5, type:"iPad Pro", os:"iPadOS 17", icon:"📲", online:false, lastSeen:"10h ago", location:"Dubai, AE", tasks:[], trusted:true },
];

// ─── SCREENS (all using React.createElement) ──────────────────────────────────

function DashboardScreen({ products, sales, affiliates, costs, currency, user }) {
  const s=sym(currency);
  const totalRevINR=sales.reduce((a,x)=>a+toINR(x.sellPrice*x.qty,x.currency),0);
  const totalCostINR=sales.reduce((a,x)=>a+toINR(x.costPrice*x.qty,x.currency),0);
  const adSpendINR=costs.filter(c=>c.type==="Ad Spend").reduce((a,c)=>a+toINR(c.amount,c.currency),0);
  const profitINR=totalRevINR-totalCostINR-adSpendINR;
  const affEarnINR=affiliates.reduce((a,af)=>a+toINR(af.earned,af.currency),0);
  const cvt=v=>fromINR(v,currency).toFixed(currency==="INR"?0:2);

  const weekData=Array.from({length:7},(_,i)=>{
    const d=new Date(); d.setDate(d.getDate()-6+i);
    const ds=d.toISOString().split("T")[0];
    return { l:["S","M","T","W","T","F","S"][d.getDay()], v:sales.filter(s=>s.date===ds).reduce((a,s)=>a+toINR(s.sellPrice*s.qty,s.currency),0) };
  });

  const byPlatform=PLATFORMS.map(p=>({ p, rev:sales.filter(x=>x.platform===p).reduce((a,x)=>a+toINR(x.sellPrice*x.qty,x.currency),0), n:sales.filter(x=>x.platform===p).length })).filter(x=>x.n>0);
  const pmBreak=PAYMENT_METHODS.map(m=>({ m, count:sales.filter(s=>s.paymentMethod===m).length })).filter(x=>x.count>0).sort((a,b)=>b.count-a.count).slice(0,5);

  return React.createElement('div', { style:{ padding:"0 16px 120px" } },
    React.createElement('div', { style:{ padding:"20px 0 16px", display:"flex", justifyContent:"space-between", alignItems:"center" } },
      React.createElement('div', null,
        React.createElement('div', { style:{ color:"#555", fontSize:12 } }, "Welcome back 👋"),
        React.createElement('div', { style:{ color:"#fff", fontSize:22, fontWeight:900, fontFamily:"'Syne',sans-serif" } }, user?.name||"Dashboard")
      ),
      React.createElement('div', { style:{ background:"linear-gradient(135deg,#34d37a,#38bdf8)", width:42, height:42, borderRadius:13, display:"flex", alignItems:"center", justifyContent:"center", color:"#000", fontWeight:900, fontSize:16, fontFamily:"'Syne',sans-serif" } }, (user?.name||"A").charAt(0))
    ),
    React.createElement('div', { style:{ background:"linear-gradient(135deg,#071510,#060e18)", border:"1px solid #0f2a1a", borderRadius:20, padding:"18px", marginBottom:14 } },
      React.createElement('div', { style:{ color:"#666", fontSize:10, fontWeight:700, textTransform:"uppercase", letterSpacing:1, marginBottom:8 } }, "Net Profit (All Time)"),
      React.createElement('div', { style:{ color:profitINR>=0?"#34d37a":"#f87171", fontSize:32, fontWeight:900, fontFamily:"'Syne',sans-serif" } }, `${s}${cvt(profitINR)}`),
      React.createElement('div', { style:{ display:"flex", gap:8, marginTop:12 } },
        [["Revenue",totalRevINR,"#34d37a"],["COGS",totalCostINR,"#f87171"],["Ad Spend",adSpendINR,"#f59e0b"],["Affiliate",affEarnINR,"#c084fc"]].map(([l,v,c],i)=>
          React.createElement('div', { key:i, style:{ flex:1, background:"#0a0b0f", borderRadius:10, padding:"8px 6px" } },
            React.createElement('div', { style:{ color:c, fontWeight:700, fontSize:11 } }, `${s}${fromINR(v,currency).toFixed(0)}`),
            React.createElement('div', { style:{ color:"#333", fontSize:9, marginTop:2 } }, l)
          )
        )
      )
    ),
    React.createElement('div', { style:{ background:"#0c0d11", border:"1px solid #1c1e28", borderRadius:18, padding:"16px", marginBottom:14 } },
      React.createElement('div', { style:{ color:"#fff", fontWeight:700, fontSize:13, marginBottom:12, fontFamily:"'Syne',sans-serif" } }, "This Week's Revenue"),
      React.createElement(BarChart, { data:weekData, color:"#34d37a" })
    ),
    React.createElement('div', { style:{ background:"#0c0d11", border:"1px solid #1c1e28", borderRadius:18, padding:"16px", marginBottom:14 } },
      React.createElement('div', { style:{ color:"#fff", fontWeight:700, fontSize:13, marginBottom:12, fontFamily:"'Syne',sans-serif" } }, "💳 Payment Methods"),
      pmBreak.length===0
        ? React.createElement('div', { style:{ color:"#333", fontSize:12 } }, "No data yet")
        : pmBreak.map((p,i)=>
            React.createElement('div', { key:i, style:{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:9 } },
              React.createElement('div', { style:{ color:"#888", fontSize:13 } }, p.m),
              React.createElement('div', { style:{ display:"flex", alignItems:"center", gap:8 } },
                React.createElement('div', { style:{ width:70, height:5, background:"#1c1e28", borderRadius:3, overflow:"hidden" } },
                  React.createElement('div', { style:{ width:`${(p.count/sales.length)*100}%`, height:"100%", background:"#38bdf8", borderRadius:3 } })
                ),
                React.createElement('div', { style:{ color:"#fff", fontWeight:700, fontSize:12, minWidth:14 } }, p.count)
              )
            )
          )
    ),
    byPlatform.length>0 && React.createElement('div', null,
      React.createElement('div', { style:{ color:"#555", fontSize:10, fontWeight:700, textTransform:"uppercase", letterSpacing:1, marginBottom:10 } }, "By Platform"),
      byPlatform.map((p,i)=>
        React.createElement('div', { key:i, style:{ background:"#0c0d11", border:"1px solid #1c1e28", borderRadius:14, padding:"12px 14px", marginBottom:8, display:"flex", justifyContent:"space-between", alignItems:"center" } },
          React.createElement('div', { style:{ color:"#fff", fontWeight:600, fontSize:13 } }, p.p),
          React.createElement('div', { style:{ display:"flex", gap:10, alignItems:"center" } },
            React.createElement(Tag, { label:`${p.n} sales`, color:"#38bdf8" }),
            React.createElement('div', { style:{ color:"#34d37a", fontWeight:700, fontSize:13 } }, `${s}${fromINR(p.rev,currency).toFixed(0)}`)
          )
        )
      )
    )
  );
}

function AnalyticsScreen({ sales, costs, affiliates, products, currency }) {
  const s=sym(currency);
  const cvt=v=>fromINR(v,currency).toFixed(currency==="INR"?0:2);
  const totalRevINR=sales.reduce((a,x)=>a+toINR(x.sellPrice*x.qty,x.currency),0);
  const totalCostINR=sales.reduce((a,x)=>a+toINR(x.costPrice*x.qty,x.currency),0)+costs.reduce((a,x)=>a+toINR(x.amount,x.currency),0);
  const profitINR=totalRevINR-totalCostINR;
  const convRate=affiliates.reduce((a,x)=>a+x.conversions,0);
  const totalClicks=affiliates.reduce((a,x)=>a+x.clicks,0);
  const months=["Dec","Jan","Feb","Mar","Apr","May"];
  const baseRev=[12000,18000,15000,22000,28000,totalRevINR];
  const platColors=["#34d37a","#38bdf8","#f59e0b","#c084fc","#f87171"];
  const platData=PLATFORMS.map((p,i)=>({ v:sales.filter(x=>x.platform===p).reduce((a,x)=>a+toINR(x.sellPrice*x.qty,x.currency),0), color:platColors[i%5], label:p })).filter(x=>x.v>0);
  const pmColors=["#34d37a","#38bdf8","#f59e0b","#c084fc","#f87171","#fb923c"];
  const pmData=PAYMENT_METHODS.map((m,i)=>({ v:sales.filter(x=>x.paymentMethod===m).length, color:pmColors[i%6], label:m })).filter(x=>x.v>0);
  const curData=Object.keys(CURRENCIES).map(c=>({ c, total:sales.filter(x=>x.currency===c).reduce((a,s_)=>a+s_.sellPrice*s_.qty,0), count:sales.filter(x=>x.currency===c).length })).filter(x=>x.count>0);
  const kpis=[["Total Revenue",`${s}${cvt(totalRevINR)}`,"all platforms","#34d37a"],["Total Cost",`${s}${cvt(totalCostINR)}`,"COGS + ad spend","#f87171"],["Net Profit",`${s}${cvt(profitINR)}`,profitINR>=0?"in the green":"needs attention",profitINR>=0?"#34d37a":"#f87171"],["Avg. Order",`${s}${cvt(sales.length?totalRevINR/sales.length:0)}`,`${sales.length} orders`,"#38bdf8"],["Affiliate Conv.",`${totalClicks?((convRate/totalClicks)*100).toFixed(1):0}%`,`${convRate} conversions`,"#c084fc"],["Products",`${products.length}`,`${products.filter(p=>p.stock<20).length} low stock`,"#f59e0b"]];

  return React.createElement('div', { style:{ padding:"0 16px 120px" } },
    React.createElement('div', { style:{ padding:"20px 0 14px" } },
      React.createElement('div', { style:{ color:"#fff", fontSize:22, fontWeight:900, fontFamily:"'Syne',sans-serif" } }, "Analytics"),
      React.createElement('div', { style:{ color:"#555", fontSize:12 } }, "Full business overview")
    ),
    React.createElement('div', { style:{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:10, marginBottom:16 } },
      kpis.map(([l,v,sub,c],i)=>
        React.createElement('div', { key:i, style:{ background:"#0c0d11", border:"1px solid #1c1e28", borderRadius:16, padding:"14px 12px" } },
          React.createElement('div', { style:{ color:c, fontSize:18, fontWeight:900, fontFamily:"'Syne',sans-serif" } }, v),
          React.createElement('div', { style:{ color:"#888", fontSize:11, marginTop:3, fontWeight:600 } }, l),
          React.createElement('div', { style:{ color:"#333", fontSize:10, marginTop:2 } }, sub)
        )
      )
    ),
    React.createElement('div', { style:{ background:"#0c0d11", border:"1px solid #1c1e28", borderRadius:18, padding:"16px", marginBottom:14 } },
      React.createElement('div', { style:{ color:"#fff", fontWeight:700, fontSize:13, marginBottom:12, fontFamily:"'Syne',sans-serif" } }, "Revenue (6 months)"),
      React.createElement(BarChart, { data:months.map((l,i)=>({ l, v:fromINR(baseRev[i],currency) })), color:"#34d37a", height:90 })
    ),
    React.createElement('div', { style:{ background:"#0c0d11", border:"1px solid #1c1e28", borderRadius:18, padding:"16px", marginBottom:14 } },
      React.createElement('div', { style:{ color:"#fff", fontWeight:700, fontSize:13, marginBottom:14, fontFamily:"'Syne',sans-serif" } }, "Sales by Platform"),
      React.createElement('div', { style:{ display:"flex", alignItems:"center", gap:16 } },
        React.createElement(DonutChart, { segments:platData }),
        React.createElement('div', { style:{ flex:1 } },
          platData.map((p,i)=>
            React.createElement('div', { key:i, style:{ display:"flex", alignItems:"center", gap:8, marginBottom:7 } },
              React.createElement('div', { style:{ width:8, height:8, borderRadius:2, background:p.color, flexShrink:0 } }),
              React.createElement('div', { style:{ color:"#888", fontSize:11, flex:1 } }, p.label),
              React.createElement('div', { style:{ color:p.color, fontWeight:700, fontSize:11 } }, `${s}${fromINR(p.v,currency).toFixed(0)}`)
            )
          )
        )
      )
    ),
    React.createElement('div', { style:{ background:"#0c0d11", border:"1px solid #1c1e28", borderRadius:18, padding:"16px", marginBottom:14 } },
      React.createElement('div', { style:{ color:"#fff", fontWeight:700, fontSize:13, marginBottom:14, fontFamily:"'Syne',sans-serif" } }, "💳 Payment Methods"),
      React.createElement('div', { style:{ display:"flex", alignItems:"center", gap:16 } },
        React.createElement(DonutChart, { segments:pmData }),
        React.createElement('div', { style:{ flex:1 } },
          pmData.slice(0,5).map((p,i)=>
            React.createElement('div', { key:i, style:{ display:"flex", alignItems:"center", gap:8, marginBottom:7 } },
              React.createElement('div', { style:{ width:8, height:8, borderRadius:2, background:p.color, flexShrink:0 } }),
              React.createElement('div', { style:{ color:"#888", fontSize:11, flex:1 } }, p.label),
              React.createElement('div', { style:{ color:p.color, fontWeight:700, fontSize:11 } }, `${p.v} sales`)
            )
          )
        )
      )
    ),
    React.createElement('div', { style:{ background:"#0c0d11", border:"1px solid #1c1e28", borderRadius:18, padding:"16px", marginBottom:14 } },
      React.createElement('div', { style:{ color:"#fff", fontWeight:700, fontSize:13, marginBottom:12, fontFamily:"'Syne',sans-serif" } }, "🌍 Sales by Currency"),
      curData.length===0
        ? React.createElement('div', { style:{ color:"#333", fontSize:12 } }, "No sales data yet")
        : curData.map((c,i)=>
            React.createElement('div', { key:i, style:{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:10, padding:"10px 12px", background:"#0a0b0f", borderRadius:12 } },
              React.createElement('div', null,
                React.createElement('div', { style:{ color:"#fff", fontWeight:700, fontSize:13 } }, `${CURRENCIES[c.c]||c.c} ${c.c}`),
                React.createElement('div', { style:{ color:"#444", fontSize:11 } }, `${c.count} transactions`)
              ),
              React.createElement('div', { style:{ color:"#34d37a", fontWeight:800, fontSize:15 } }, `${CURRENCIES[c.c]||c.c}${c.total.toLocaleString("en",{maximumFractionDigits:0})}`)
            )
          )
    )
  );
}

function SalesScreen({ sales, setSales, products, setProducts }) {
  const [showAdd,setShowAdd]=useState(false);
  const [filterPlat,setFilterPlat]=useState("All");
  const [form,setForm]=useState({ productId:"", productName:"", platform:"Shopify", qty:"1", sellPrice:"", costPrice:"", currency:"INR", paymentMethod:"UPI", paymentCurrency:"INR", buyer:"", date:new Date().toISOString().split("T")[0], note:"" });
  const f=k=>v=>setForm(p=>({...p,[k]:v}));
  const selectProd=id=>{const p=products.find(x=>x.id===+id);if(p)setForm(prev=>({...prev,productId:id,productName:p.name,sellPrice:String(p.sellPrice),costPrice:String(p.costPrice),platform:p.platform,currency:p.currency}));};
  const addSale=()=>{
    if(!form.productName||!form.sellPrice)return;
    const qty=+form.qty||1;
    setSales(s=>[{id:Date.now(),...form,qty,sellPrice:+form.sellPrice,costPrice:+form.costPrice},...s]);
    if(form.productId)setProducts(p=>p.map(x=>x.id===+form.productId?{...x,stock:Math.max(0,x.stock-qty),sold:x.sold+qty}:x));
    setForm({ productId:"", productName:"", platform:"Shopify", qty:"1", sellPrice:"", costPrice:"", currency:"INR", paymentMethod:"UPI", paymentCurrency:"INR", buyer:"", date:new Date().toISOString().split("T")[0], note:"" });
    setShowAdd(false);
  };
  const filtered=sales.filter(s=>filterPlat==="All"||s.platform===filterPlat);
  const payIcons={UPI:"⚡",PayPal:"🅿️","Credit Card":"💳","Debit Card":"💳","Cash on Delivery":"💵","Net Banking":"🏦","Google Pay":"G","Apple Pay":"🍎"};

  return React.createElement('div', { style:{ padding:"0 16px 120px" } },
    React.createElement('div', { style:{ display:"flex", justifyContent:"space-between", alignItems:"center", padding:"20px 0 14px" } },
      React.createElement('div', null,
        React.createElement('div', { style:{ color:"#fff", fontSize:22, fontWeight:900, fontFamily:"'Syne',sans-serif" } }, "Sales Log"),
        React.createElement('div', { style:{ color:"#555", fontSize:12 } }, `${sales.length} transactions`)
      ),
      React.createElement(Btn, { label:"+ Sale", onClick:()=>setShowAdd(true), small:true })
    ),
    React.createElement('div', { style:{ display:"flex", gap:7, overflowX:"auto", marginBottom:14, paddingBottom:3 } },
      ["All",...PLATFORMS].map(p=>
        React.createElement('button', { key:p, onClick:()=>setFilterPlat(p), style:{ background:filterPlat===p?"#34d37a":"#0c0d11", color:filterPlat===p?"#000":"#555", border:filterPlat===p?"none":"1px solid #1c1e28", borderRadius:20, padding:"6px 13px", fontSize:10, fontWeight:700, cursor:"pointer", whiteSpace:"nowrap", flexShrink:0 } }, p)
      )
    ),
    filtered.length===0 && React.createElement('div', { style:{ textAlign:"center", padding:"50px 20px", color:"#333" } },
      React.createElement('div', { style:{ fontSize:40 } }, "💸"),
      React.createElement('div', { style:{ marginTop:10, fontSize:13 } }, "No sales yet")
    ),
    ...filtered.map(s=>{
      const rev=s.sellPrice*s.qty, cost=s.costPrice*s.qty, profit=rev-cost;
      const sy=sym(s.currency);
      return React.createElement('div', { key:s.id, style:{ background:"#0c0d11", border:"1px solid #1c1e28", borderRadius:16, padding:"13px", marginBottom:10 } },
        React.createElement('div', { style:{ display:"flex", justifyContent:"space-between", marginBottom:7 } },
          React.createElement('div', { style:{ color:"#fff", fontWeight:700, fontSize:14, flex:1 } }, s.productName),
          React.createElement(Tag, { label:s.platform, color:"#38bdf8" })
        ),
        React.createElement('div', { style:{ display:"flex", gap:8, alignItems:"center", marginBottom:8 } },
          React.createElement('span', { style:{ fontSize:18, color:"#888" } }, payIcons[s.paymentMethod]||"💳"),
          React.createElement('div', null,
            React.createElement('div', { style:{ color:"#fff", fontWeight:600, fontSize:12 } }, s.paymentMethod),
            React.createElement('div', { style:{ color:"#444", fontSize:10 } }, `Paid in ${s.paymentCurrency||s.currency} · ${s.buyer||"—"} · ${s.date}`)
          )
        ),
        React.createElement('div', { style:{ display:"flex", gap:6 } },
          [["Qty",s.qty,"#f59e0b"],["Revenue",`${sy}${rev.toLocaleString()}`,"#34d37a"],["Cost",`${sy}${cost.toLocaleString()}`,"#f87171"],["Profit",`${sy}${profit.toLocaleString()}`,profit>=0?"#34d37a":"#f87171"]].map(([l,v,c],i)=>
            React.createElement('div', { key:i, style:{ flex:1, background:"#0a0b0f", borderRadius:9, padding:"7px 6px" } },
              React.createElement('div', { style:{ color:"#333", fontSize:8, textTransform:"uppercase" } }, l),
              React.createElement('div', { style:{ color:c, fontWeight:700, fontSize:11 } }, v)
            )
          )
        )
      );
    }),
    showAdd && React.createElement(Modal, { title:"Log a Sale", onClose:()=>setShowAdd(false) },
      products.length>0 && React.createElement(Sel, { label:"Pick from Inventory", value:form.productId, onChange:selectProd, options:["— select —",...products.map(p=>`${p.id}:${p.name} (${p.stock} left)`)] }),
      React.createElement(Inp, { label:"Product Name", value:form.productName, onChange:f("productName"), placeholder:"Type manually" }),
      React.createElement(Sel, { label:"Platform", value:form.platform, onChange:f("platform"), options:PLATFORMS }),
      React.createElement('div', { style:{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:8 } },
        React.createElement(Sel, { label:"Currency", value:form.currency, onChange:f("currency"), options:Object.keys(CURRENCIES) }),
        React.createElement(Inp, { label:"Qty", value:form.qty, onChange:f("qty"), type:"number", placeholder:"1" })
      ),
      React.createElement('div', { style:{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:8 } },
        React.createElement(Inp, { label:"Sell Price", value:form.sellPrice, onChange:f("sellPrice"), type:"number", placeholder:"0" }),
        React.createElement(Inp, { label:"Cost Price", value:form.costPrice, onChange:f("costPrice"), type:"number", placeholder:"0" })
      ),
      React.createElement('div', { style:{ background:"#071510", borderRadius:14, padding:"12px", marginBottom:12 } },
        React.createElement('div', { style:{ color:"#555", fontSize:10, fontWeight:700, textTransform:"uppercase", letterSpacing:0.8, marginBottom:10 } }, "💳 Payment Details"),
        React.createElement(Sel, { label:"Payment Method", value:form.paymentMethod, onChange:f("paymentMethod"), options:PAYMENT_METHODS }),
        React.createElement(Sel, { label:"Payment Currency", value:form.paymentCurrency, onChange:f("paymentCurrency"), options:Object.keys(CURRENCIES) })
      ),
      React.createElement(Inp, { label:"Buyer Name", value:form.buyer, onChange:f("buyer"), placeholder:"Optional" }),
      React.createElement(Inp, { label:"Date", value:form.date, onChange:f("date"), type:"date" }),
      form.sellPrice&&form.costPrice && React.createElement('div', { style:{ background:"#071510", borderRadius:11, padding:"9px 12px", marginBottom:12, color:"#34d37a", fontWeight:700, fontSize:12 } },
        `Margin: ${(((+form.sellPrice-+form.costPrice)/+form.sellPrice)*100).toFixed(1)}% · Profit: ${(+form.sellPrice-+form.costPrice)*+form.qty}`
      ),
      React.createElement(Btn, { label:"Log Sale ✓", onClick:addSale, full:true })
    )
  );
}

function PayoutsScreen({ payouts, setPayouts, currency }) {
  const [showAdd,setShowAdd]=useState(false);
  const [form,setForm]=useState({ to:"", method:"UPI", amount:"", currency:"INR", status:"Pending", date:new Date().toISOString().split("T")[0], note:"" });
  const f=k=>v=>setForm(p=>({...p,[k]:v}));
  const addPayout=()=>{ if(!form.to||!form.amount)return; setPayouts(p=>[{id:Date.now(),...form,amount:+form.amount},...p]); setShowAdd(false); };
  const toggle=id=>setPayouts(p=>p.map(x=>x.id===id?{...x,status:x.status==="Paid"?"Pending":"Paid"}:x));
  const s=sym(currency);
  const totalPaid=payouts.filter(x=>x.status==="Paid").reduce((a,x)=>a+toINR(x.amount,x.currency),0);
  const totalPend=payouts.filter(x=>x.status==="Pending").reduce((a,x)=>a+toINR(x.amount,x.currency),0);

  return React.createElement('div', { style:{ padding:"0 16px 120px" } },
    React.createElement('div', { style:{ display:"flex", justifyContent:"space-between", alignItems:"center", padding:"20px 0 14px" } },
      React.createElement('div', null,
        React.createElement('div', { style:{ color:"#fff", fontSize:22, fontWeight:900, fontFamily:"'Syne',sans-serif" } }, "Payouts"),
        React.createElement('div', { style:{ color:"#555", fontSize:12 } }, "Commission & seller payments")
      ),
      React.createElement(Btn, { label:"+ Payout", color:"#c084fc", onClick:()=>setShowAdd(true), small:true })
    ),
    React.createElement('div', { style:{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:10, marginBottom:16 } },
      React.createElement('div', { style:{ background:"#0c0d11", border:"1px solid #0f2a1a", borderRadius:16, padding:"14px" } },
        React.createElement('div', { style:{ color:"#444", fontSize:10, textTransform:"uppercase" } }, "Paid Out"),
        React.createElement('div', { style:{ color:"#34d37a", fontSize:20, fontWeight:900, fontFamily:"'Syne',sans-serif" } }, `${s}${fromINR(totalPaid,currency).toFixed(0)}`)
      ),
      React.createElement('div', { style:{ background:"#0c0d11", border:"1px solid #2a1a0d", borderRadius:16, padding:"14px" } },
        React.createElement('div', { style:{ color:"#444", fontSize:10, textTransform:"uppercase" } }, "Pending"),
        React.createElement('div', { style:{ color:"#f59e0b", fontSize:20, fontWeight:900, fontFamily:"'Syne',sans-serif" } }, `${s}${fromINR(totalPend,currency).toFixed(0)}`)
      )
    ),
    ...payouts.map(p=>
      React.createElement('div', { key:p.id, style:{ background:"#0c0d11", border:"1px solid #1c1e28", borderRadius:16, padding:"14px", marginBottom:10 } },
        React.createElement('div', { style:{ display:"flex", justifyContent:"space-between", alignItems:"flex-start" } },
          React.createElement('div', null,
            React.createElement('div', { style:{ color:"#fff", fontWeight:700, fontSize:14 } }, p.to),
            React.createElement('div', { style:{ color:"#555", fontSize:11, marginTop:3 } }, `${p.method} · ${p.date}`),
            p.note && React.createElement('div', { style:{ color:"#333", fontSize:11, marginTop:3 } }, `📝 ${p.note}`)
          ),
          React.createElement('div', { style:{ textAlign:"right" } },
            React.createElement('div', { style:{ color:"#c084fc", fontWeight:900, fontSize:17, fontFamily:"'Syne',sans-serif" } }, `${sym(p.currency)}${p.amount.toLocaleString()}`),
            React.createElement('button', { onClick:()=>toggle(p.id), style:{ marginTop:6, background:p.status==="Paid"?"#0a1a10":"#1a1008", color:p.status==="Paid"?"#34d37a":"#f59e0b", border:"none", borderRadius:8, padding:"4px 10px", fontSize:10, fontWeight:700, cursor:"pointer" } }, p.status==="Paid"?"✓ Paid":"⏳ Pending")
          )
        )
      )
    ),
    showAdd && React.createElement(Modal, { title:"Schedule Payout", onClose:()=>setShowAdd(false) },
      React.createElement(Inp, { label:"Pay To", value:form.to, onChange:f("to"), placeholder:"Affiliate or seller name" }),
      React.createElement(Sel, { label:"Payment Method", value:form.method, onChange:f("method"), options:PAYMENT_METHODS }),
      React.createElement('div', { style:{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:8 } },
        React.createElement(Inp, { label:"Amount", value:form.amount, onChange:f("amount"), type:"number", placeholder:"0" }),
        React.createElement(Sel, { label:"Currency", value:form.currency, onChange:f("currency"), options:Object.keys(CURRENCIES) })
      ),
      React.createElement(Sel, { label:"Status", value:form.status, onChange:f("status"), options:["Pending","Paid"] }),
      React.createElement(Inp, { label:"Date", value:form.date, onChange:f("date"), type:"date" }),
      React.createElement(Inp, { label:"Note", value:form.note, onChange:f("note"), placeholder:"e.g. May commission" }),
      React.createElement(Btn, { label:"Add Payout ✓", color:"#c084fc", onClick:addPayout, full:true })
    )
  );
}

function ShopifyScreen() {
  const [connected,setConnected]=useState(false);
  const [store,setStore]=useState(""); const [key,setKey]=useState(""); const [busy,setBusy]=useState(false);
  const [log,setLog]=useState([]);
  const connect=()=>{ if(!store||!key)return; setBusy(true); setTimeout(()=>{ setConnected(true); setBusy(false); setLog([{msg:`✅ Connected to ${store}.myshopify.com`,t:"now"},{msg:"📦 Synced 4 products",t:"now"},{msg:"🔄 Fetched 12 orders",t:"now"},{msg:"💰 Revenue synced: ₹1,24,500",t:"now"}]); },2000); };
  const sync=()=>{ setBusy(true); setTimeout(()=>{ setBusy(false); setLog(l=>[{msg:"🔄 Manual sync — 3 new orders found",t:"now"},...l]); },1500); };
  const webhooks=["order/created","order/fulfilled","product/update","inventory_level/update","refunds/create"];

  return React.createElement('div', { style:{ padding:"0 16px 120px" } },
    React.createElement('div', { style:{ padding:"20px 0 14px" } },
      React.createElement('div', { style:{ color:"#fff", fontSize:22, fontWeight:900, fontFamily:"'Syne',sans-serif" } }, "Shopify Integration"),
      React.createElement('div', { style:{ color:"#555", fontSize:12 } }, "Connect · Sync · Automate")
    ),
    !connected
      ? React.createElement('div', { style:{ background:"#0c0d11", border:"1px solid #1c1e28", borderRadius:20, padding:"22px" } },
          React.createElement('div', { style:{ display:"flex", alignItems:"center", gap:12, marginBottom:20 } },
            React.createElement('div', { style:{ width:48, height:48, background:"#96BF48", borderRadius:14, display:"flex", alignItems:"center", justifyContent:"center", fontSize:24 } }, "🛍️"),
            React.createElement('div', null,
              React.createElement('div', { style:{ color:"#fff", fontWeight:800, fontSize:16, fontFamily:"'Syne',sans-serif" } }, "Connect Shopify Store"),
              React.createElement('div', { style:{ color:"#555", fontSize:12 } }, "Auto-sync orders, products & inventory")
            )
          ),
          React.createElement(Inp, { label:"Store Name", value:store, onChange:setStore, placeholder:"yourstore (no .myshopify.com)" }),
          React.createElement(Inp, { label:"Admin API Key", value:key, onChange:setKey, placeholder:"shppa_xxxxxxxxxxxx" }),
          React.createElement('div', { style:{ background:"#0a0b0f", borderRadius:12, padding:"12px", marginBottom:14 } },
            React.createElement('div', { style:{ color:"#555", fontSize:11, fontWeight:700, marginBottom:8 } }, "Will set up webhooks for:"),
            ...webhooks.map((w,i)=>React.createElement('div', { key:i, style:{ color:"#444", fontSize:11, marginBottom:4 } }, `• ${w}`))
          ),
          React.createElement(Btn, { label:busy?"Connecting...":"Connect Shopify →", onClick:connect, full:true, color:"#96BF48" })
        )
      : React.createElement('div', null,
          React.createElement('div', { style:{ background:"linear-gradient(135deg,#071a07,#07150a)", border:"1px solid #0f2a0f", borderRadius:18, padding:"14px", marginBottom:14, display:"flex", justifyContent:"space-between", alignItems:"center" } },
            React.createElement('div', null,
              React.createElement('div', { style:{ color:"#34d37a", fontWeight:800, fontSize:14 } }, `✓ ${store}.myshopify.com`),
              React.createElement('div', { style:{ color:"#555", fontSize:12 } }, "Connected · Last sync: just now")
            ),
            React.createElement(Btn, { label:busy?"Syncing...":"↻ Sync", onClick:sync, small:true })
          ),
          React.createElement('div', { style:{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:10, marginBottom:14 } },
            [["Shopify Revenue","₹1,24,500","#34d37a"],["Orders Synced","12","#38bdf8"],["Products Live","4","#c084fc"],["Abandoned","7","#f59e0b"]].map(([l,v,c],i)=>
              React.createElement('div', { key:i, style:{ background:"#0c0d11", border:"1px solid #1c1e28", borderRadius:14, padding:"13px" } },
                React.createElement('div', { style:{ color:c, fontWeight:800, fontSize:16, fontFamily:"'Syne',sans-serif" } }, v),
                React.createElement('div', { style:{ color:"#555", fontSize:11, marginTop:3 } }, l)
              )
            )
          ),
          React.createElement('div', { style:{ color:"#555", fontSize:10, fontWeight:700, textTransform:"uppercase", letterSpacing:1, marginBottom:10 } }, "Sync Log"),
          ...log.map((l,i)=>React.createElement('div', { key:i, style:{ background:"#0c0d11", border:"1px solid #1c1e28", borderRadius:12, padding:"10px 14px", marginBottom:8, display:"flex", justifyContent:"space-between" } },
            React.createElement('div', { style:{ color:"#888", fontSize:12 } }, l.msg),
            React.createElement('div', { style:{ color:"#333", fontSize:10 } }, l.t)
          )),
          React.createElement('div', { style:{ background:"#0c0d11", border:"1px solid #1c1e28", borderRadius:14, padding:"14px", marginTop:4 } },
            React.createElement('div', { style:{ color:"#fff", fontWeight:700, fontSize:13, marginBottom:10 } }, "Active Webhooks"),
            ...webhooks.map((w,i)=>React.createElement('div', { key:i, style:{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:8 } },
              React.createElement('div', { style:{ color:"#555", fontSize:11, fontFamily:"'DM Mono',monospace" } }, w),
              React.createElement(Tag, { label:"Active", color:"#34d37a" })
            ))
          )
        )
  );
}

function DevicesScreen({ devices, setDevices, user }) {
  const [showTask,setShowTask]=useState(null); const [taskInput,setTaskInput]=useState("");
  const toggle=id=>setDevices(d=>d.map(x=>x.id===id?{...x,trusted:!x.trusted}:x));
  const remove=id=>setDevices(d=>d.filter(x=>x.id!==id));
  const addTask=id=>{ if(!taskInput.trim())return; setDevices(d=>d.map(x=>x.id===id?{...x,tasks:[...x.tasks,taskInput.trim()]}:x)); setTaskInput(""); setShowTask(null); };
  const rmTask=(did,ti)=>setDevices(d=>d.map(x=>x.id===did?{...x,tasks:x.tasks.filter((_,i)=>i!==ti)}:x));

  return React.createElement('div', { style:{ padding:"0 16px 120px" } },
    React.createElement('div', { style:{ padding:"20px 0 14px" } },
      React.createElement('div', { style:{ color:"#fff", fontSize:22, fontWeight:900, fontFamily:"'Syne',sans-serif" } }, "Device Manager"),
      React.createElement('div', { style:{ color:"#555", fontSize:12 } }, user?.email||"admin@dropshippro.in")
    ),
    React.createElement('div', { style:{ background:"linear-gradient(135deg,#07100e,#060c14)", border:"1px solid #0d2018", borderRadius:18, padding:"14px", marginBottom:16, display:"flex", gap:16 } },
      React.createElement('div', { style:{ textAlign:"center" } },
        React.createElement('div', { style:{ color:"#34d37a", fontWeight:900, fontSize:24, fontFamily:"'Syne',sans-serif" } }, devices.filter(d=>d.online).length),
        React.createElement('div', { style:{ color:"#444", fontSize:10 } }, "Online")
      ),
      React.createElement('div', { style:{ width:1, background:"#1a2a20" } }),
      React.createElement('div', { style:{ textAlign:"center" } },
        React.createElement('div', { style:{ color:"#555", fontWeight:900, fontSize:24, fontFamily:"'Syne',sans-serif" } }, devices.filter(d=>!d.online).length),
        React.createElement('div', { style:{ color:"#444", fontSize:10 } }, "Offline")
      ),
      React.createElement('div', { style:{ width:1, background:"#1a2a20" } }),
      React.createElement('div', { style:{ flex:1 } },
        React.createElement('div', { style:{ color:"#38bdf8", fontSize:12, fontWeight:700 } }, "Multi-device login"),
        React.createElement('div', { style:{ color:"#444", fontSize:10 } }, "iOS · Android · Windows · macOS · iPad")
      )
    ),
    ...devices.map(d=>
      React.createElement('div', { key:d.id, style:{ background:"#0c0d11", border:`1px solid ${d.online?"#0f2a1a":"#1c1e28"}`, borderRadius:18, padding:"14px", marginBottom:12 } },
        React.createElement('div', { style:{ display:"flex", gap:12, alignItems:"flex-start" } },
          React.createElement('div', { style:{ width:44, height:44, background:"#141620", borderRadius:13, display:"flex", alignItems:"center", justifyContent:"center", fontSize:22, position:"relative", flexShrink:0 } },
            d.icon,
            React.createElement('div', { className:d.online?"pulse":"", style:{ position:"absolute", bottom:0, right:0, width:11, height:11, borderRadius:"50%", background:d.online?"#34d37a":"#444", border:"2px solid #0c0d11" } })
          ),
          React.createElement('div', { style:{ flex:1 } },
            React.createElement('div', { style:{ display:"flex", justifyContent:"space-between", alignItems:"center" } },
              React.createElement('div', { style:{ color:"#fff", fontWeight:700, fontSize:14 } }, d.type),
              React.createElement(Tag, { label:d.online?"Online":"Offline", color:d.online?"#34d37a":"#555" })
            ),
            React.createElement('div', { style:{ color:"#555", fontSize:11, marginTop:2 } }, `${d.os} · ${d.location}`),
            React.createElement('div', { style:{ color:"#333", fontSize:10, marginTop:2 } }, `Last seen: ${d.lastSeen}`)
          )
        ),
        d.tasks.length>0 && React.createElement('div', { style:{ marginTop:12, background:"#0a0b0f", borderRadius:11, padding:"10px 12px" } },
          React.createElement('div', { style:{ color:"#555", fontSize:10, fontWeight:700, textTransform:"uppercase", marginBottom:7 } }, "Assigned Tasks"),
          ...d.tasks.map((t,ti)=>React.createElement('div', { key:ti, style:{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:5 } },
            React.createElement('div', { style:{ color:"#888", fontSize:12 } }, `• ${t}`),
            React.createElement('button', { onClick:()=>rmTask(d.id,ti), style:{ background:"none", border:"none", color:"#f87171", cursor:"pointer", fontSize:13 } }, "✕")
          ))
        ),
        React.createElement('div', { style:{ display:"flex", gap:8, marginTop:12 } },
          React.createElement('button', { onClick:()=>setShowTask(d.id), style:{ flex:1, background:"#141620", border:"1px solid #1c1e28", color:"#38bdf8", borderRadius:10, padding:"8px", fontSize:11, fontWeight:700, cursor:"pointer" } }, "+ Task"),
          React.createElement('button', { onClick:()=>toggle(d.id), style:{ flex:1, background:"#141620", border:"1px solid #1c1e28", color:d.trusted?"#34d37a":"#f59e0b", borderRadius:10, padding:"8px", fontSize:11, fontWeight:700, cursor:"pointer" } }, d.trusted?"✓ Trusted":"⚠ Untrusted"),
          React.createElement('button', { onClick:()=>remove(d.id), style:{ background:"#1a0808", border:"1px solid #2a1010", color:"#f87171", borderRadius:10, padding:"8px 12px", fontSize:11, fontWeight:700, cursor:"pointer" } }, "Remove")
        )
      )
    ),
    showTask && React.createElement(Modal, { title:"Assign Task", onClose:()=>setShowTask(null) },
      React.createElement('div', { style:{ color:"#555", fontSize:12, marginBottom:12 } }, `Adding to: `, React.createElement('b', { style:{ color:"#fff" } }, devices.find(d=>d.id===showTask)?.type)),
      React.createElement(Inp, { label:"Task", value:taskInput, onChange:setTaskInput, placeholder:"e.g. Update inventory counts" }),
      React.createElement(Btn, { label:"Assign ✓", onClick:()=>addTask(showTask), full:true })
    )
  );
}

function SettingsScreen({ currency, setCurrency, user, onLogout }) {
  const rates=[{c:"INR",l:"Indian Rupee",f:"🇮🇳"},{c:"USD",l:"US Dollar",f:"🇺🇸"},{c:"GBP",l:"British Pound",f:"🇬🇧"},{c:"EUR",l:"Euro",f:"🇪🇺"},{c:"AED",l:"UAE Dirham",f:"🇦🇪"},{c:"SGD",l:"Singapore Dollar",f:"🇸🇬"},{c:"CAD",l:"Canadian Dollar",f:"🇨🇦"},{c:"AUD",l:"Australian Dollar",f:"🇦🇺"}];
  return React.createElement('div', { style:{ padding:"0 16px 120px" } },
    React.createElement('div', { style:{ padding:"20px 0 14px" } },
      React.createElement('div', { style:{ color:"#fff", fontSize:22, fontWeight:900, fontFamily:"'Syne',sans-serif" } }, "Settings"),
      React.createElement('div', { style:{ color:"#555", fontSize:12 } }, "Currency · Account · Preferences")
    ),
    React.createElement('div', { style:{ background:"#0c0d11", border:"1px solid #1c1e28", borderRadius:18, padding:"16px", marginBottom:16 } },
      React.createElement('div', { style:{ display:"flex", gap:12, alignItems:"center", marginBottom:14 } },
        React.createElement('div', { style:{ width:46, height:46, borderRadius:14, background:"linear-gradient(135deg,#34d37a,#38bdf8)", display:"flex", alignItems:"center", justifyContent:"center", fontWeight:900, fontSize:18, color:"#000" } }, (user?.name||"A").charAt(0)),
        React.createElement('div', null,
          React.createElement('div', { style:{ color:"#fff", fontWeight:700, fontSize:15 } }, user?.name||"Admin"),
          React.createElement('div', { style:{ color:"#555", fontSize:12 } }, user?.email||"admin@dropshippro.in"),
          React.createElement(Tag, { label:"Pro Plan", color:"#c084fc" })
        )
      ),
      React.createElement('button', { onClick:onLogout, style:{ width:"100%", background:"#1a0808", border:"1px solid #2a1010", color:"#f87171", borderRadius:12, padding:"10px", fontWeight:700, fontSize:13, cursor:"pointer" } }, "Sign Out")
    ),
    React.createElement('div', { style:{ color:"#555", fontSize:10, fontWeight:700, textTransform:"uppercase", letterSpacing:1, marginBottom:10 } }, "🌍 Display Currency"),
    React.createElement('div', { style:{ background:"#0c0d11", border:"1px solid #1c1e28", borderRadius:18, overflow:"hidden", marginBottom:16 } },
      ...rates.map((r,i)=>
        React.createElement('button', { key:r.c, onClick:()=>setCurrency(r.c), style:{ width:"100%", background:currency===r.c?"#071510":"transparent", border:"none", borderBottom:i<rates.length-1?"1px solid #1c1e28":"none", padding:"13px 16px", cursor:"pointer", display:"flex", justifyContent:"space-between", alignItems:"center" } },
          React.createElement('div', { style:{ display:"flex", gap:12, alignItems:"center" } },
            React.createElement('span', { style:{ fontSize:20 } }, r.f),
            React.createElement('div', null,
              React.createElement('div', { style:{ color:"#fff", fontWeight:600, fontSize:13, textAlign:"left" } }, `${r.c} — ${r.l}`),
              React.createElement('div', { style:{ color:"#444", fontSize:10, textAlign:"left" } }, `1 INR = ${(1/(FX[r.c]||1)).toFixed(4)} ${r.c}`)
            )
          ),
          React.createElement('div', { style:{ display:"flex", gap:8, alignItems:"center" } },
            React.createElement('div', { style:{ color:"#888", fontSize:16, fontFamily:"'Syne',sans-serif", fontWeight:700 } }, CURRENCIES[r.c]),
            currency===r.c && React.createElement('div', { style:{ width:16, height:16, borderRadius:"50%", background:"#34d37a", display:"flex", alignItems:"center", justifyContent:"center", fontSize:9 } }, "✓")
          )
        )
      )
    )
  );
}

// ══════════════════════════════════════════════════════════════════════════════
// LOGIN
// ══════════════════════════════════════════════════════════════════════════════
function LoginScreen({ onLogin }) {
  const [email,setEmail]=useState(""); const [pass,setPass]=useState(""); const [err,setErr]=useState("");
  const handle=()=>{ if(!email.includes("@")){setErr("Enter a valid email");return;} if(pass.length<4){setErr("Password too short");return;} onLogin({ email, name:email.split("@")[0].replace(/\./g," ").replace(/\b\w/g,c=>c.toUpperCase()) }); };
  return React.createElement('div', { style:{ minHeight:"100vh", display:"flex", justifyContent:"center", alignItems:"center", padding:"20px", background:"#050507" } },
    React.createElement('div', { style:{ width:"100%", maxWidth:400, background:"#0a0b0f", border:"1px solid #141620", borderRadius:28, padding:"36px 24px 32px", boxShadow:"0 40px 120px rgba(0,0,0,0.8)" } },
      React.createElement('div', { style:{ textAlign:"center", marginBottom:32 } },
        React.createElement('div', { style:{ width:60, height:60, background:"linear-gradient(135deg,#34d37a,#38bdf8)", borderRadius:18, display:"flex", alignItems:"center", justifyContent:"center", fontSize:28, margin:"0 auto 16px" } }, "⚡"),
        React.createElement('div', { style:{ color:"#fff", fontSize:28, fontWeight:900, fontFamily:"'Syne',sans-serif" } }, "DropShip Pro"),
        React.createElement('div', { style:{ color:"#444", fontSize:13, marginTop:6 } }, "Sign in to your business dashboard")
      ),
      React.createElement(Inp, { label:"Company Email", value:email, onChange:setEmail, type:"email", placeholder:"you@company.com" }),
      React.createElement(Inp, { label:"Password", value:pass, onChange:setPass, type:"password", placeholder:"••••••••" }),
      err && React.createElement('div', { style:{ color:"#f87171", fontSize:12, marginBottom:12, background:"#2a0808", padding:"8px 12px", borderRadius:10 } }, `⚠️ ${err}`),
      React.createElement(Btn, { label:"Sign In →", onClick:handle, full:true }),
      React.createElement('div', { style:{ textAlign:"center", marginTop:16, color:"#333", fontSize:11 } }, "Works on iOS · Android · Windows · macOS · iPad"),
      React.createElement('div', { style:{ display:"flex", justifyContent:"center", gap:16, marginTop:12, fontSize:22 } },
        ["📱","📱","💻","🖥️","📲"].map((i,x)=>React.createElement('span', { key:x, style:{ opacity:0.5 } }, i))
      )
    )
  );
}

// ══════════════════════════════════════════════════════════════════════════════
// MAIN APP
// ══════════════════════════════════════════════════════════════════════════════
const TABS=[{id:"dashboard",icon:"⬡",label:"Home"},{id:"analytics",icon:"📊",label:"Analytics"},{id:"sales",icon:"💸",label:"Sales"},{id:"payouts",icon:"💰",label:"Payouts"},{id:"more",icon:"⋯",label:"More"}];
const MORE_TABS=[{id:"shopify",icon:"🛍️",label:"Shopify"},{id:"devices",icon:"📱",label:"Devices"},{id:"settings",icon:"⚙️",label:"Settings"}];

function App() {
  const [loggedIn,setLoggedIn]=useState(false); const [user,setUser]=useState(null);
  const [tab,setTab]=useState("dashboard"); const [showMore,setShowMore]=useState(false);
  const [products,setProducts]=useState(initProducts);
  const [sales,setSales]=useState(initSales);
  const [affiliates,setAffiliates]=useState(initAffiliates);
  const [costs,setCosts]=useState(initCosts);
  const [payouts,setPayouts]=useState(initPayouts);
  const [devices,setDevices]=useState(initDevices);
  const [currency,setCurrency]=useState("INR");
  const login=u=>{setUser(u);setLoggedIn(true);};
  const logout=()=>{setLoggedIn(false);setUser(null);setTab("dashboard");};

  if(!loggedIn) return React.createElement(React.Fragment, null, React.createElement(GS), React.createElement(LoginScreen, { onLogin:login }));

  const props={products,setProducts,sales,setSales,affiliates,setAffiliates,costs,setCosts,payouts,setPayouts,devices,setDevices,currency,setCurrency,user};
  const screens={
    dashboard: React.createElement(DashboardScreen, props),
    analytics: React.createElement(AnalyticsScreen, props),
    sales: React.createElement(SalesScreen, props),
    payouts: React.createElement(PayoutsScreen, props),
    shopify: React.createElement(ShopifyScreen, props),
    devices: React.createElement(DevicesScreen, props),
    settings: React.createElement(SettingsScreen, {...props, onLogout:logout}),
  };

  return React.createElement('div', { style:{ minHeight:"100vh", background:"#050507", fontFamily:"'Plus Jakarta Sans',sans-serif" } },
    React.createElement(GS),
    React.createElement('div', { style:{ maxWidth:480, margin:"0 auto", minHeight:"100vh", background:"#0a0b0f", position:"relative" } },
      // Top bar
      React.createElement('div', { style:{ position:"sticky", top:0, zIndex:100, background:"rgba(10,11,15,0.97)", backdropFilter:"blur(20px)", borderBottom:"1px solid #0f1015", padding:"12px 18px", display:"flex", justifyContent:"space-between", alignItems:"center" } },
        React.createElement('div', { style:{ display:"flex", alignItems:"center", gap:9 } },
          React.createElement('div', { style:{ width:28, height:28, background:"linear-gradient(135deg,#34d37a,#38bdf8)", borderRadius:9, display:"flex", alignItems:"center", justifyContent:"center", fontSize:13 } }, "⚡"),
          React.createElement('span', { style:{ color:"#fff", fontWeight:900, fontSize:16, fontFamily:"'Syne',sans-serif" } }, "DropShip Pro"),
          React.createElement('span', { style:{ background:"#0d2e1a", color:"#34d37a", fontSize:8, fontWeight:700, borderRadius:6, padding:"2px 6px" } }, "PRO")
        ),
        React.createElement('div', { style:{ display:"flex", gap:10, alignItems:"center" } },
          React.createElement('div', { onClick:()=>{setTab("settings");setShowMore(false);}, style:{ background:"#0f1015", borderRadius:8, padding:"5px 10px", cursor:"pointer", color:currency==="INR"?"#34d37a":"#38bdf8", fontSize:12, fontWeight:700 } }, `${sym(currency)} ${currency}`)
        )
      ),
      // Content
      React.createElement('div', { className:"screen", key:tab, style:{ paddingBottom:80 } }, screens[tab]||screens["dashboard"]),
      // More tray
      showMore && React.createElement('div', { style:{ position:"fixed", bottom:66, left:"50%", transform:"translateX(-50%)", width:"100%", maxWidth:480, background:"#0c0d11", border:"1px solid #1c1e28", borderRadius:"20px 20px 0 0", padding:"16px 18px 8px", zIndex:200 } },
        React.createElement('div', { style:{ color:"#555", fontSize:10, fontWeight:700, textTransform:"uppercase", letterSpacing:1, marginBottom:12 } }, "More Sections"),
        React.createElement('div', { style:{ display:"flex", gap:10 } },
          ...MORE_TABS.map(t=>React.createElement('button', { key:t.id, onClick:()=>{setTab(t.id);setShowMore(false);}, style:{ flex:1, background:tab===t.id?"#0d2e1a":"#141620", border:tab===t.id?"1px solid #1a3a25":"1px solid #1c1e28", borderRadius:14, padding:"14px 8px", cursor:"pointer", display:"flex", flexDirection:"column", alignItems:"center", gap:5 } },
            React.createElement('span', { style:{ fontSize:22 } }, t.icon),
            React.createElement('span', { style:{ color:tab===t.id?"#34d37a":"#555", fontSize:10, fontWeight:700 } }, t.label)
          ))
        )
      ),
      // Bottom nav
      React.createElement('div', { style:{ position:"fixed", bottom:0, left:"50%", transform:"translateX(-50%)", width:"100%", maxWidth:480, background:"rgba(8,9,12,0.98)", backdropFilter:"blur(24px)", borderTop:"1px solid #0f1015", display:"flex", padding:"10px 0 20px", zIndex:100 } },
        ...TABS.map(n=>{
          const active=n.id==="more"?showMore:(tab===n.id&&!showMore);
          return React.createElement('button', { key:n.id, onClick:()=>{ if(n.id==="more"){setShowMore(x=>!x);}else{setTab(n.id);setShowMore(false);} }, style:{ flex:1, background:"none", border:"none", cursor:"pointer", display:"flex", flexDirection:"column", alignItems:"center", gap:3 } },
            React.createElement('div', { style:{ width:44, height:30, borderRadius:12, display:"flex", alignItems:"center", justifyContent:"center", fontSize:16, background:active?"#0d2e1a":"transparent" } }, n.icon),
            React.createElement('div', { style:{ fontSize:9, fontWeight:active?700:500, color:active?"#34d37a":"#363840" } }, n.label)
          );
        })
      )
    )
  );
}

const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(React.createElement(App));
