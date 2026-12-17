const $=id=>document.getElementById(id);
let records=JSON.parse(localStorage.getItem('expenseTrackerTransactions')||'[]');
let editing=null;
const now=new Date();
$('today').textContent=now.toLocaleDateString('en-GH',{weekday:'short',day:'numeric',month:'short',year:'numeric'});
$('month-filter').value=`${now.getFullYear()}-${String(now.getMonth()+1).padStart(2,'0')}`;
const money=n=>'GH₵'+Number(n).toFixed(2);
const monthKey=d=>d.slice(0,7);
function save(){localStorage.setItem('expenseTrackerTransactions',JSON.stringify(records))}
function summary(){
 const sum=(arr,t)=>arr.filter(x=>x.type===t).reduce((s,x)=>s+x.amount,0);
 const income=sum(records,'income'),expenses=sum(records,'expense');
 $('total-income').textContent=money(income);$('total-expenses').textContent=money(expenses);$('balance').textContent=money(income-expenses);
 const selected=records.filter(x=>monthKey(x.dateKey||'')===$('month-filter').value);
 const mi=sum(selected,'income'),me=sum(selected,'expense');
 $('month-income').textContent=money(mi);$('month-expenses').textContent=money(me);$('month-balance').textContent=money(mi-me);
}
function render(){
 const q=$('search').value.trim().toLowerCase(),type=$('type-filter').value,cat=$('category-filter').value;
 const shown=records.filter(x=>(x.description.toLowerCase().includes(q)||x.category.toLowerCase().includes(q))&&(type==='all'||x.type===type)&&(cat==='all'||x.category===cat));
 $('list').innerHTML='';
 shown.slice().reverse().forEach(x=>{
  const li=document.createElement('li'),left=document.createElement('div'),right=document.createElement('div');
  const title=document.createElement('div');title.className='tx-title';title.textContent=x.description;
  const meta=document.createElement('div');meta.className='tx-meta';meta.textContent=`${x.category} • ${x.date}`;
  left.append(title,meta);right.className='tx-right';
  const amount=document.createElement('div');amount.className='amount '+x.type;amount.textContent=(x.type==='income'?'+':'−')+money(x.amount);
  const actions=document.createElement('div');actions.className='row-actions';
  const edit=document.createElement('button');edit.textContent='Edit';edit.onclick=()=>openEdit(x.id);
  const del=document.createElement('button');del.textContent='Delete';del.onclick=()=>{if(confirm('Delete this transaction?')){records=records.filter(r=>r.id!==x.id);save();render()}};
  actions.append(edit,del);right.append(amount,actions);li.append(left,right);$('list').append(li);
 });
 $('empty').classList.toggle('hidden',records.length>0);$('count').textContent=`Showing ${shown.length} of ${records.length} transactions`;
 summary();
}
$('transaction-form').addEventListener('submit',e=>{
 e.preventDefault();const description=$('description').value.trim(),amount=Number($('amount').value);
 if(!description||!Number.isFinite(amount)||amount<=0){alert('Enter a description and an amount greater than zero.');return}
 const d=new Date(),dateKey=`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
 records.push({id:Date.now().toString()+Math.random(),description,amount,type:$('type').value,category:$('category').value,date:d.toLocaleDateString('en-GH'),dateKey});
 save();e.target.reset();render();$('amount').focus();
});
function openEdit(id){const x=records.find(r=>r.id===id);if(!x)return;editing=id;$('edit-description').value=x.description;$('edit-amount').value=x.amount;$('edit-type').value=x.type;$('edit-category').value=x.category;$('editor').showModal()}
$('edit-form').addEventListener('submit',e=>{e.preventDefault();const x=records.find(r=>r.id===editing),description=$('edit-description').value.trim(),amount=Number($('edit-amount').value);if(!x||!description||!Number.isFinite(amount)||amount<=0){alert('Enter a description and an amount greater than zero.');return}Object.assign(x,{description,amount,type:$('edit-type').value,category:$('edit-category').value});save();$('editor').close();render()});
$('cancel').onclick=()=>$('editor').close();
$('clear').onclick=()=>{if(records.length&&confirm('Delete all transactions? This cannot be undone.')){records=[];save();render()}};
['search','type-filter','category-filter'].forEach(id=>$(id).addEventListener(id==='search'?'input':'change',render));
$('month-filter').addEventListener('change',summary);
$('export-csv').onclick=()=>{
 if(!records.length){alert('There are no transactions to export yet.');return}
 const rows=[['Date','Description','Category','Type','Amount (GH₵)'],...records.map(x=>[x.date,x.description,x.category,x.type,x.amount.toFixed(2)])];
 const csv=rows.map(row=>row.map(v=>'"'+String(v).replace(/"/g,'""')+'"').join(',')).join('\r\n');
 const blob=new Blob(['\ufeff'+csv],{type:'text/csv;charset=utf-8'}),url=URL.createObjectURL(blob),a=document.createElement('a');
 a.href=url;a.download='expense-tracker-transactions.csv';a.click();URL.revokeObjectURL(url);
};
render();