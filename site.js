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
// 訊息小幫手：全部在瀏覽器裡組字，不會送出或儲存
const form=document.querySelector('#msg-form');
if(form){
  const out=document.querySelector('#msg-out'),st=document.querySelector('#msg-status'),box=document.querySelector('#parts'),btn=document.querySelector('#msg-go');
  const PARTS={'婚禮紀錄':['迎娶','儀式','午宴','晚宴'],'主題寫真':['棚拍','外拍','有寵物同行'],'雙人寫真':['棚拍','外拍'],'全家福':['棚拍','外拍','有寵物同行'],'校園畢業照':['個人','好友','班級或社團'],'活動紀錄':['生日派對','聚會','商業活動']};
  const v=n=>(form.elements[n]?.value||'').trim();
  const parts=()=>{
    const p=PARTS[v('type')]||[];box.hidden=!p.length;
    box.querySelector('.parts').replaceChildren(...p.map(t=>{const l=document.createElement('label'),i=document.createElement('input');i.type='checkbox';i.name='part';i.value=t;l.append(i,t);return l}));
  };
  const text=()=>{
    const pt=[...form.querySelectorAll('[name=part]:checked')].map(i=>i.value).join('、');
    const d=v('date').split('-');
    return ['嗨阿卜，我在網站上看到你的作品，想詢問拍攝。','',
      `想拍：${v('type')}${pt?`（${pt}）`:''}`,
      `日期：${d.length===3?`${+d[0]}/${+d[1]}/${+d[2]}`:'還沒確定'}`,
      `地點：${v('place')||'想一起討論'}`,
      v("people")?`人數：${v("people")}`:null,
      v("mood")?`想要的感覺：${v("mood")}`:null,'',
      '想了解檔期和報價，謝謝！'].filter(x=>typeof x==='string'&&x!==null).join('\n');
  };
  const draw=()=>{out.textContent=text();st.textContent=st.dataset.idle};
  form.addEventListener('change',e=>{if(e.target.name==='type')parts();draw()});
  form.addEventListener('input',draw);form.addEventListener('submit',e=>e.preventDefault());
  btn.addEventListener('click',()=>{
    // 先複製，再由連結本身開啟 IG
    const ok=()=>st.textContent='已複製。到 IG 對話框貼上就能送出。';
    const no=()=>{const r=document.createRange();r.selectNodeContents(out);const s=getSelection();s.removeAllRanges();s.addRange(r);
      let k=false;try{k=document.execCommand('copy')}catch{}k?ok():st.textContent='沒有自動複製成功，請長按上面的文字複製。'};
    navigator.clipboard?.writeText?navigator.clipboard.writeText(text()).then(ok,no):no();
  });
  parts();draw();
}
// 手機底部按鈕：離開開場後出現，看到訊息小幫手時收起
const bar=document.querySelector('.bar');
if(bar&&'IntersectionObserver' in window){
  const seen=new Map();
  const io=new IntersectionObserver(es=>{es.forEach(e=>seen.set(e.target,e.isIntersecting));bar.classList.toggle('on',![...seen.values()].some(Boolean))});
  document.querySelectorAll('.hero,#ask,footer').forEach(e=>io.observe(e));
}
