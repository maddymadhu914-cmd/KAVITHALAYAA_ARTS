/* KAVITHALAYAA ARTS DEMO
   Demo rates below are sample values only. Replace with confirmed shop rates.
   Browser localStorage is used for demonstration; not a live multi-device backend. */
const $ = (s, root=document) => root.querySelector(s);
const $$ = (s, root=document) => [...root.querySelectorAll(s)];
const STORE_KEY = "ka_demo_orders_v1";
const SHOP_WHATSAPP = "919000000000"; // REPLACE with shop WhatsApp number, country code included, no + sign.
const DEMO_PIN = "1234"; // Change before sharing the demo.

const rates = {
  document: { A4: { bw: 2, colour: 10 }, A3: { bw: 5, colour: 20 }, A5: { bw: 1, colour: 6 } },
  poster: { A4: { bw: 8, colour: 20 }, A3: { bw: 15, colour: 40 }, A5: { bw: 5, colour: 12 } },
  banner: { A4: { bw: 0, colour: 0 }, A3: { bw: 0, colour: 0 }, A5: { bw: 0, colour: 0 } }
};
const money = n => "₹ " + Number(n || 0).toFixed(2);
function readOrders(){ try{return JSON.parse(localStorage.getItem(STORE_KEY)||"[]")}catch{return []} }
function saveOrders(list){ localStorage.setItem(STORE_KEY, JSON.stringify(list)); }
function nextId(){ const y=new Date().getFullYear(); const seq=String(Date.now()).slice(-6); return `KA-${y}-${seq}`; }
function escapeHtml(value=""){return String(value).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));}
function toast(message){const el=$("#toast");el.textContent=message;el.classList.add("show");clearTimeout(toast.timer);toast.timer=setTimeout(()=>el.classList.remove("show"),3000);}
function estimate(service,size,colour,sides,qty){
  qty=Math.max(1,Number(qty)||1);
  if(service==="banner") return qty*80; // sample per sq.ft. placeholder
  const group=service==="poster"?"poster":"document";
  let unit=(rates[group][size]||rates[group].A4)[colour]||0;
  if(sides==="double") unit*=1.8;
  if(size==="A3" && group==="document" && colour==="bw") unit=5;
  return unit*qty;
}
function calcUpdate(){
  const total=estimate($("#calcService").value,$("#calcSize").value,$("#calcColour").value,$("#calcSides").value,$("#calcQty").value);
  $("#estimateValue").textContent=money(total);
  $("#orderEstimate").textContent=money(total);
  return total;
}
["calcService","calcSize","calcColour","calcSides","calcQty"].forEach(id=>$("#"+id).addEventListener("input",calcUpdate));
$("#qtyMinus").addEventListener("click",()=>{$("#calcQty").value=Math.max(1,Number($("#calcQty").value)-1);calcUpdate()});
$("#qtyPlus").addEventListener("click",()=>{$("#calcQty").value=Math.min(10000,Number($("#calcQty").value)+1);calcUpdate()});
$("#useEstimate").addEventListener("click",()=>{
  $("#orderService").value=$("#calcService").value==="document"?"Document Printing":$("#calcService").value==="poster"?"Poster / Photo Printing":"Banner & Flex";
  const form=$("#orderForm");
  form.elements.size.value=$("#calcSize").value;
  form.elements.colour.value=$("#calcColour").value==="bw"?"Black & White":"Colour";
  form.elements.sides.value=$("#calcSides").value==="double"?"Double side":"Single side";
  form.elements.quantity.value=$("#calcQty").value;
  $("#order").scrollIntoView({behavior:"smooth"});
});
function setWhatsAppLinks(){
  const text=encodeURIComponent("Hello Kavithalayaa Arts, I would like to enquire about a printing order.");
  ["whatsappEnquiry","contactWhatsapp"].forEach(id=>$("#"+id).href=`https://wa.me/${SHOP_WHATSAPP}?text=${text}`);
}
setWhatsAppLinks(); calcUpdate(); $("#year").textContent=new Date().getFullYear();

