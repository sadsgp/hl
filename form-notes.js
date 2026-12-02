(() => {
  'use strict';
  const fontURL = new URL('assets/fonts/Vazir-Regular.woff2', document.currentScript.src);
  const fontStyle = document.createElement('style');
  fontStyle.textContent = `@font-face{font-family:HousingNoteVazir;src:url('${fontURL.href}') format('woff2');font-display:swap}`;
  document.head.append(fontStyle);
  const host = document.createElement('div');
  document.body.append(host);
  const ui = host.attachShadow({mode:'open'});
  ui.innerHTML = `<style>
    :host{font:14px/1.7 HousingNoteVazir,Vazir,sans-serif;color:#193047}:host([data-docked]){display:block;flex:none;margin-top:12px}:host([data-docked]) .fab{position:static}dialog{font:inherit}button,textarea{font:inherit}button{cursor:pointer}button:focus-visible,textarea:focus-visible{outline:3px solid #0284c7;outline-offset:3px}
    .fab{position:fixed;right:max(14px,env(safe-area-inset-right));bottom:max(16px,env(safe-area-inset-bottom));z-index:2147483000;border:2px solid #fff7df;border-radius:17px;background:linear-gradient(145deg,#fff4b4,#ffc24f);color:#643408;box-shadow:0 4px 16px #17243855;width:50px;height:50px;display:grid;place-items:center}.fab:hover{background:#ffe5a0}svg{width:28px;height:28px}dialog{box-sizing:border-box;direction:rtl;margin:auto 12px max(14px,env(safe-area-inset-bottom)) auto;width:min(360px,calc(100vw - 24px));max-height:90vh;overflow:auto;border:1px solid #d4dce4;border-radius:18px;padding:18px;color:#193047;background:#fff;box-shadow:0 10px 40px #17243833}dialog::backdrop{background:#0f172a40}h2{margin:0;font-size:18px}small{color:#475569;display:block;margin:4px 0 10px}textarea{width:100%;padding:9px;box-sizing:border-box;border:1px solid #94a3b8;border-radius:8px;resize:vertical}.actions{display:flex;gap:8px;margin-top:9px}.actions button{background:#edf2f7;border:0;border-radius:8px;padding:6px 14px;color:#193047}.actions .save{background:#145699;color:white}.palette{position:relative;display:grid;place-items:center;box-sizing:border-box;width:30px;height:30px;margin:4px 0 8px;border:1px solid #94a3b8;border-radius:50%;background:#fffaf0;overflow:hidden}.palette svg{width:23px;height:23px;pointer-events:none}.palette:focus-within{outline:3px solid #0284c7;outline-offset:2px}.note-color{position:absolute;inset:0;width:100%;height:100%;margin:0;opacity:0;cursor:pointer}textarea{background:#fff}textarea::placeholder{color:#64748b}@media print{:host{display:none!important}}</style>
    <button type="button" class="fab" title="یادداشت شخصی" aria-label="یادداشت شخصی این فرم" aria-haspopup="dialog"><svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round" stroke-linecap="round"><path d="M12 3H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12l4-4v-5M16 21v-5h5M7 8h4M7 12h2"/><path fill="#fff9dd" d="m12 14 1-4 6-6a1.8 1.8 0 0 1 3 3l-6 6z"/></svg></button>
    <dialog aria-labelledby="title"><h2 id="title">یادداشت شخصی</h2><small class="context"></small><span class="palette"><svg aria-hidden="true" viewBox="0 0 24 24"><path fill="#ffe1ab" stroke="#704729" stroke-width="1.4" d="M12 2a10 10 0 1 0 0 20c2.2 0 3-1.8 1.9-3.4-1.2-1.8-.3-3.6 1.8-3.6H18c2.6 0 4-1.6 4-4C22 6 17.6 2 12 2Z"/><circle cx="6.4" cy="12" r="1.65" fill="#0f9a78"/><circle cx="8.6" cy="7.5" r="1.65" fill="#306de0"/><circle cx="13.6" cy="6.5" r="1.65" fill="#dc4153"/><circle cx="17.9" cy="10.2" r="1.65" fill="#ef9318"/></svg><input class="note-color" type="color" aria-label="رنگ متن یادداشت" value="#193047"></span><textarea rows="5" aria-label="متن یادداشت" placeholder="یادداشت این فرم را بنویسید…"></textarea><small>فقط در همین پروفایل مرورگر ذخیره می‌شود، نه در پرونده. برای حذف، متن را پاک و ذخیره کنید.</small><div class="actions"><button type="button" class="save">ذخیره</button><button type="button" class="close">انصراف</button></div><div class="status" role="status"></div></dialog>`;
  const el = s => ui.querySelector(s), box = el('dialog'), field = el('textarea');
  const picker = el('input[type=color]');
  function preview(){
    field.style.color = picker.value;
  }
  picker.oninput = picker.onchange = preview;
  let key;
  const outer = () => document.querySelector('dialog[open]');
  const sidebar = document.querySelector('body[data-role] > aside');
  if (/^(prototype|admin|applicant|executive|hr|investigation|officer)\.html$/.test(location.pathname.split('/').pop())) {
    const key = 'housing:interactive-prototype:display';
    const css = document.createElement('style');
    css.textContent = `html[data-prototype-mono] :is(body[data-role] > aside,.landing,.shell > main,.shell > header,.demo,.modalback,.toast,body > dialog > :not([data-note-tools])){filter:grayscale(1)}`;
    document.head.append(css);
    host.setAttribute('data-note-tools','');
    const layout = document.createElement('style');
    layout.textContent = `:host([data-docked]){display:flex;align-items:center;gap:7px}.mode{display:grid;place-items:center;width:30px;height:30px;padding:3px;border:1px solid #cbd5e1;border-radius:50%;background:#fff;position:fixed;right:calc(max(14px,env(safe-area-inset-right)) + 57px);bottom:calc(max(16px,env(safe-area-inset-bottom)) + 10px);z-index:2147483000}.mode svg{width:21px;height:21px}:host([data-docked]) .mode{position:static}.mode[aria-pressed=true] svg{filter:grayscale(1)}`;
    ui.append(layout);
    const mode = document.createElement('button');
    mode.type='button';mode.className='mode';mode.setAttribute('aria-label','نمایش سیاه‌وسفید فرم‌های پروتوتایپ');
    mode.append(el('.palette svg').cloneNode(true));el('.fab').after(mode);
    const apply = value => {
      const mono = value !== 'color';document.documentElement.toggleAttribute('data-prototype-mono',mono);
      mode.setAttribute('aria-pressed',String(mono));mode.title=mono?'تغییر به نمایش رنگی':'تغییر به نمایش سیاه‌وسفید';
    };
    let initial;try{initial=localStorage.getItem(key)}catch{}apply(initial);
    mode.onclick=()=>{const value=mode.getAttribute('aria-pressed')==='true'?'color':'mono';apply(value);try{localStorage.setItem(key,value)}catch{}};
    window.addEventListener('storage',event=>{if(event.key===key||event.key===null)apply(event.newValue)});
  }
  function position(){
    const target = outer() || (sidebar?.getClientRects().length && !document.querySelector('#modal:not(.hidden)') ? sidebar : document.body);
    if (target !== host.parentNode) target.append(host);
    host.toggleAttribute('data-docked',target === sidebar);
  }
  position();
  if(sidebar){
    new ResizeObserver(position).observe(sidebar);
    const modal = document.getElementById('modal');
    if(modal)new MutationObserver(position).observe(modal,{attributes:true,attributeFilter:['class']});
  }
  new MutationObserver(position).observe(document.body,{subtree:true,attributes:true,attributeFilter:['open']});
  el('.fab').onclick = () => {
    const heading = outer()?.querySelector('h2')?.textContent || document.querySelector('#modal:not(.hidden) h2')?.textContent || '';
    const r = typeof current !== 'undefined' && current;
    const media = document.querySelector('#note-preview-image')?.getAttribute('src') || '';
    const person = typeof selectedApplicantId !== 'undefined' && document.body.dataset.role==='applicant' ? selectedApplicantId : '';
    const label = heading || document.querySelector('#pageTitle')?.textContent || document.title;
    key = 'housing-notes:1:'+JSON.stringify([location.pathname,media,r?.id||'',r?.state||'',person,heading]);
    el('.context').textContent=label.replace(/^تسهیلات خرید یا ساخت مسکن \| مرکز پروژه$/, 'تسهیلات خرید یا ساخت مسکن | گنجینه پروژه'); el('.status').textContent='';field.value='';
    picker.value='#193047';
    try {field.value=localStorage.getItem(key)||''; const color=localStorage.getItem(key+':text-color'); if(/^#[0-9a-f]{6}$/i.test(color))picker.value=color;}catch{el('.status').textContent='دسترسی به حافظهٔ مرورگر ممکن نیست.';}
    preview();box.showModal();field.focus();
  };
  el('.save').onclick=()=>{try{if(field.value.trim()){localStorage.setItem(key,field.value);localStorage.setItem(key+':text-color',picker.value);}else{localStorage.removeItem(key);localStorage.removeItem(key+':text-color');}localStorage.removeItem(key+':color');box.close();}catch{el('.status').textContent='ذخیره نشد؛ حافظهٔ مرورگر را بررسی کنید.';}};
  el('.close').onclick=()=>box.close();
})();
