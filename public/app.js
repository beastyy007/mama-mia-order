let c=JSON.parse(localStorage.getItem('m_cart'))||[],t=localStorage.getItem('m_tbl')||null;
document.addEventListener('DOMContentLoaded',()=>{init();updCart();setupBtns();});
function init(){
const p=new URLSearchParams(window.location.search).get('table');
if(p&&p>=1&&p<=6){t=p;localStorage.setItem('m_tbl',t);}
updTbl();if(!t)openTbl();
}
function setupBtns(){
const cont=document.getElementById('table-buttons');if(!cont)return;
let h='';
for(let i=1;i<=6;i++){
  h+=`<button onclick="setTbl(${i})" class="py-3 rounded-xl border font-bold text-base ${t==i?'bg-amber-600 text-white':'bg-stone-50'}">Table ${i}</button>`;
}
h+=`<button onclick="setTbl('Pickup / Self-Service')" class="col-span-3 py-3 rounded-xl border font-bold text-base ${t==='Pickup / Self-Service'?'bg-amber-600 text-white':'bg-emerald-50 text-emerald-800 border-emerald-300'}">🛍️ Pickup / Self-Service</button>`;
cont.innerHTML=h;
}
window.setTbl=n=>{t=n;localStorage.setItem('m_tbl',n);updTbl();setupBtns();setTimeout(closeTbl,300);};
function updTbl(){
  const e=document.getElementById('current-table-text');
  if(e){
    if(t==='Pickup / Self-Service'||t==='Pickup'){
      e.textContent='Pickup / Self-Service';
    } else {
      e.textContent=t?`Table #${t}`:`Select Table`;
    }
  }
}
window.openTbl=()=>document.getElementById('table-modal')?.classList.remove('hidden');
window.openTableModal=window.openTbl;
window.closeTbl=()=>{if(!t){alert('Select table!');return;}document.getElementById('table-modal')?.classList.add('hidden');}

window.upd=(n,d)=>{const i=c.findIndex(x=>x.name==n);if(i!=-1){c[i].qty+=d;if(c[i].qty<=0)c.splice(i,1);}save();};
function save(){localStorage.setItem('m_cart',JSON.stringify(c));updCart();}

function updCart(){
const tQty=c.reduce((s,x)=>s+x.qty,0),sub=c.reduce((s,x)=>s+(x.price*x.qty),0),tax=0,g=sub;
document.getElementById('cart-count-badge').textContent=tQty;document.getElementById('cart-bar-total').textContent=`₹${g}`;
document.getElementById('cart-bar').classList.toggle('translate-y-full',tQty===0);
document.getElementById('cart-subtotal').textContent=`₹${sub}`;
const taxEl=document.getElementById('cart-tax');if(taxEl)taxEl.textContent=`₹${tax}`;
document.getElementById('cart-grand-total').textContent=`₹${g}`;
const cont=document.getElementById('cart-items-container');if(!cont)return;
if(c.length===0){cont.innerHTML=`<p class="text-center">Empty</p>`;return;}
let h='';c.forEach(i=>{const sn=i.name.replace(/'/g,"\\'");h+=`<div class="flex justify-between items-center bg-stone-50 p-2 rounded">${i.name} (${i.qty}) <button onclick="upd('${sn}',-1)" class="px-2 bg-stone-200">-</button></div>`;});cont.innerHTML=h;
}
window.toggleCartDrawer = function() {
    const drawer = document.getElementById('cart-drawer');
    if (drawer) {
        drawer.classList.toggle('hidden');
    }
};

window.placeOrder = async function(type) {
    if (!t) { alert('Please select a table number first!'); openTbl(); return; }
    if (c.length === 0) { alert('Your cart is empty!'); return; }

    const name = document.getElementById('cust-name')?.value.trim();
    const phone = document.getElementById('cust-phone')?.value.trim();
    const notes = document.getElementById('cust-notes')?.value.trim() || '';

    if (!name) {
        alert('Please enter your name to place the order.');
        document.getElementById('cust-name')?.focus();
        return;
    }
    if (!phone || phone.length < 10) {
        alert('Please enter a valid 10-digit phone number.');
        document.getElementById('cust-phone')?.focus();
        return;
    }
    const sub = c.reduce((s, x) => s + (x.price * x.qty), 0);
    const tax = 0;
    const total = sub;

    const orderData = {
        table: t,
        customerName: name,
        customerPhone: phone,
        notes,
        items: c,
        subtotal: sub,
        tax,
        total,
        timestamp: new Date().toISOString()
    };

    if (type === 'whatsapp') {
        const isPickup = String(t).toLowerCase().includes('pickup') || String(t).toLowerCase().includes('self');
        let msg = `*🍕 New Order - Mama Mia Artisan Kitchen*%0A`;
        if (isPickup) {
            msg += `🛍️ *Order Type:* Pickup / Self-Service%0A`;
        } else {
            msg += `📍 *Table:* #${t}%0A`;
        }
        msg += `👤 *Customer:* ${name} ${phone ? '(' + phone + ')' : ''}%0A`;
        if (notes) msg += `📝 *Notes:* ${notes}%0A`;
        msg += `-------------------%0A`;
        c.forEach(i => { msg += `• ${i.name} x${i.qty} = ₹${i.price * i.qty}%0A`; });
        msg += `-------------------%0A`;
        msg += `*Grand Total:* ₹${total}%0A`;
        msg += `_Sent via QR Ordering_`;
        window.open(`https://wa.me/918799106267?text=${msg}`, '_blank');
        return;
    }

    try {
        const res = await fetch('/order', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(orderData)
        });
        const result = await res.json();
        if (res.ok) {
            toggleCartDrawer();
            const modal = document.getElementById('success-modal');
            const msgEl = document.getElementById('success-message');
            const idEl = document.getElementById('success-order-id');
            const isPickup = String(t).toLowerCase().includes('pickup') || String(t).toLowerCase().includes('self');
            if (msgEl) msgEl.textContent = isPickup ? `Order sent for Pickup / Self-Service!` : `Order sent for Table #${t}!`;
            if (idEl) idEl.textContent = `Order ID: #${result.order?.id || 'N/A'}`;
            if (modal) modal.classList.remove('hidden');
            c = [];
            localStorage.removeItem('m_cart');
            updCart();
        } else {
            alert('Failed to place order: ' + (result.message || 'Server error'));
        }
    } catch (e) {
        console.error(e);
        alert('Network error while placing order.');
    }
};

window.closeSuccessModal = function() {
    const modal = document.getElementById('success-modal');
    if (modal) modal.classList.add('hidden');
};
