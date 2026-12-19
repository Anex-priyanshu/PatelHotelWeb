/* Floor-map labels are presentation only. Orders use the original table IDs. */
const floorManager = (() => {
  const byId = id => document.getElementById(id);
  const money = new Intl.NumberFormat('en-IN', {style:'currency', currency:'INR', maximumFractionDigits:2});
  let selected = null;
  let zoom = 100;
  function present(entry) {
    selected = entry;
    byId('floorTableName').textContent = entry.label;
    byId('floorOrderRef').textContent = entry.orderRef || 'No active order';
    byId('floorOrderHall').textContent = /^AC\d+$/.test(entry.id || '') ? 'AC Dining' : /^T-/.test(entry.id || '') ? 'Non-AC Dining' : '';
    byId('floorStatus').textContent = entry.status;
    byId('floorTotal').textContent = money.format(entry.total);
    byId('floorSubtotal').textContent = money.format(entry.items.reduce((sum,i)=>sum+i.price*i.qty,0));
    byId('floorTax').textContent = money.format(entry.tax || 0);
    byId('floorItemsHeading').textContent = 'Items ('+entry.items.length+')';
    const rows = entry.items.map(item => {
      const li = document.createElement('li');
      li.textContent = item.name + ' × ' + item.qty + ' · ' + money.format(item.price * item.qty);
      return li;
    });
    byId('floorItems').replaceChildren(...(rows.length ? rows : ['No active order']));
    document.querySelectorAll('[data-floor=bill],[data-floor=edit],[data-floor=print],[data-floor=clear]').forEach(button => {
      button.title = rows.length ? '' : button.dataset.floor === 'clear' ? 'This table is already available' : 'Add an item to start an order';
    });
  }
  function table(t, state, items, total, order) {
    const label = /^AC\d+$/i.test(t.id) ? 'AC-' + t.id.slice(2).padStart(2,'0') : /^T-\d+$/i.test(t.id) ? t.id : t.label;
    const active = state !== 'empty';
    const entry = {id:t.id,label,orderRef:active ? String(order.orderNumber || order.orderId || "Dine-in order") : "No active order",status:active ? getStatusLabel(state) : 'Available',items:active ? items : [],total:active ? total : 0};
    const card = document.createElement('button');
    entry.tax = active ? (Number(order.cgst)||0)+(Number(order.sgst)||0) : 0;
    card.type = 'button';
    card.className = 'admin-table-card floor-seat' + (active ? ' has-order' : '');
    card.dataset.tableId = t.id;
    card.dataset.state = state;
    const chairs = document.createElement('i');
    chairs.className = 'seat-chairs';
    chairs.setAttribute('aria-hidden','true');
    const holder = document.createElement('div');
    holder.className = 'seat-holder';
    holder.append(chairs,card);
    const name = document.createElement('strong');
    name.textContent = label;
    const status = document.createElement('span');
    status.textContent = entry.status;
    card.append(name,status);
    if (active) {
      const amount = document.createElement('span');
      amount.textContent = money.format(total);
      card.append(amount);
    }
    const current = !selected || selected.id === t.id;
    card.setAttribute('aria-pressed', String(current));
    if (current) present(entry);
    card.onclick = () => {
      document.querySelectorAll('.floor-seat[aria-pressed=true]').forEach(el => el.setAttribute('aria-pressed','false'));
      card.setAttribute('aria-pressed','true');
      present(entry);
    };
    return holder;
  }
  function setTheme(dark) {
    document.documentElement.dataset.floorTheme = dark ? 'dark' : 'white';
    const button = document.querySelector('.floor-theme');
    if (button) {
      button.setAttribute('aria-pressed', String(dark));
    }
  }
  function toggleTheme(event) {
    const segment=event?.target.closest('span');
    const dark=segment ? segment===event.currentTarget.firstElementChild : document.documentElement.dataset.floorTheme !== 'dark';
    setTheme(dark);
    try { localStorage.setItem('hotel_floor_theme',dark?'dark':'white'); } catch {}
  }
  function checkSelection() {
    const rooms=byId('dynamicDiningSectionsContainer');
    const ac=byId('acTablesAdmin')?.childElementCount || 0;
    const regular=byId('nonacTablesAdmin')?.childElementCount || 0;
    const all=rooms.querySelectorAll('.floor-seat').length;
    const occupied=rooms.querySelectorAll('.has-order').length;
    const billing=rooms.querySelectorAll('[data-state="billing"]').length;
    const reserved=rooms.querySelectorAll('[data-state="reserved"]').length;
    byId('floorBilled').textContent='Billing ('+billing+')';
    byId('floorReserved').textContent='Reserved ('+reserved+')';
    rooms.classList.toggle('architectural',rooms.children.length===2 && ac<=10 && regular<=10 && currentTableHallFilter==='all');
    byId('floorAvailable').textContent='Available ('+(all-occupied)+')';
    byId('floorOccupied').textContent='Occupied ('+(occupied-billing-reserved)+')';
    document.querySelectorAll('.hall-switch button').forEach((btn,i)=>{btn.textContent=['All tables','AC','Non-AC'][i]+' ('+[all,ac,regular][i]+')'});
    const cards = [...document.querySelectorAll('.floor-seat')].filter(el => el.closest('.table-section-block').style.display !== 'none');
    if (!cards.some(el => el.dataset.tableId === selected?.id)) {
      if (cards.length) cards[0].click();
      else {present({label:'No tables',status:'',total:0,items:[]});selected=null;}
    }
  }
  document.addEventListener('DOMContentLoaded',()=>{
    let dark = false;
    try {dark = localStorage.getItem('hotel_floor_theme') === 'dark';} catch {}
    setTheme(dark);
    document.querySelector('#tab-tables').addEventListener('click',event=>{
      const button = event.target.closest('button');
      if (!button) return;
      if (button.dataset.hall) {
        filterTablesByHall(button.dataset.hall);
        document.querySelectorAll('.hall-switch button').forEach(el=>el.setAttribute('aria-pressed',String(el===button)));
        checkSelection();
      }
      let action = button.dataset.floor;
      if (['in','out','fit','pan'].includes(action)) {
        const pan = document.querySelector('[data-floor=pan]');
        const on = action==='pan' ? pan.getAttribute('aria-pressed')!=='true' : action!=='fit' && pan.getAttribute('aria-pressed')==='true';
        if (zoom===100) canvas.style.maxHeight=canvas.clientHeight+'px';
        if (action==='pan' && on) zoom=Math.max(130,zoom);
        if (action==='fit') zoom=100;
        if (action==='in' || action==='out') zoom=Math.min(160,Math.max(70,zoom+(action==='in'?10:-10)));
        byId('floorZoom').textContent = zoom+'%';
        byId('dynamicDiningSectionsContainer').style.width = zoom+'%';
        if (zoom===100) canvas.style.maxHeight='';
        if (action==='fit') canvas.scrollTo(0,0);
        pan.setAttribute('aria-pressed',String(on));
        canvas.classList.toggle('pan-enabled',on);
      }
      if (action==='report') openRevenueAnalyticsModal();
      if (action==='refresh') byId('headerSyncNowBtn').click();
      if (!selected) return;
      if (!selected.items.length && ['edit','bill'].includes(action)) action='new';
      if (!selected.items.length && ['edit','print','bill','clear'].includes(action)) {
        showToast(action==='clear' ? selected.label+' is already available.' : 'Start an order with New Order (KOT) before using this action.', 'info');
        return;
      }
      if (action==='detail') openTableModal(selected.id);
      if (action==='clear' && selected.items.length && window.confirm('Clear the active order and mark '+selected.label+' as available?')) clearTableOneClick(selected.id);
      if (action==='print' && selected.items.length) {
        const ticket = document.createElement('article');
        ticket.className = 'floor-print';
        const heading = document.createElement('h1');
        heading.textContent = 'Patel Hotel · Kitchen ticket';
        const ref = document.createElement('p');
        ref.textContent = selected.label+' · '+selected.orderRef;
        ticket.append(heading,ref);
        for (const item of selected.items) {
          const line = document.createElement('p');
          line.textContent = item.qty+' × '+item.name;
          ticket.append(line);
        }
        document.body.append(ticket);
        try { window.print(); } finally { ticket.remove(); }
      }
      if (action==='edit' && selected.items.length) openEditOrderModal(selected.id);
      if (action==='bill' && selected.items.length) doBill(selected.id);
      if (action==='new') {
        const target=selected.id;
        const field=byId('mb-table-select');
        if (mbCart.length && field.value!==target) {
          if (!window.confirm('Discard the current billing cart and start an order for '+selected.label+'?')) return;
          clearMbCart();
        }
        showTab('manual-billing');
        requestAnimationFrame(()=>{
          const select=byId('mb-table-select');
          if (![...select.options].some(o=>o.value===target)) select.add(new Option(selected.label,target));
          select.value=target;
          setMbHallType(/^AC\d+$/i.test(target)?'AC':'NONAC',false);
        });
      }
    });
    const canvas=document.querySelector('.floor-canvas');
    let drag;
    canvas.addEventListener('pointerdown',e=>{
      if(!canvas.classList.contains('pan-enabled') || e.target.closest('button'))return;
      drag={x:e.clientX,y:e.clientY,left:canvas.scrollLeft,top:canvas.scrollTop};
      canvas.setPointerCapture(e.pointerId);
    });
    canvas.addEventListener('pointermove',e=>{if(drag)canvas.scrollTo(drag.left+drag.x-e.clientX,drag.top+drag.y-e.clientY)});
    canvas.addEventListener('lostpointercapture',()=>{drag=null});
    new MutationObserver(checkSelection).observe(byId('dynamicDiningSectionsContainer'),{childList:true,subtree:true});
  });
  function renderLedger(name) {
    const body = byId('tab-'+name).querySelector('.ledger-body');
    let headings, rows, empty;
    if (name === 'kitchen') {
      headings = ['Table','Kitchen ticket','Status'];
      const orders = getAllOrders();
      rows = getAllTablesDynamic().flatMap(table => {
        const order = getTableKeyFamily(table.id).map(key => orders[key]).find(Boolean);
        if (!order || !['placed','preparing','ready'].includes(order.status)) return [];
        const items = getOrderItemsList(order);
        return items.length ? [[table.label, items.map(i => i.qty+' × '+i.name).join(', '),getStatusLabel(order.status)]] : [];
      });
      empty = 'No kitchen tickets waiting.';
    } else if (name === 'inventory') {
      headings = ['Menu item','Availability'];
      rows = getMbMenuItemsList().map(item => [item.name,item.outOfStock?'Out of stock':'In stock']);
      empty = 'Your menu has no items yet.';
    } else {
      const sales = getSalesHistory();
      if (name === 'customers') {
        headings = ['Customer name on bill','Bills','Total billed'];
        const groups = new Map();
        for (const sale of sales) {
          const key = sale.customerName || 'Walk-in Guest';
          const group = groups.get(key) || {visits:0,total:0};
          group.visits++;
          group.total += Number(sale.totalAmount) || 0;
          groups.set(key,group);
        }
        rows = Array.from(groups, ([key,g]) => [key,g.visits,money.format(g.total)]);
        empty = 'Customer totals appear when a bill is completed.';
      } else {
        headings = ['Bill','Table','Amount'];
        rows = sales.slice().sort((a,b)=>new Date(b.timestamp)-new Date(a.timestamp)).map(s=>[s.id,s.tableLabel,money.format(Number(s.totalAmount)||0)]);
        empty = 'No completed bills yet.';
      }
    }
    const grid = document.createElement('table');
    const head = grid.createTHead().insertRow();
    headings.forEach(value => {const th=document.createElement('th');th.scope='col';th.textContent=value;head.append(th)});
    const tbody = grid.createTBody();
    for (const values of rows) {
      const row = tbody.insertRow();
      values.forEach(value=>{row.insertCell().textContent=value});
    }
    if (!rows.length) {
      const cell = tbody.insertRow().insertCell();
      cell.colSpan = headings.length;
      cell.textContent = empty;
    }
    body.replaceChildren(grid);
  }
  return {table,toggleTheme,renderLedger};
})();
