'use strict';
function decisionTimelineEntries(r,includeFiles=true){
 const entries=[];
 const add=(at,role,text,name,html='')=>{if(!text&&!html)return;entries.push({at:at||0,role,text:text||'',html,name:historyActorName(r,{actor:role,actorName:name||(r.history||[]).find(x=>x.actor===role&&x.actorName&&x.actorName!=='[پنهان]')?.actorName})||'نام ثبت‌کننده ثبت نشده است'});};
 const admin=roleInfo.admin[0],hr=roleInfo.hr[0],executive=roleInfo.executive[0];
 for(const d of r.gateDecisions||[])add(d.at,roleInfo.officer[0],(d.allow?'مجوز شروع گردش پس از عدم احراز':'رد شروع گردش و ختم پرونده')+'\nنظر: '+d.opinion,d.by,includeFiles&&d.files?.length?workflowFileRows(d.files,'',false):'');
 for(const event of r.history||[]){
  const gate=/^(صدور مجوز شروع گردش و بازگشت به سرپرست اداری|عدم صدور مجوز و ختم درخواست)؛ نظر: ([\s\S]+)$/.exec(event.text||'');
  if(gate&&event.actor===roleInfo.officer[0]&&!(r.gateDecisions||[]).some(d=>d.allow===gate[1].startsWith('صدور')&&d.opinion===gate[2]))add(event.at,event.actor,gate[1]+'\nنظر: '+gate[2],event.actorName);
 }
 if(r.initialApplicantAt)add(r.initialApplicantAt,'متقاضی','تأیید اطلاعات اولیه با کد نمایشی',r.person?.name);
 for(const x of r.exceptionActions||[])add(x.at,x.by,({forward:'ارجاع استثنایی به مقام اجرایی',refer:'ارجاع استثنایی به مدیر سرمایه انسانی',continue:'مجوز ادامه بررسی استثنایی',close:'بستن درخواست استثنایی'}[x.action]||x.action)+'\nنظر: '+x.opinion,x.name);
 if(r.exceptionWorkgroupOpinion)add(r.exceptionWorkgroupAt,hr,'نظر کارگروه درباره درخواست غیرمشمول:\n'+r.exceptionWorkgroupOpinion);
 if(r.exceptionDecision && !(r.exceptionActions||[]).some(x=>['continue','close'].includes(x.action)&&x.opinion===r.exceptionDecision))add(r.exceptionApproval?.at||r.exceptionClosedAt||r.exceptionWorkgroupAt,hr,'تصمیم مدیر سرمایه انسانی درباره استثنا:\n'+r.exceptionDecision);
 if(r.applicantAt)add(r.applicantAt,'متقاضی','تأیید اطلاعات و مدارک با کد نمایشی',r.person?.name);
 if(r.withdrawAt)add(r.withdrawAt,'متقاضی','انصراف صریح از درخواست\n'+(r.withdrawReason||'بدون توضیح'),r.person?.name);
 const initialExecutive=r.executiveInitialDecision||(r.otpBeforeDocuments&&r.applicantAt&&(!r.executiveAt||r.executiveAt>r.applicantAt)?(r.history||[]).filter(x=>x.at<=r.applicantAt&&(x.text||'').startsWith('تأیید درخواست توسط بالاترین مقام اجرایی واحد')).at(-1):null);
 if(initialExecutive)add(initialExecutive.at,executive,'تأیید اولیه درخواست\nنظر: '+(initialExecutive.reason||initialExecutive.text?.split('؛ دلیل: ')[1]||'بدون توضیح تکمیلی'),initialExecutive.by||initialExecutive.actorName);
 if(r.executiveAt)add(r.executiveAt,executive,(r.executiveApproved===false||r.state==='executive_rejected'?'عدم تأیید درخواست':'تأیید درخواست')+'\nنظر: '+(r.executiveReason||'بدون توضیح تکمیلی'),r.executiveBy);
 if(r.workgroupReviewed)add(r.hrInitialOpinionAt,hr,'نظر کارگروه: '+r.workgroupOpinion,r.hrInitialBy);
 if(r.hrInitialOpinionAt||r.hrInitialOpinion)add(r.hrInitialOpinionAt,hr,(r.hrRejectedStage==='initial'?'رد درخواست در بررسی اولیه':r.otpBeforeDocuments?'تأیید اولیه و ارجاع به سرپرست اداری برای بارگذاری مدارک':'تأیید اولیه و ارجاع به تحقیقات')+'\nنظر: '+(r.hrInitialOpinion||'بدون توضیح تکمیلی')+(r.creditAmount?'\nمبلغ مصوب: '+Number(r.creditAmount).toLocaleString('fa-IR')+' ریال':''),r.hrInitialBy);
 if(r.hrPostDocumentsAt)add(r.hrPostDocumentsAt,hr,'تأیید مدارک و ارجاع به کارشناس تحقیقات'+(r.hrPostDocumentsOpinion?'\nنظر: '+r.hrPostDocumentsOpinion:'')+(r.hrPostDocumentsWorkgroupOpinion?'\nنظر کارگروه: '+r.hrPostDocumentsWorkgroupOpinion:''));
 if(r.investigation)add(r.investigation.at,roleInfo.investigation[0],ROLE==='hr'?'نتیجه بررسی: '+r.investigation.result+'\nنظر: '+r.investigation.opinion:investigationRestrictedText,r.investigation.by);
 if(r.finalWorkgroupReviewed)add(r.finalWorkgroupAt,hr,'نظر کارگروه در مرحله تصمیم نهایی: '+r.finalWorkgroupOpinion);
 if(r.hrDecision&&r.hrRejectedStage!=='initial')add(r.hrDecisionAt,hr,(r.state==='hr_rejected'?'عدم تأیید درخواست':'تأیید و ارجاع به کارشناس اداری')+'\nنظر: '+r.hrDecision);
 for(const a of r.officerActivities||[])add(a.at,roleInfo.officer[0],'گزارش: '+a.title+'\n'+(a.description||'بدون شرح'),a.by);
 if(r.officerDirectHandoff&&r.activitiesSentAt)add(r.activitiesSentAt,roleInfo.officer[0],'ارسال مستقیم به سرپرست اداری برای بارگذاری اسناد مالکیت یا ساخت مسکن');
 if(r.bankReport)add(r.bankReport.at,roleInfo.officer[0],'گزارش واریز: '+(r.bankReport.payment||'')+'\nهماهنگی با بانک: '+(r.bankReport.coordination||''),r.bankReport.by);
 for(const round of r.correctionRounds||[]){
 const snapshot=round.snapshot||{};
 if(snapshot.executiveAt&&snapshot.executiveAt!==r.executiveAt)add(snapshot.executiveAt,executive,(snapshot.executiveApproved===false?'عدم تأیید درخواست':'تأیید درخواست')+'\nنظر: '+(snapshot.executiveReason||'بدون توضیح تکمیلی'),snapshot.executiveBy);
 add(round.at,roleInfo[round.role]?.[0]||round.role,'بازگشت برای اصلاح\nدلیل: '+round.reason,round.by);
 if(round.resubmittedAt)add(round.resubmittedAt,admin,'ثبت اصلاحات و ارسال مجدد به مقام اجرایی\nشرح اصلاحات: '+(round.response||''));
 }
 for(const note of r.evidenceAdminNotes||[])add(note.at,admin,'توضیحات سرپرست اداری درباره اسناد مالکیت یا ساخت مسکن:\n'+note.text,note.by);
 const evidenceRounds=r.evidenceRounds||[],roundDocIds=new Set();
 for(const [i,round] of evidenceRounds.entries()){
  const documents=round.documents||[];for(const d of documents)if(d.id)roundDocIds.add(d.id);
  const filesHtml=includeFiles&&typeof evidenceTimelineFiles==='function'?evidenceTimelineFiles(documents):'';
  add(round.submittedAt,admin,'ارسال اسناد مالکیت یا ساخت مسکن به مدیر سرمایه انسانی — نوبت '+(i+1).toLocaleString('fa-IR')+(round.adminDescription?'\nتوضیحات: '+round.adminDescription:''),round.submittedBy,filesHtml);
  if(round.reviewedAt)add(round.reviewedAt,hr,(round.result==='finish'?'تأیید اسناد مالکیت یا ساخت مسکن و پایان و اتمام درخواست':'بازگشت اسناد مالکیت یا ساخت مسکن به سرپرست اداری برای اصلاح')+'\nنظر / دلیل: '+(round.note||'بدون توضیح تکمیلی'),round.reviewedBy);
 }
 const unsubmittedEvidence=(r.facilityEvidence||[]).filter(d=>!d.id||!roundDocIds.has(d.id));
 if(unsubmittedEvidence.length)add(Math.max(...unsubmittedEvidence.map(d=>d.at||0)),admin,'اسناد مالکیت یا ساخت مسکن ثبت‌شده',unsubmittedEvidence[0].by,includeFiles&&typeof evidenceTimelineFiles==='function'?evidenceTimelineFiles(unsubmittedEvidence):'');
 if(r.completedAt&&!(r.evidenceRounds||[]).some(x=>x.result==='finish'))add(r.completedAt,hr,'پایان و اتمام درخواست\n'+(r.evidenceReviewNote||''));
 for(const x of r.history||[])if(/مشاهده.*گزارش|گزارش.*مشاهده|ثبت سند مثبته|حذف سند مثبته/.test(x.text))add(x.at,x.actor,x.text,x.actorName);
 const seen=new Set();for(let i=entries.length-1;i>=0;i--){const key=JSON.stringify([entries[i].at,entries[i].role,entries[i].text]);if(seen.has(key))entries.splice(i,1);else seen.add(key);}
 return entries.sort((a,b)=>a.at-b.at);
}
function decisionTimeline(r){
 const entries=decisionTimelineEntries(r);
 return entries.length?'<ol class="decision-timeline">'+entries.map(x=>'<li class="note" style="margin-block:12px;border-inline-start:4px solid #2563eb"><b style="color:#1d4ed8">'+esc(x.role)+'</b><div>نام و نام خانوادگی: <strong style="color:#9d174d">'+esc(x.name)+'</strong></div><small>'+(x.at?fa(x.at):'زمان ثبت موجود نیست')+'</small><div style="white-space:pre-wrap;margin-top:8px">'+esc(x.text)+'</div>'+x.html+'</li>').join('')+'</ol>':'<p class="muted">هنوز نظر یا تصمیمی ثبت نشده است.</p>';
}