$("#orderFile").addEventListener("change",e=>{
  const file=e.target.files[0];
  if(file && file.size>8*1024*1024){toast("Please choose a file smaller than 8 MB.");e.target.value="";}
});
$("#orderForm").addEventListener("submit",e=>{
  e.preventDefault();
  const form=e.currentTarget, file=$("#orderFile").files[0];
  if(file && file.size>8*1024*1024){toast("File is too large. Maximum demo file size is 8 MB.");return;}
  const data=Object.fromEntries(new FormData(form).entries());
  const amount=estimate(
    data.service.includes("Banner")?"banner":data.service.includes("Poster")?"poster":"document",
    data.size==="Custom size"?"A4":data.size,
    data.colour==="Black & White"?"bw":"colour",
    data.sides==="Double side"?"double":"single",
    data.quantity
  );
  const order={
    id:nextId(),...data,source:"Website",status:"New",payment:"Payment Pending",
    amount,createdAt:new Date().toISOString(),
    fileName:file?file.name:"No file attached",
    fileNote:file?"File selected in this browser demo (not uploaded to a server).":""
  };
  const orders=readOrders();orders.unshift(order);saveOrders(orders);
  form.reset();$("#orderEstimate").textContent=money(0);
  toast(`Order saved in this demo. Your Order ID: ${order.id}`);
  const msg=encodeURIComponent(`New demo order ${order.id}\nName: ${order.name}\nService: ${order.service}\nAmount estimate: ${money(amount)}\nPlease confirm this order.`);
  window.open(`https://wa.me/${SHOP_WHATSAPP}?text=${msg}`,"_blank","noopener");
  $("#trackId").value=order.id;renderTracking(order.id);
  $("#track").scrollIntoView({behavior:"smooth"});
});

function renderTracking(id){
  const order=readOrders().find(o=>o.id.toLowerCase()===id.trim().toLowerCase());
  const box=$("#trackResult");
  if(!order){box.innerHTML='<span style="color:#b34b3c">No order found in this browser demo. Check the ID or ask the shop team.</span>';return;}
  const stages=["New","Confirmed","Printing","Ready for Pickup","Completed"];
  const current=stages.indexOf(order.status);
  box.innerHTML=`<div><b>${escapeHtml(order.id)}</b> · ${escapeHtml(order.service)}</div><p>Current status: <span class="status-pill">${escapeHtml(order.status)}</span></p><p>Customer: ${escapeHtml(order.name)} · Estimated: ${money(order.amount)}</p><div class="track-steps">${stages.map((s,i)=>`<span style="display:inline-block;margin:4px 5px 0 0;padding:5px 7px;border-radius:4px;background:${i<=current?"#EAF4FD":"#eef0ed"};color:${i<=current?"#62a7ea":"#89918d"}">${i+1}. ${s}</span>`).join("")}</div>`;
}
$("#trackForm").addEventListener("submit",e=>{e.preventDefault();renderTracking($("#trackId").value)});

