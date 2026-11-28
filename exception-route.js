'use strict';
function caseHistory(r){const entries=r.history||[];return '<details class="case-history case-event-log"><summary>لاگ‌ها و سابقه گردش پرونده <span class="history-count">('+entries.length.toLocaleString('fa-IR')+' رویداد)</span></summary><div class="case-history-content">'+(entries.length?entries.map(x=>officerReportHistoryEntry(r,x)).join(''):'<p class="muted">هنوز رویدادی ثبت نشده است.</p>')+'</div></details>';}
// Explicit exception route: eligibility evidence never changes to eligible.
Object.assign(titles,{exception:'عدم احراز؛ منتظر تصمیم سرپرست اداری',exception_executive:'بررسی استثنا؛ بالاترین مقام اجرایی واحد',exception_hr:'تصمیم استثنا؛ مدیر سرمایه انسانی',exception_closed:'بسته‌شده با تصمیم مدیر سرمایه انسانی'});
const exceptionOwner=owner;owner=r=>({exception:'سرپرست اداری',exception_executive:'بالاترین مقام اجرایی واحد',exception_hr:'مدیر سرمایه انسانی',exception_closed:'پایان؛ بسته‌شده توسط مدیر سرمایه انسانی'})[r.state]||exceptionOwner(r);
function eligibilityWarning(r){if(!r.checked||r.eligible!==false)return '';const reasons=[r.otpBeforeDocuments&&r.applicationDetails?.registryOwnership!==registryStatuses[0]?'استعلام ثبت من مثبت است یا نیاز به بررسی بیشتر دارد':'',!tenureEligible(r)?'سابقه کمتر از '+minimumTenure(r).toLocaleString('fa-IR')+' سال':'',r.person?.loan?'سابقه تسهیلات مسکن':'',r.person?.active?'درخواست در حال گردش':''].filter(Boolean).join('، ');return '<div class="eligibility-warning" role="alert"><div class="heroicon" role="img" aria-label="فاقد شرایط" style="color:#b91c1c;background:#fee2e2">✕</div><b>اخطار: متقاضی طبق استعلام‌های اولیه واجد شرایط وام نبوده است.</b><p>'+esc(reasons||'عدم احراز شرایط اولیه')+'</p><p>ارجاع یا مجوز ادامه، نتیجه استعلام را تغییر نمی‌دهد.'+(r.exceptionApproval?' مدیر سرمایه انسانی مجوز ادامه بررسی را ثبت کرده است.':'')+'</p></div>';}
function exceptionWorkgroupFields(r){return '<label class="checkbox"><input id="exceptionWorkgroupReviewed" type="checkbox" '+(r.exceptionWorkgroupReviewed?'checked':'')+' onchange="document.getElementById(\'exceptionWorkgroupBox\').classList.toggle(\'hidden\',!this.checked)"><span>درخواست غیرمشمول در کارگروه بررسی شده است</span></label><div id="exceptionWorkgroupBox" class="'+(r.exceptionWorkgroupReviewed?'':'hidden')+'">'+field('نظر کارگروه درباره ادامه استثنایی یا بستن درخواست','exceptionWorkgroupOpinion','textarea',r.exceptionWorkgroupOpinion||'')+'</div>';}
const exceptionSummary=decisionSummary;decisionSummary=r=>eligibilityWarning(r)+exceptionSummary(r);
const exceptionSteps=steps;steps=function(r){if(['exception','exception_executive','exception_hr','exception_closed'].includes(r.state)){const labels=['سرپرست اداری','بالاترین مقام اجرایی واحد','مدیر سرمایه انسانی'];const n={exception:0,exception_executive:1,exception_hr:2,exception_closed:2}[r.state];return '<div class="steps">'+labels.map((t,i)=>'<div class="step '+(i<=n?'done':'')+'"'+(i===n?' aria-current="step"':'')+'><i>'+(i+1).toLocaleString('fa-IR')+'</i>'+t+'</div>').join('')+'</div>';}return exceptionSteps(r);};
const exceptionRender=renderForm;renderForm=function(){exceptionRender();const r=current;if(!r)return;const relevant=['exception','exception_executive','exception_hr','exception_closed'].includes(r.state);if(relevant){let buttons='';if(ROLE==='admin'&&r.state==='exception')buttons=actions([['ارسال با اخطار به بالاترین مقام اجرایی واحد',"exceptionAction('forward')"]]);if(ROLE==='executive'&&r.state==='exception_executive')buttons=actions([['ارسال با اخطار به مدیر سرمایه انسانی',"exceptionAction('refer')"]]);if(ROLE==='hr'&&r.state==='exception_hr')buttons=actions([['مجوز ادامه بررسی و دریافت مدارک',"exceptionAction('continue')"],['بستن درخواست',"exceptionAction('close')",'decision-reject']]);$('formBody').innerHTML=(buttons?'<section class="active-role-box"><h3>'+esc(roleInfo[ROLE][0])+'</h3>'+field('نظر و دلیل ارجاع یا تصمیم','exceptionOpinion')+(ROLE==='hr'&&r.state==='exception_hr'?exceptionWorkgroupFields(r):'')+buttons+'</section>':'')+personInfo(r)+checks(r)+decisionSummary(r)+caseHistory(r);}else if(r.checked&&r.eligible===false){if(!$('formBody').querySelector('.eligibility-warning'))$('formBody').insertAdjacentHTML('beforeend',eligibilityWarning(r));if(ROLE==='applicant'&&r.state==='awaiting_documents'){const title=$('formBody').querySelector('.hero h2');if(title)title.textContent='مجوز ادامه بررسی استثنایی صادر شده است';}}};
async function exceptionAction(action){if(busy||!current)return;const guards={forward:['admin','exception'],refer:['executive','exception_executive'],continue:['hr','exception_hr'],close:['hr','exception_hr']};const g=guards[action];if(!g||ROLE!==g[0]||current.state!==g[1]||current.eligible!==false)return;const opinion=$('exceptionOpinion')?.value.trim();if(!opinion){toast('نظر و دلیل ارجاع یا تصمیم الزامی است.');return;}const reviewed=ROLE==='hr'&&!!$('exceptionWorkgroupReviewed')?.checked;const workgroupOpinion=reviewed?$('exceptionWorkgroupOpinion')?.value.trim():'';if(reviewed&&!workgroupOpinion){toast('نظر کارگروه درباره درخواست غیرمشمول الزامی است.');return;}if(!confirm('متقاضی واجد شرایط اولیه نیست؛ این اقدام با حفظ اخطار ثبت شود؟'))return;const r=structuredClone(current);const at=Date.now();if(ROLE==='hr'){r.exceptionWorkgroupReviewed=reviewed;r.exceptionWorkgroupOpinion=workgroupOpinion||'';r.exceptionWorkgroupAt=reviewed?at:null;}r.exceptionRoute=true;r.exceptionActions=r.exceptionActions||[];r.exceptionActions.push({action,opinion,by:roleInfo[ROLE][0],name:roleInfo[ROLE][1],at});if(action==='forward')r.state='exception_executive';if(action==='refer')r.state='exception_hr';if(action==='continue'){r.exceptionApproval={opinion,at,by:roleInfo[ROLE][0]};r.exceptionDecision=opinion;r.state='awaiting_documents';}if(action==='close'){r.exceptionDecision=opinion;r.exceptionClosedAt=at;r.state='exception_closed';}log(r,'اخطار عدم احراز محفوظ است؛ '+({forward:'ارجاع استثنا به بالاترین مقام اجرایی واحد',refer:'ارجاع استثنا به مدیر سرمایه انسانی',continue:'مجوز ادامه بررسی و دریافت مدارک',close:'بستن درخواست استثنا'}[action])+'؛ '+opinion);busy=true;try{if(await commit(r,'تصمیم با حفظ اخطار ثبت شد.'))renderForm();}finally{busy=false;}}
const exceptionDashboard=dashboard;dashboard=function(){exceptionDashboard();const actionable={admin:'exception',executive:'exception_executive',hr:'exception_hr'}[ROLE];if(actionable){const metric=document.querySelectorAll('.metric b')[1];if(metric)metric.textContent=visible().filter(r=>r.state===actionable||owner(r)===roleInfo[ROLE][0]).length.toLocaleString('fa-IR');}};

