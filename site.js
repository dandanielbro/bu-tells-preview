// 開場：選想記錄的對象，換畫面與字幕
const hero=document.querySelector('[data-hero]');
if(hero){
  const b=[...hero.querySelectorAll('.chips button')],s=[...hero.querySelectorAll('.scene')],c=hero.querySelector('.cap');
  b.forEach((x,i)=>x.addEventListener('click',()=>{
    b.forEach((y,j)=>y.setAttribute('aria-pressed',i===j));
    const im=s[i].querySelector('img');im.loading='eager';
    s.forEach((y,j)=>y.classList.toggle('on',i===j));
    c.querySelector('span').textContent=x.dataset.cap;
    const a=c.querySelector('a');a.textContent=x.dataset.link;a.href=x.dataset.href;
    const t=document.querySelector('#f-type');if(t){t.value=x.dataset.type;t.dispatchEvent(new Event('change',{bubbles:true}))}
  }));
}
// IG 貼文：依 IG 回報的高度調整外框；沒有回報（貼文刪除、被擋）就收起，留下文字與連結
document.querySelectorAll('.ig iframe').forEach(f=>{
  let ok=false;
  addEventListener('message',e=>{
    if(e.origin!=='https://www.instagram.com'||e.source!==f.contentWindow)return;
    try{const d=typeof e.data==='string'?JSON.parse(e.data):e.data,h=+d.details?.height;if(d.type==='MEASURE'&&h>200){ok=true;f.style.height=Math.min(h,1200)+'px';f.parentElement.classList.remove('off')}}catch{}
  });
  f.addEventListener('load',()=>setTimeout(()=>{if(!ok)f.parentElement.classList.add('off')},10000));
});
// 連到收合的方案時（例如 portrait/#duo），直接打開
const openHash=e=>{
  const t=location.hash.length>1&&document.getElementById(decodeURIComponent(location.hash.slice(1))),d=t&&t.querySelector(':scope>details');
  if(d)d.open=true;
  if(t&&(d||e.type==='load'))t.scrollIntoView({behavior:'instant'}); // 剛載入或打開方案時，平滑捲動會中斷，所以直接捲過去
};
addEventListener('load',openHash);addEventListener('hashchange',openHash);
// 訊息小幫手：全部在瀏覽器裡組字，不會送出或儲存
const form=document.querySelector('#msg-form');
if(form){
  const out=document.querySelector('#msg-out'),st=document.querySelector('#msg-status'),box=document.querySelector('#parts'),btn=document.querySelector('#msg-go');
  const PARTS={'婚禮紀錄':['迎娶','儀式','午宴','晚宴'],'主題寫真':['棚拍','外拍','有寵物同行'],'雙人寫真':['棚拍','外拍'],'全家福':['棚拍','外拍','有寵物同行'],'校園畢業照':['個人','好友','班級或社團'],'活動紀錄':['生日派對','聚會','商業活動']};
  let est=''; // 從費用試算帶過來的金額，改了拍攝類型、內容或人數就清掉
  const v=n=>(form.elements[n]?.value||'').trim();
  const $w=document.querySelector('#with-box'),add=document.querySelector('#add-date');
  const dates=()=>[...new Set([...form.querySelectorAll('[name=date]')].map(i=>i.value).filter(Boolean))].sort().map(d=>d.split('-').map(Number).join('/'));
  const parts=()=>{
    $w.hidden=/婚|活動/.test(v('type')); // 婚禮、登記、求婚、活動不問攜伴
    const p=PARTS[v('type')]||[];box.hidden=!p.length;
    box.querySelector('.parts').replaceChildren(...p.map(t=>{const l=document.createElement('label'),i=document.createElement('input');i.type='checkbox';i.name='part';i.value=t;l.append(i,t);return l}));
  };
  const text=()=>{
    const pt=[...form.querySelectorAll('[name=part]:checked')].map(i=>i.value).join('、');
    const d=dates();
    return ['嗨阿卜，我在網站上看到你的作品，想詢問拍攝。','',
      `想拍：${v('type')}${pt?`（${pt}）`:''}`,
      est?`網站試算：${est}`:null,
      `${d.length>1?'候選日期':'日期'}：${d.join('、')||'還沒確定'}`,
      v('time')?`預計時段：${v('time')}`:null,
      `地點：${v('place')||'想一起討論'}`,
      v("people")?`人數：${v("people")}`:null,
      $w.hidden?null:`是否攜伴：${v("with")}`,
      v("mood")?`想要的感覺：${v("mood")}`:null,'',
      '想了解檔期和報價，謝謝！'].filter(x=>typeof x==='string'&&x!==null).join('\n');
  };
  const draw=()=>{out.textContent=text();st.textContent=st.dataset.idle};
  form.addEventListener('change',e=>{if(['type','part','people'].includes(e.target.name))est='';if(e.target.name==='type')parts();draw()});
  form.addEventListener('input',e=>{if(e.target.name==='people')est='';draw()});form.addEventListener('submit',e=>e.preventDefault());
  // 候選日期：最多 5 個，沒填的不會放進訊息
  add.addEventListener('click',()=>{
    const n=form.querySelectorAll('[name=date]').length+1,i=document.createElement('input');
    i.type='date';i.name='date';i.setAttribute('aria-label',`候選日期 ${n}`);add.before(i);i.focus();add.hidden=n>=5;
  });
  btn.addEventListener('click',()=>{
    // 先複製，再由連結本身開啟 IG
    const ok=()=>st.textContent='已複製。到 IG 對話框貼上就能送出。';
    const no=()=>{const r=document.createRange();r.selectNodeContents(out);const s=getSelection();s.removeAllRanges();s.addRange(r);
      let k=false;try{k=document.execCommand('copy')}catch{}k?ok():st.textContent='沒有自動複製成功，請長按上面的文字複製。'};
    navigator.clipboard?.writeText?navigator.clipboard.writeText(text()).then(ok,no):no();
  });
  parts();draw();
  // 費用試算：價格來自網站設定，帶進訊息時一起填好類型、方案和人數
  const cf=document.querySelector('#calc-form');
  if(cf){
    const $=s=>document.querySelector(s),data=JSON.parse(cf.dataset.calc),ty=$('#c-type'),row=$('#c-row'),pp=$('#c-people'),money=n=>'NT$'+n.toLocaleString('en-US');
    const now=()=>{const s=data[ty.value],x=s.rows[row.value],n=Math.min(50,Math.max(1,Math.floor(+pp.value)||1));return {s,x,n,sum:x.n?money(x.per?x.n*n:x.n)+(x.from?' 起':''):'另行報價'}};
    const rows=()=>row.replaceChildren(...data[ty.value].rows.map((x,i)=>new Option(x.label,i)));
    const show=()=>{
      const {s,x,n,sum}=now();$('#c-people-box').hidden=!x.per;
      $('#c-sum').textContent=sum;
      $('#c-how').textContent=x.per?`${n} 人 × ${money(x.n)}`:x.n?(x.from?'這是起價，會依內容和時數報價。':'一組的價格'):'私訊說明人數和需求，由阿卜報價。';
      $('#c-extra').textContent=(x.label==='棚拍'?'棚租、交通費':x.label==='外拍'||s.group!=='portrait'?'門票、交通費':'棚租、門票、交通費')+'另計'+(s.group==='portrait'?'，不含妝髮與服裝租借。':'。');
      $('#c-tip').hidden=!(x.per&&n===2);
    };
    ty.addEventListener('change',()=>{rows();show()});row.addEventListener('change',show);pp.addEventListener('input',show);
    pp.addEventListener('change',()=>{pp.value=now().n;show()});cf.addEventListener('submit',e=>e.preventDefault());
    $('#c-go').addEventListener('click',()=>{
      const {s,x,n,sum}=now();form.elements.type.value=s.name;parts();
      const c=[...form.querySelectorAll('[name=part]')].find(i=>i.value===x.label);if(c)c.checked=true;
      form.elements.people.value=x.per?`${n} 人`:/人/.test(x.label)&&!c?x.label:'';
      if(form.elements.people.value)document.querySelector('#extra').open=true;
      est=x.n?sum:'';draw();
    });
    rows();show();
  }
}
// 手機底部按鈕：離開開場後出現，看到訊息小幫手時收起
const bar=document.querySelector('.bar');
if(bar&&'IntersectionObserver' in window){
  const seen=new Map();
  const io=new IntersectionObserver(es=>{es.forEach(e=>seen.set(e.target,e.isIntersecting));bar.classList.toggle('on',![...seen.values()].some(Boolean));
    document.querySelector('.totop')?.classList.toggle('asking',!!seen.get(document.querySelector('#ask'))&&!seen.get(document.querySelector('footer')))});
  document.querySelectorAll('.hero,#ask,footer').forEach(e=>io.observe(e));
}
// 回到最上面：往下滑過開場才出現
const top1=document.querySelector('.totop');
if(top1){
  const f=()=>top1.classList.toggle('on',scrollY>innerHeight*.75);
  addEventListener('scroll',f,{passive:true});f();
  top1.addEventListener('click',()=>{scrollTo({top:0});document.querySelector('.logo').focus({preventScroll:true})});
}