const modal=$("#adminModal");
function openAdmin(){modal.classList.add("open");modal.setAttribute("aria-hidden","false");$("#adminPin").focus()}
function closeAdmin(){modal.classList.remove("open");modal.setAttribute("aria-hidden","true")}
$("#adminLaunch").addEventListener("click",openAdmin);
$$("[data-close-admin]").forEach(b=>b.addEventListener("click",closeAdmin));
modal.addEventListener("click",e=>{if(e.target===modal)closeAdmin()});
document.addEventListener("keydown",e=>{if(e.key==="Escape")closeAdmin()});
$("#loginForm").addEventListener("submit",e=>{
  e.preventDefault();
  if($("#adminPin").value!==DEMO_PIN){toast("Incorrect demo PIN.");return;}
  $("#adminLogin").classList.add("hidden");$("#adminContent").classList.remove("hidden");renderAdmin();
});
function renderAdmin(){
  const orders=readOrders();
  $("#statTotal").textContent=orders.length;
  $("#statPending").textContent=orders.filter(o=>["New","Payment Pending","Confirmed"].includes(o.status)).length;
  $("#statPrinting").textContent=orders.filter(o=>o.status==="Printing").length;
  $("#statCompleted").textContent=orders.filter(o=>o.status==="Completed").length;
  const q=$("#adminSearch").value.toLowerCase(), filter=$("#statusFilter").value;
  const filtered=orders.filter(o=>(filter==="all"||o.status===filter)&&[o.id,o.name,o.phone,o.service,o.source].join(" ").toLowerCase().includes(q));
  $("#ordersList").innerHTML=filtered.length?filtered.map(o=>`
    <article class="order-row">
      <div><strong>${escapeHtml(o.id)}</strong><small>${escapeHtml(o.createdAt?.slice(0,10)||"") } · ${escapeHtml(o.source)}</small></div>
      <div><strong>${escapeHtml(o.name)}</strong><small>${escapeHtml(o.phone)} · ${escapeHtml(o.service)}</small></div>
      <div><strong>${money(o.amount)}</strong><small>${escapeHtml(o.quantity)} copies · ${escapeHtml(o.fileName||"No file")}</small></div>
      <div><select data-status="${escapeHtml(o.id)}">${["New","Payment Pending","Confirmed","Printing","Ready for Pickup","Completed","Cancelled"].map(s=>`<option ${o.status===s?"selected":""}>${s}</option>`).join("")}</select>
      <select data-payment="${escapeHtml(o.id)}">${["Payment Pending","Paid","Partially Paid","Refunded"].map(s=>`<option ${o.payment===s?"selected":""}>${s}</option>`).join("")}</select>
      <div class="order-actions"><button data-invoice="${escapeHtml(o.id)}">Invoice</button><button data-notify="${escapeHtml(o.id)}">WhatsApp</button></div></div>
    </article>`).join(""):'<div class="empty-state">No orders yet. Submit a customer order or add a WhatsApp order.</div>';
  $$("[data-status]",$("#ordersList")).forEach(el=>el.addEventListener("change",()=>updateOrder(el.dataset.status,{status:el.value})));
  $$("[data-payment]",$("#ordersList")).forEach(el=>el.addEventListener("change",()=>updateOrder(el.dataset.payment,{payment:el.value})));
  $$("[data-invoice]",$("#ordersList")).forEach(el=>el.addEventListener("click",()=>printInvoice(el.dataset.invoice)));
  $$("[data-notify]",$("#ordersList")).forEach(el=>el.addEventListener("click",()=>notifyCustomer(el.dataset.notify)));
}
function updateOrder(id,patch){const list=readOrders();const o=list.find(x=>x.id===id);if(o){Object.assign(o,patch);saveOrders(list);renderAdmin();toast("Order updated.");}}
$("#adminSearch").addEventListener("input",renderAdmin);$("#statusFilter").addEventListener("change",renderAdmin);

