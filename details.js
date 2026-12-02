'use strict';
function persianDigits(value){return String(value).replace(/[0-9٠-٩]/g,c=>'۰۱۲۳۴۵۶۷۸۹'[/[0-9]/.test(c)?Number(c):'٠١٢٣٤٥٦٧٨٩'.indexOf(c)]);}
document.addEventListener('DOMContentLoaded',()=>{
 const localize=()=>document.querySelectorAll('input:not([type=file]):not([type=checkbox]):not([type=radio]),textarea').forEach(el=>{
  if(el.type==='number'){el.type='text';el.inputMode='decimal';}
  const value=persianDigits(el.value);if(el.value!==value)el.value=value;
  if((el.id.startsWith('detail-')&&financialFields.some(f=>'detail-'+f.key===el.id)))formatMoneyInput(el);
 });
 document.addEventListener('input',event=>{const el=event.target;if(!el.matches('input:not([type=file]):not([type=checkbox]):not([type=radio]),textarea'))return;const start=el.selectionStart,end=el.selectionEnd;el.value=persianDigits(el.value);if(start!==null)el.setSelectionRange(start,end);},true);
 localize();new MutationObserver(localize).observe(document.body,{childList:true,subtree:true});
});
// All personnel data below are fictitious Behko response fixtures, not real personnel records.
const behkoFixtures={
 '10428':{nationalId:'0000000001',mobile:'09120000001',hireDate:'۱۳۹۸/۰۵/۱۵',maritalStatus:'متأهل',children:2},
 '10852':{nationalId:'0000000002',mobile:'09120000002',hireDate:'۱۴۰۲/۰۱/۱۰',maritalStatus:'مجرد',children:0},
 '10113':{nationalId:'0000000003',mobile:'09120000003',hireDate:'۱۳۹۶/۰۷/۰۱',maritalStatus:'متأهل',children:1},
 '10991':{nationalId:'0000000004',mobile:'09120000004',hireDate:'۱۳۹۹/۰۸/۰۱',maritalStatus:'متأهل',children:0},
 '20421':{nationalId:'0000000005',mobile:'09120000005',hireDate:'۱۴۰۰/۰۸/۰۱',maritalStatus:'متأهل',children:3},
 '30015':{nationalId:'0000000006',mobile:'09120000006',hireDate:'۱۳۹۷/۰۶/۰۱',maritalStatus:'مجرد',children:0},
 '10430':{nationalId:'0000000008',mobile:'09120000008',hireDate:'۱۳۹۰/۰۹/۰۸',maritalStatus:'متأهل',children:1},
 '10429':{nationalId:'0000000007',mobile:'09120000007',hireDate:'۱۳۸۹/۰۷/۰۱',maritalStatus:'متأهل',children:1}
};
const registryStatuses=['استعلام منفی سامانه ثبت من، فاقد مسکن و مالکیت خودم و همسر','استعلام مثبت سامانه ثبت من','نیاز به بررسی بیشتر دارد'];
function registryNeedsNotes(value){return registryStatuses.slice(1).includes(value)||value==='سایر';}
const housingFields=[
 {key:'registryOwnership',label:'وضعیت مالکیت شخص/همسر در مسکن (استعلام سامانه ثبت من)',options:registryStatuses},
 {key:'residenceType',label:'نوع سکونت فعلی',options:['استیجاری با پرداخت اجاره','سکونت بدون پرداخت اجاره','سایر']},
 {key:'currentLocation',label:'محل اقامت فعلی',placeholder:'شهر، منطقه و نشانی محل اقامت فعلی'},
 {key:'residenceDuration',label:'مدت اقامت در محل فعلی',placeholder:'مثلاً ۲ سال و ۶ ماه'},
 {key:'familyOwnership',label:'مالکیت اعضای خانواده در محل سکونت',options:['بله','خیر']},
 {key:'previousGroupHousing',label:'آیا تاکنون از تسهیلات یا طرح‌های خرید و ساخت مسکن گروه استفاده کرده‌اید؟',options:['بله','خیر']}
];
const financialFields=[
 {key:'averageMonthlySalary',label:'میانگین دریافت حقوق ماهیانه'},
 {key:'otherIncome',label:'میزان سایر درآمدها'},
 {key:'maximumDownPayment',label:'حداکثر میزان توان تأمین آورده اولیه'},
 {key:'currentInstallments',label:'مجموع اقساط در حال پرداخت (ماهیانه)'},
 {key:'housingRepaymentCapacity',label:'میزان توان بازپرداخت احتمالی ماهیانه جهت اقساط مسکن'}
];
const assessmentFields=[
 {key:'adminPaymentAssessment',label:'ارزیابی توان تامین اولیه و پرداخت اقساط متقاضی'},
 {key:'averageMonthlyPerformance',label:'میانگین ارزیابی عملکرد ماهانه'},
 {key:'remarks',label:'ملاحظات'}
];
function profileAndDetails(r){
 const p=r.person?{...behkoFixtures[r.person.id],...r.person}:{};
 const organization=r.person?scopes[p.scope||r.scope]:undefined;
 const personal=[['نام و نام خانوادگی',p.name],['کد ملی',p.nationalId],['کد پرسنلی',p.id],['شماره همراه',p.mobile],['عنوان شغلی',p.job],['سازمان متقاضی',organization],['محل خدمت',p.place],['تاریخ استخدام',p.hireDate],['وضعیت تأهل',p.maritalStatus],['تعداد فرزند',p.children===undefined?undefined:Number(p.children).toLocaleString('fa-IR')]];
 const editable=ROLE==='admin'&&['draft','unknown','awaiting_admin_correction'].includes(r.state);
 const d=r.applicationDetails||{};
 let html='<h3>مشخصات فردی متقاضی · واکشی از بهکو</h3><div class="note">مشخصات از بهکو(در این پروتوتایپ نمایشی) دریافت می‌شود و قابل ویرایش نیست؛ اطلاعات ساختگی است.</div><div class="sp"></div><div class="grid three">'+personal.map(([label,value])=>'<div><label>'+label+'</label><input readonly value="'+esc(value??'—')+'"></div>').join('')+'</div><div class="sp"></div><h3>اطلاعات مربوط به وضعیت مسکن متقاضی</h3><div class="grid">';
 for(const field of housingFields){const value=d[field.key]??'';html+='<div><label for="detail-'+field.key+'">'+field.label+(editable?' <span class="required-star" style="color:#dc2626">*</span>':'')+'</label>';
 if(!editable)html+='<input readonly value="'+esc(value||'ثبت نشده')+'">';
 else if(field.options)html+='<select id="detail-'+field.key+'" onchange="updateApplicationDetail(\''+field.key+'\',this)"><option value="">انتخاب کنید</option>'+field.options.map(o=>'<option '+(o===value?'selected':'')+'>'+esc(o)+'</option>').join('')+'</select>';
 else html+='<input id="detail-'+field.key+'" maxlength="500" value="'+esc(value)+'" placeholder="'+esc(field.placeholder)+'" oninput="updateApplicationDetail(\''+field.key+'\',this)">';
 if(field.key==='registryOwnership')html+='<div id="registryOwnershipExplanation">'+registryExplanation(r,editable)+'</div>';
 if(field.key==='familyOwnership')html+='<div id="familyOwnershipWarning">'+familyOwnershipWarning(r,editable)+'</div>';
 if(field.key==='previousGroupHousing')html+='<div id="previousHousingWarning">'+previousHousingWarning(r,editable)+'</div>';
 html+='</div>'}
 html+='</div><div class="sp"></div><h3>اطلاعات مالی و توان بازپرداخت اقساط تسهیلات</h3><div class="note">مبالغ به <b>تومان</b> است؛ درآمد یا قسطِ نداشته را صفر وارد کنید. اطلاعات اظهاری است، نه استعلام مالی.</div><div class="sp"></div><div class="grid">';
 for(const field of financialFields){const value=d[field.key]??'';html+='<div><label for="detail-'+field.key+'">'+field.label+' (تومان)'+(editable?' <span class="required-star" style="color:#dc2626">*</span>':'')+'</label><input '+(!editable?'readonly':'id="detail-'+field.key+'" inputmode="numeric" maxlength="19" oninput="updateApplicationDetail(\''+field.key+'\',this)" onblur="formatMoneyInput(this)"')+' value="'+esc(value!==''?persianDigits(Number(value).toLocaleString('en-US')):(editable?'':'ثبت نشده'))+'" placeholder="مثلاً ۲۵٬۰۰۰٬۰۰۰"></div>'}
 html+='</div><div class="sp"></div><h3>ارزیابی و ملاحظات سرپرست اداری</h3><div class="note">ارزیابی توان تامین اولیه و پرداخت اقساط متقاضی توسط سرپرست اداری وارد می‌شود. مقیاس نمره عملکرد را همراه با میانگین بنویسید (مثلاً ۸۵ از ۱۰۰).</div><div class="sp"></div><div class="grid">';
 for(const field of assessmentFields){const value=d[field.key]??'';html+='<div><label for="detail-'+field.key+'">'+field.label+(editable&&field.key!=='remarks'?' <span class="required-star" style="color:#dc2626">*</span>':'')+'</label>';if(field.key==='averageMonthlyPerformance'){html+='<input type="text" style="width:100%;max-width:100%;box-sizing:border-box" placeholder="مثلاً ۸۵" '+(editable?'inputmode="numeric" id="detail-'+field.key+'" maxlength="50" oninput="updateApplicationDetail(\''+field.key+'\',this)"':'readonly')+' value="'+esc(value||(editable?'':'ثبت نشده'))+'">';}else{html+='<textarea '+(editable?'id="detail-'+field.key+'" maxlength="2000" oninput="updateApplicationDetail(\''+field.key+'\',this)"':'readonly disabled')+'>'+esc(value||(editable?'':'ثبت نشده'))+'</textarea>';}html+='</div>'}
 html+='</div><div class="sp"></div>';
 if(editable)html+='<div class="note">پس از تکمیل همه اطلاعات، حتماً دکمه «اجرای استعلام‌ها» را بزنید. فیلدهای ستاره‌دار برای ارسال الزامی‌اند؛ پیش‌نویس ناقص ذخیره می‌شود. سابقه اظهاری، نتیجه استعلام را تغییر نمی‌دهد.</div><div class="sp"></div>';
 return ['draft','unknown'].includes(r.state)?html:collapsibleRequestDetails(html);
}
function collapsibleRequestDetails(html){return html.split(/<h3>(.*?)<\/h3>/).slice(1).reduce((result,part,index,parts)=>index%2===0?result+'<details class="request-detail-panel case-history"><summary>'+part+'</summary><div class="case-history-content">'+parts[index+1]+'</div></details>':result,'');}
// Fictitious application fixtures for prototype autofill; not inquiry results.
function fillRequestFromApplicant(r){
 const index=Object.keys(behkoFixtures).indexOf(r.person.id);
 if(index<0)return;
 const salary=[35000000,28000000,42000000,32000000,38000000,45000000,46000000][index];
 r.applicationDetails={registryOwnership:registryStatuses[0],residenceType:'استیجاری با پرداخت اجاره',currentLocation:(r.person.scope==='qeshm'?'قشم':r.person.scope==='hq'?'اصفهان':'تهران')+'، نشانی نمونهٔ متقاضی '+r.person.name,residenceDuration:(index+1)+' سال',familyOwnership:'خیر',previousGroupHousing:r.person.loan?'بله':'خیر',averageMonthlySalary:String(salary),otherIncome:String(index*1000000),maximumDownPayment:String(500000000+index*100000000),currentInstallments:String(index*2000000),housingRepaymentCapacity:String(Math.floor(salary*0.35)),adminPaymentAssessment:'ارزیابی نمونه: توان تأمین آورده اولیه و پرداخت اقساط نیازمند بازبینی سرپرست است.',averageMonthlyPerformance:String(80+index*2),remarks:'اطلاعات ساختگی برای نمایش پروتوتایپ؛ پیش از ثبت، توسط سرپرست بازبینی شود.'};
 delete r.familyOwnershipDecision;delete r.previousHousingDecision;r.previousHousingConfirmed=false;
 r.checked=false;r.eligible=false;delete r.checkedAt;
}
function toggleRequestAutoFill(enabled){
 if(ROLE!=='admin'||!current||!['draft','unknown'].includes(current.state))return;
 if(enabled&&current.person&&Object.values(current.applicationDetails||{}).some(v=>v!==''&&v!=null)&&!confirm('اطلاعات فعلی درخواست با اطلاعات نمونهٔ متقاضی جایگزین شود؟')){renderForm();return;}
 current.autoFillRequest=enabled;
 if(enabled&&current.person){fillRequestFromApplicant(current);current.state='draft';}
 renderForm();
}
// Capture input before inline form handlers copy it into the request.
const numericControl = 'input[inputmode="numeric"]:not([readonly]):not([disabled])';
document.addEventListener('beforeinput', e => {
 if(e.target.matches?.(numericControl) && e.inputType==='insertText' && e.data && /[^0-9۰-۹٠-٩]/.test(e.data)) e.preventDefault();
},true);
document.addEventListener('input', e => {
 const el=e.target;if(!el.matches?.(numericControl))return;
 const digits=s=>s.replace(/[^0-9۰-۹٠-٩]/g,'');
 const clean=digits(el.value);if(clean===el.value)return;
 const pos=digits(el.value.slice(0,el.selectionStart??el.value.length)).length;
 el.value=clean;el.setSelectionRange(pos,pos);
},true);
function normalizeMoney(value){return String(value).replace(/[۰-۹]/g,c=>'۰۱۲۳۴۵۶۷۸۹'.indexOf(c)).replace(/[٠-٩]/g,c=>'٠١٢٣٤٥٦٧٨٩'.indexOf(c)).replace(/[,٬\s]/g,'')}
function updateApplicationDetail(key,input){
 if(ROLE!=='admin'||!['draft','unknown','awaiting_admin_correction'].includes(current.state))return;
 const known=[...housingFields,...financialFields,...assessmentFields,{key:'registryOwnershipExplanation'}].find(f=>f.key===key);if(!known)return;
 current.applicationDetails ||= {};
 const isMoney=financialFields.some(f=>f.key===key);
 const value=isMoney?normalizeMoney(input.value):input.value;
 current.applicationDetails[key]=value;
 if(key==='registryOwnership'){
  if(!registryNeedsNotes(value))delete current.applicationDetails.registryOwnershipExplanation;
  if(['draft','unknown'].includes(current.state)&&current.checked){current.checked=false;current.eligible=false;delete current.checkedAt;renderForm();toast('نتیجه ثبت من تغییر کرد؛ استعلام‌ها را دوباره اجرا کنید.');document.getElementById('detail-registryOwnership')?.focus();return;}
  const container=document.getElementById('registryOwnershipExplanation');if(container)container.innerHTML=registryExplanation(current,true);
 }
 if(key==='familyOwnership'){
  delete current.familyOwnershipDecision;
  const warning=document.getElementById('familyOwnershipWarning');
  if(warning)warning.innerHTML=familyOwnershipWarning(current,true);
 }
 if(key==='previousGroupHousing'){
  current.previousHousingConfirmed=false;
  delete current.previousHousingDecision;
  const warning=document.getElementById('previousHousingWarning');
  if(warning)warning.innerHTML=previousHousingWarning(current,true);
 }
 if(isMoney){input.setCustomValidity(value!==''&&(!/^\d+$/.test(value)||!Number.isSafeInteger(Number(value)))?'مبلغ را به‌صورت عدد صحیح غیرمنفی وارد کنید.':'');formatMoneyInput(input);}
}
function registryExplanation(r,editable){
 const d=r.applicationDetails||{};if(!registryNeedsNotes(d.registryOwnership))return '';
 return '<label for="detail-registryOwnershipExplanation">ملاحظات ثبت من'+(editable?' <span class="required-star" style="color:#dc2626">*</span>':'')+'</label><textarea '+(editable?'id="detail-registryOwnershipExplanation" maxlength="2000" oninput="updateApplicationDetail(\'registryOwnershipExplanation\',this)"':'readonly')+'>'+esc(d.registryOwnershipExplanation||'')+'</textarea>';
}
function compactDecisionRow(message,decision,editable,handler){
 const status=decision==='بله'?'ادامه تأیید شد':decision==='خیر'?'ارسال متوقف است':'پاسخ سرپرست الزامی است';
 return '<div class="compact-decision" title="'+esc(message+'؛ '+status)+'"><span class="compact-decision-text">'+esc(message)+'؛ ادامه؟</span>'+(editable?'<span class="compact-decision-buttons" role="group" aria-label="تأیید ادامه توسط سرپرست اداری">'+[true,false].map(yes=>{const label=yes?'بله':'خیر';return '<button type="button" class="btn mini '+(decision===label?'primary':'')+'" aria-pressed="'+(decision===label)+'" onclick="'+handler+'('+yes+')">'+label+'</button>'}).join('')+'</span>':'<span class="compact-decision-status">'+esc(decision||'بدون پاسخ')+'</span>')+'</div>';
}
function previousHousingWarning(r,editable){
 if(r.applicationDetails?.previousGroupHousing!=='بله')return '';
 const decision=r.previousHousingDecision || (r.previousHousingConfirmed?'بله':'');
 return compactDecisionRow('سابقه استفاده از تسهیلات مسکن دارد',decision,editable,'setPreviousHousingDecision');
}
async function setPreviousHousingDecision(accepted){
 const r=current;
 if(ROLE!=='admin'||!['draft','unknown','awaiting_admin_correction'].includes(r.state)||r.applicationDetails?.previousGroupHousing!=='بله')return;
 r.previousHousingDecision=accepted?'بله':'خیر';
 r.previousHousingConfirmed=accepted;
 log(r,'پاسخ سرپرست اداری به ادامه با وجود سابقه استفاده از تسهیلات مسکن: '+r.previousHousingDecision);
 const warning=document.getElementById('previousHousingWarning');
 if(warning)warning.innerHTML=previousHousingWarning(r,true);
 await commit(r,'پاسخ «'+r.previousHousingDecision+'» سرپرست اداری ذخیره شد.');
}
function familyOwnershipWarning(r,editable){
 if(r.applicationDetails?.familyOwnership!=='بله')return '';
 const decision=r.familyOwnershipDecision||'';
 return compactDecisionRow('اعضای خانواده در محل سکونت مالکیت دارند',decision,editable,'setFamilyOwnershipDecision');
}
async function setFamilyOwnershipDecision(accepted){
 const r=current;
 if(ROLE!=='admin'||!['draft','unknown','awaiting_admin_correction'].includes(r.state)||r.applicationDetails?.familyOwnership!=='بله')return;
 r.familyOwnershipDecision=accepted?'بله':'خیر';
 log(r,'پاسخ سرپرست اداری به ادامه با وجود مالکیت اعضای خانواده در محل سکونت: '+r.familyOwnershipDecision);
 const warning=document.getElementById('familyOwnershipWarning');
 if(warning)warning.innerHTML=familyOwnershipWarning(r,true);
 await commit(r,'پاسخ «'+r.familyOwnershipDecision+'» سرپرست اداری ذخیره شد.');
}
function confirmPreviousHousing(r){
 if(r.applicationDetails?.familyOwnership==='بله'&&r.familyOwnershipDecision!=='بله'){
  const warning=document.getElementById('familyOwnershipWarning');
  if(warning){warning.innerHTML=familyOwnershipWarning(r,true);warning.scrollIntoView({behavior:'smooth',block:'center'});}
  toast('برای ادامه، پاسخ «بله» سرپرست اداری به هشدار مالکیت اعضای خانواده لازم است.');return false;
 }
 if(r.applicationDetails?.previousGroupHousing!=='بله' || r.previousHousingConfirmed)return true;
 const warning=document.getElementById('previousHousingWarning');
 if(warning){warning.innerHTML=previousHousingWarning(r,true);warning.scrollIntoView({behavior:'smooth',block:'center'});}
 toast('برای ادامه، پاسخ «بله» سرپرست اداری به هشدار سابقه تسهیلات لازم است.');
 return false;
}
function formatMoneyInput(input){const raw=normalizeMoney(input.value);if(/^\d+$/.test(raw)&&Number.isSafeInteger(Number(raw))){const pos=input.selectionStart;const right=pos===null?0:normalizeMoney(input.value.slice(pos)).length;input.value=persianDigits(raw.replace(/^0+(?=\d)/,'').replace(/\B(?=(\d{3})+(?!\d))/g,','));if(document.activeElement===input&&pos!==null){let p=input.value.length,n=0;while(p>0&&n<right){p--;if(/[۰-۹]/.test(input.value[p]))n++;}input.setSelectionRange(p,p);}}}
function validateApplicationDetails(r){
 const d=r.applicationDetails||{};
 if(registryNeedsNotes(d.registryOwnership)&&!String(d.registryOwnershipExplanation||'').trim()){toast('ملاحظات ثبت من را وارد کنید.');focusApplicationField('registryOwnershipExplanation');return false}
 for(const f of housingFields){if(!String(d[f.key]??'').trim()||(f.options&&!f.options.includes(d[f.key])&&!(f.key==='registryOwnership'&&!r.otpBeforeDocuments&&!['draft','unknown'].includes(r.state)&&['استفاده شده است','استفاده نشده است','سایر'].includes(d[f.key])))){toast('لطفاً «'+f.label+'» را تکمیل کنید.');focusApplicationField(f.key);return false}}
 for(const f of financialFields){const v=String(d[f.key]??'');if(!/^\d+$/.test(v)||!Number.isSafeInteger(Number(v))){toast('برای «'+f.label+'» مبلغ صحیح و غیرمنفی به تومان وارد کنید.');focusApplicationField(f.key);return false}}
 for(const f of assessmentFields.filter(f=>f.key!=='remarks')){if(!String(d[f.key]??'').trim()){toast('لطفاً «'+f.label+'» را تکمیل کنید.');focusApplicationField(f.key);return false}}
 return true;
}
function focusApplicationField(key){const el=document.getElementById('detail-'+key);if(el){el.focus();el.scrollIntoView({behavior:'smooth',block:'center'})}}