function registeredSection(r,title,html,{initialChecks=false,smsHistory=false}={}){if(!html||(!initialChecks&&!smsHistory&&['draft','unknown'].includes(r.state)))return html;const count=title==='نظرات و تصمیم‌های ثبت‌شده'?(html.match(/<li class="note\b/g)||[]).length:null;const countLabel=count===null?'':' <span class="history-count">(تعداد: '+count.toLocaleString('fa-IR')+')</span>';return '<details '+(initialChecks?'data-initial-checks ':smsHistory?'data-sms-history ':'')+(['awaiting_evidence','evidence_correction','awaiting_evidence_review','completed'].includes(r.state)?'open ':'')+'class="case-history registered-section"><summary>'+esc(title)+countLabel+'</summary><div class="case-history-content">'+html+'</div></details>';}
const originalRegisteredDocs=readDocs;readDocs=function(r){return registeredSection(r,'مدارک پیوست',originalRegisteredDocs(r));};
const originalRegisteredChecks=checks;checks=function(r){
 const result=r.person&&originalRegisteredChecks(r);
 return registeredSection(r,'استعلام شرایط اولیه',result||'<p class="note">هنوز نتیجه‌ای برای استعلام شرایط اولیه ثبت نشده است.</p>',{initialChecks:true});
};
const originalRegisteredSms=smsBox;smsBox=function(r){return registeredSection(r,'پیامک‌های اطلاع‌رسانی‌شده',originalRegisteredSms(r)||'<p class="note">هنوز پیامک اطلاع‌رسانی برای این پرونده ثبت نشده است.</p>',{smsHistory:true});};
const caseAccordionOrder=['مشخصات فردی متقاضی','اطلاعات مربوط به وضعیت مسکن','اطلاعات مالی','ارزیابی و ملاحظات','استعلام شرایط اولیه','پیامک‌های اطلاع‌رسانی‌شده','مدارک پیوست','اصلاح پیوست‌ها و مدارک','نظرات و تصمیم‌های ثبت‌شده'];
function caseAccordionRank(detail){
 const title=detail.querySelector(':scope > summary')?.textContent.trim()||'';
 const rank=caseAccordionOrder.findIndex(prefix=>title.startsWith(prefix));
 return rank<0?caseAccordionOrder.length:rank;
}
const historyRenderForm=renderForm;
renderForm=function(){
 historyRenderForm();
 const body=$('formBody');if(!current||!body)return;
 // Specialized role forms may omit the checks. Include them once before sorting and numbering.
 if(!body.querySelector('details[data-initial-checks]'))body.insertAdjacentHTML('beforeend',checks(current));
 if(!body.querySelector('details[data-sms-history]'))body.insertAdjacentHTML('beforeend',smsBox(current));
 const registration=body.parentElement.querySelector('details#registrationDetails');
 const all=Array.from(body.querySelectorAll('details')).filter(d=>!d.parentElement.closest('details'));
 let history=all.find(d=>d.classList.contains('case-event-log'));
  // Keep the log visible to the administrative and applicant workbenches.
  if(!history&&current&&['admin','applicant'].includes(ROLE)){body.append(document.createRange().createContextualFragment(caseHistory(current)));history=Array.from(body.querySelectorAll('details.case-event-log')).at(-1);}
 // Keep the registration accordion first, then other accordions.
 // In the administrative form, place the case history immediately above the action controls.
 const accordions=all.filter(d=>d!==history&&d!==registration).sort((a,b)=>caseAccordionRank(a)-caseAccordionRank(b));
 const context = body.querySelector(':scope > .case-context');
 if(context){body.append(context);if(context.previousElementSibling)context.style.marginBlockStart='24px';}
 const destination = context || body;
 const ordered=[registration,...accordions,history].filter(Boolean);
 ordered.forEach((detail,i)=>{
  destination.append(detail);
  detail.querySelector(':scope > summary')?.prepend((i+1).toLocaleString('fa-IR')+' ـ ');
 });
 if(ROLE==='applicant'&&current.state==='awaiting_applicant'){
  const confirmation=body.querySelector('#applicantDocumentConfirmation');
  if(confirmation)body.append(confirmation);
 }
 if(ROLE==='admin'){
  if(current.state==='awaiting_documents'){
   const receipt=body.querySelector('#documentReceiptControls');
   if(receipt)body.append(receipt);
  }
  const panels=Array.from(body.querySelectorAll('.actions, .action-bar, .form-actions, [data-form-action-panel], #correctionReasonPanel'));
  panels.filter(panel=>!panel.closest('[data-evidence-editor]')).forEach(panel=>{
   if(current.state==='awaiting_admin_correction'&&ordered.length&&panel.querySelector('button[onclick="saveHousingCorrection(false)"]'))ordered[0].before(panel);
   else body.append(panel);
  });
 }
};
if(typeof view!=='undefined'&&view==='dashboard')dashboard();