$("#addManualOrder").addEventListener("click",()=>{
  const name=prompt("Customer name for WhatsApp order:");if(!name)return;
  const phone=prompt("Customer mobile number:")||"";
  const service=prompt("Service (e.g. Document Printing):","Document Printing")||"Document Printing";
  const qty=Math.max(1,Number(prompt("Quantity / copies:","1"))||1);
  const amount=Math.max(0,Number(prompt("Estimated amount in ₹:","0"))||0);
  const order={id:nextId(),name,phone,service,quantity:qty,amount,source:"WhatsApp (manual)",status:"New",payment:"Payment Pending",createdAt:new Date().toISOString(),fileName:"Receive file on WhatsApp",notes:"Entered manually by shop staff."};
  const list=readOrders();list.unshift(order);saveOrders(list);renderAdmin();toast(`Manual WhatsApp order added: ${order.id}`);
});
$("#exportCsv").addEventListener("click",()=>{
  const rows=readOrders();if(!rows.length){toast("No orders to export.");return;}
  const cols=["id","createdAt","source","name","phone","service","size","colour","sides","quantity","fulfilment","fileName","amount","status","payment","notes"];
  const csv=[cols.join(","),...rows.map(o=>cols.map(k=>`"${String(o[k]??"").replace(/"/g,'""')}"`).join(","))].join("\n");
  const blob=new Blob([csv],{type:"text/csv;charset=utf-8"}),url=URL.createObjectURL(blob),a=document.createElement("a");a.href=url;a.download="kavithalayaa-demo-orders.csv";a.click();URL.revokeObjectURL(url);
});
function printInvoice(id){
  const o=readOrders().find(x=>x.id===id);if(!o)return;
  const w=window.open("","_blank","width=700,height=800");if(!w){toast("Allow pop-ups to print the invoice.");return;}
  w.document.write(`<!doctype html><html><head><title>Invoice ${escapeHtml(o.id)}</title><style>body{font:14px Arial;padding:40px;color:#18233f}h1{color:#0c1b48}hr{border:0;border-top:1px solid #ddd;margin:25px 0}.total{font-size:24px;font-weight:bold}small{color:#666}</style></head><body><h1>Kavithalayaa Arts</h1><small>DEMO ESTIMATE / ORDER RECEIPT</small><hr><h2>Order ${escapeHtml(o.id)}</h2><p><b>Customer:</b> ${escapeHtml(o.name)}<br><b>Mobile:</b> ${escapeHtml(o.phone)}<br><b>Date:</b> ${escapeHtml(o.createdAt.slice(0,10))}</p><hr><p><b>Service:</b> ${escapeHtml(o.service)}<br><b>Size:</b> ${escapeHtml(o.size||"—")}<br><b>Colour:</b> ${escapeHtml(o.colour||"—")}<br><b>Quantity:</b> ${escapeHtml(o.quantity)}</p><hr><p class="total">Estimated total: ${money(o.amount)}</p><p>Payment status: ${escapeHtml(o.payment)}<br>Order status: ${escapeHtml(o.status)}</p><small>Demo only. Final amount and tax, if applicable, must be confirmed by the shop.</small><script>window.onload=()=>window.print()<\/script></body></html>`);
  w.document.close();
}
function notifyCustomer(id){
  const o=readOrders().find(x=>x.id===id);if(!o)return;
  const msg=encodeURIComponent(`Hello ${o.name}, update for your Kavithalayaa Arts order ${o.id}: ${o.status}. Payment: ${o.payment}. Estimated amount: ${money(o.amount)}. Please contact the shop for confirmation.`);
  window.open(`https://wa.me/${String(o.phone||"").replace(/\D/g,"")}?text=${msg}`,"_blank","noopener");
}

const observer=new IntersectionObserver(entries=>entries.forEach(entry=>{if(entry.isIntersecting){entry.target.classList.add("visible");observer.unobserve(entry.target)}}),{threshold:.12});
$$(".reveal").forEach(el=>observer.observe(el));
$("#menuToggle").addEventListener("click",()=>$("#mainNav").classList.toggle("open"));
$$('#mainNav a').forEach(a=>a.addEventListener("click",()=>$("#mainNav").classList.remove("open")));
$$("[data-open-track]").forEach(b=>b.addEventListener("click",()=>{$("#track").scrollIntoView({behavior:"smooth"});$("#mainNav").classList.remove("open");$("#trackId").focus({preventScroll:true})}));
$$("[data-service]").forEach(a=>a.addEventListener("click",()=>{const v=a.dataset.service;const select=$("#orderService");if([...select.options].some(o=>o.value===v))select.value=v;}));
