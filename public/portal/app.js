const months=["December 2026","November 2026","October 2026","September 2026","August 2026","July 2026","June 2026","May 2026","April 2026","March 2026","February 2026","January 2026"];
const STORAGE_KEY="nisReturnsDemo_v1";
let state={selectedMonth:null,submissions:[],messages:[]};
let portalRole = "company";
try{const saved=JSON.parse(localStorage.getItem(STORAGE_KEY)||"{}");state.submissions=saved.submissions||[];state.messages=saved.messages||[]}catch(e){}
const $=id=>document.getElementById(id);
const save=()=>localStorage.setItem(STORAGE_KEY,JSON.stringify({submissions:state.submissions,messages:state.messages}));
const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const toast=msg=>{const t=$("toast");t.textContent=msg;t.classList.add("show");setTimeout(()=>t.classList.remove("show"),2800)};
const getSub=m=>state.submissions.find(x=>x.month===m);
function renderMonths(){ $("monthGrid").innerHTML=months.map(m=>{const s=getSub(m);let tag=s?`<span class="status-tag ${s.status==="Approved"?"green":s.status==="Queried"?"red":"blue"}">${esc(s.status)}</span>`:'<span class="status-tag">Ready to upload</span>';return `<article class="month-card ${s?"done":""}"><div class="month-top"><div class="month-icon">${s?"✓":"⇧"}</div>${tag}</div><h3>${m}</h3><p>${s?"Return submitted · "+esc(s.date):"Click to upload return"}</p><button data-upload="${m}">${s?"View submission":"⇧ Upload Now"}</button></article>`}).join("");$("submittedCount").textContent=state.submissions.length;$("pendingCount").textContent=12-state.submissions.filter(s=>s.status==="Approved").length;}
function statusClass(s){return s==="Approved"?"green":s==="Queried"?"red":s==="Submitted"?"blue":""}
function renderCompanyTable(){const q=($("companyReturnSearch").value||"").toLowerCase(),f=$("companyStatusFilter").value;const rows=months.filter(m=>m.toLowerCase().includes(q)).map(m=>{const s=getSub(m);const status=s?s.status:"Pending";if(f!=="all"&&status!==f)return "";return `<tr><td>${m}</td><td>${s?`${s.data?.b1?.length||0} records`:"—"}</td><td>${s?`${s.data?.b2?.length||0} records`:"—"}</td><td>${s?"Auto-generated":"—"}</td><td><span class="status-tag ${statusClass(status)}">${status}</span></td><td>${s?`<button class="table-action" data-details="${m}">View</button>`:`<button class="table-action" data-upload="${m}">Upload</button>`}</td></tr>`}).join("");$("companyReturnsTable").innerHTML=rows||'<tr><td colspan="6">No matching reporting periods.</td></tr>'}
function renderAdmin(){const q=($("adminSearch")?.value||"").toLowerCase(),f=$("adminFilter")?.value||"all";const list=state.submissions.filter(s=>(s.company+" "+s.month).toLowerCase().includes(q)&&(f==="all"||s.status===f));$("adminTable").innerHTML=list.map(s=>`<tr><td>${esc(s.company)}</td><td>${esc(s.month)}</td><td>${esc(s.date)}</td><td>${s.data?.b1?.length||0} B1 records; ${s.data?.b2?.length||0} B2 quota records</td><td><span class="status-tag ${statusClass(s.status)}">${esc(s.status)}</span></td><td><button class="table-action" data-review="${esc(s.month)}" data-action="approve">Approve</button> <button class="table-action" data-review="${esc(s.month)}" data-action="query">Query</button></td></tr>`).join("")||'<tr><td colspan="6">No submissions found. Submitted demo returns will appear here.</td></tr>';$("adminTotal").textContent=state.submissions.length;$("adminSubmitted").textContent=state.submissions.length;$("adminPending").textContent=state.submissions.filter(s=>s.status==="Submitted").length;$("adminAwaiting").textContent=state.submissions.filter(s=>s.status==="Submitted").length;$("adminQueried").textContent=state.submissions.filter(s=>s.status==="Queried").length;}
function renderReports(){const approved=state.submissions.filter(s=>s.status==="Approved").length;$("reportCompanies").textContent=state.submissions.length?new Set(state.submissions.map(s=>s.company)).size:0;$("reportSubmitted").textContent=state.submissions.length;$("reportApproved").textContent=approved;$("reportBars").innerHTML=months.slice().reverse().map(m=>{const n=state.submissions.filter(s=>s.month===m).length;return `<div class="bar-row"><span>${m.split(" ")[0]}</span><div class="bar-track"><div class="bar-fill" style="width:${n?100:0}%"></div></div><b>${n}</b></div>`}).join("")}
function renderAll(){renderMonths();renderCompanyTable();renderAdmin();renderReports()}
function showView(view){document.querySelectorAll(".page").forEach(p=>p.classList.add("hidden"));$(view+"View").classList.remove("hidden");document.querySelectorAll(".nav-link").forEach(b=>b.classList.toggle("active",b.dataset.view===view));const role = portalRole;$("crumb").textContent=(role==="admin"?"NIS Administrator":"Company")+" | "+({dashboard:"Dashboard",profile:"Business Profile",quota:"Expatriate Quota",returns:"Monthly Returns",messages:"Messages",review:"Review Submissions",reports:"Statistics & Reports",support:"Contact Support"}[view]||"Dashboard");if(view==="review")renderAdmin();if(view==="reports")renderReports();$("sidebar").classList.remove("open")}
function openUpload(month){state.selectedMonth=month;b1Entries=[];b2Entries=[];$("modalMonth").textContent=month;$("modalTitle").textContent="Complete Monthly NIS Returns";$("uploadError").textContent="";$("directReturnForm").reset();$("b2Granted").value="0";$("b2Utilised").value="0";refreshB1();refreshB2();setTab("b1");$("uploadModal").classList.remove("hidden")}
function closeUpload(){$("uploadModal").classList.add("hidden")}
document.addEventListener("click",e=>{const nav=e.target.closest("[data-view]");if(nav)showView(nav.dataset.view);const go=e.target.closest("[data-goto]");if(go)showView(go.dataset.goto);const up=e.target.closest("[data-upload]");if(up)openUpload(up.dataset.upload);const details=e.target.closest("[data-details]");if(details){const s=getSub(details.dataset.details);toast(s?`${s.month}: ${s.status}. B1 records: ${s.data?.b1?.length||0}; B2 records: ${s.data?.b2?.length||0}`:"No submission found")}const rev=e.target.closest("[data-review]");if(rev){const s=getSub(rev.dataset.review);if(!s)return;s.status=rev.dataset.action==="approve"?"Approved":"Queried";s.reviewedAt=new Date().toLocaleDateString();save();renderAll();toast(`${s.month} marked ${s.status.toLowerCase()}.`)}const temp=e.target.closest("[data-template]");if(temp)downloadTemplate(temp.dataset.template)});
$("menuBtn").addEventListener("click",()=>$("sidebar").classList.toggle("open"));
$("closeModal").onclick=closeUpload;$("cancelUpload").onclick=closeUpload;$("uploadModal").addEventListener("click",e=>{if(e.target===$("uploadModal"))closeUpload()});
function validFile(file,extensions){if(!file)return false;return extensions.some(x=>file.name.toLowerCase().endsWith(x))}

let b1Entries=[],b2Entries=[];
function val(id){return ($(id)?.value||"").trim()}
function num(id){return Math.max(0,Number($(id)?.value||0))}
function setTab(tab){document.querySelectorAll(".return-tab").forEach(x=>x.classList.toggle("active",x.dataset.tab===tab));document.querySelectorAll(".entry-section").forEach(x=>x.classList.toggle("active",x.id==="entry"+tab.toUpperCase()));if(tab==="b3"||tab==="b4")refreshGeneratedSummaries()}
function refreshB1(){const body=$("b1Rows");body.innerHTML=b1Entries.length?b1Entries.map((x,i)=>`<tr><td>${esc(x.name)}</td><td>${esc(x.sex)}</td><td>${esc(x.nationality)}</td><td>${esc(x.passport)}</td><td>${esc(x.quota)}</td><td><button type="button" class="row-remove" data-remove-b1="${i}">Remove</button></td></tr>`).join(""):'<tr><td colspan="6" class="empty-row">No expatriates added yet.</td></tr>';refreshGeneratedSummaries()}
function refreshB2(){const body=$("b2Rows");body.innerHTML=b2Entries.length?b2Entries.map((x,i)=>`<tr><td>${esc(x.position)}</td><td>${x.granted}</td><td>${x.utilised}</td><td>${Math.max(0,x.granted-x.utilised)}</td><td>${esc(x.expName)}</td><td>${esc(x.underName)}</td><td>${esc(x.underQual)}</td><td><button type="button" class="row-remove" data-remove-b2="${i}">Remove</button></td></tr>`).join(""):'<tr><td colspan="8" class="empty-row">No quota records added yet.</td></tr>';refreshGeneratedSummaries()}
function addB1(){const name=val("b1Name"),sex=val("b1Sex"),nationality=val("b1Nationality");if(!name||!sex||!nationality){$("uploadError").textContent="B1 requires the expatriate's name, sex and nationality.";return}b1Entries.push({name,sex,dob:val("b1Dob"),nationality,passport:val("b1Passport"),arrival:val("b1Arrival"),cer:val("b1Cer"),quota:val("b1Quota"),status:val("b1Status"),issued:val("b1Issued"),expiry:val("b1Expiry"),location:val("b1Location")});["b1Name","b1Sex","b1Dob","b1Nationality","b1Passport","b1Arrival","b1Cer","b1Quota","b1Status","b1Issued","b1Expiry","b1Location"].forEach(id=>$(id).value="");$("uploadError").textContent="";refreshB1()}
function addB2(){const position=val("b2Position"),granted=num("b2Granted"),utilised=num("b2Utilised");if(!position){$("uploadError").textContent="Enter the approved expatriate quota position for this B2 record.";return}if(utilised>granted){$("uploadError").textContent="Number utilised cannot exceed number granted.";return}b2Entries.push({position,reference:val("b2Reference"),granted,years:val("b2Years"),utilised,expiry:val("b2Expiry"),expName:val("b2ExpName"),underName:val("b2UnderName"),underQual:val("b2UnderQual")});["b2Position","b2Reference","b2Years","b2Expiry","b2ExpName","b2UnderName","b2UnderQual"].forEach(id=>$(id).value="");$("b2Granted").value="0";$("b2Utilised").value="0";$("uploadError").textContent="";refreshB2()}
function refreshGeneratedSummaries(){if(!$("b3AutoSummary"))return;const counts={};b1Entries.forEach(x=>{counts[x.status]=(counts[x.status]||0)+1});const granted=b2Entries.reduce((a,x)=>a+x.granted,0),utilised=b2Entries.reduce((a,x)=>a+x.utilised,0);const statusHtml=Object.entries(counts).map(([k,v])=>`<div class="summary-chip"><span>${esc(k||"Immigration status not specified")}</span><b>${v}</b></div>`).join("");$("b3AutoSummary").innerHTML=`<div class="summary-chip"><span>Residence Permit Form A</span><b>${counts["Residence Permit Form A"]||0}</b></div><div class="summary-chip"><span>Residence Permit Form B</span><b>${counts["Residence Permit Form B"]||0}</b></div><div class="summary-chip"><span>ECOWAS Residence Card</span><b>${counts["ECOWAS Residence Card"]||0}</b></div><div class="summary-chip"><span>Temporary Work Permit</span><b>${counts["Temporary Work Permit"]||0}</b></div><div class="summary-chip"><span>Visiting Business Visa</span><b>${counts["Visiting Business Visa"]||0}</b></div><div class="summary-chip"><span>Total expatriates entered in B1</span><b>${b1Entries.length}</b></div><div class="summary-chip"><span>Total approved quota positions in B2</span><b>${granted}</b></div><div class="summary-chip"><span>Total utilised / unused</span><b>${utilised} / ${Math.max(0,granted-utilised)}</b></div><div class="summary-chip"><span>Other / unspecified status entries</span><b>${b1Entries.filter(x=>!["Residence Permit Form A","Residence Permit Form B","ECOWAS Residence Card","Temporary Work Permit","Visiting Business Visa"].includes(x.status)).length}</b></div>`;const byNat={};b1Entries.forEach(x=>{const k=x.nationality||"Not specified";if(!byNat[k])byNat[k]={male:0,female:0,total:0};byNat[k].total++;if(x.sex==="Male")byNat[k].male++;if(x.sex==="Female")byNat[k].female++});$("b4AutoSummary").innerHTML=Object.entries(byNat).length?`<div class="table-wrap"><table><thead><tr><th>Nationality</th><th>Male</th><th>Female</th><th>Total</th><th>Non-aliens</th></tr></thead><tbody>${Object.entries(byNat).map(([k,v])=>`<tr><td>${esc(k)}</td><td>${v.male}</td><td>${v.female}</td><td>${v.total}</td><td>—</td></tr>`).join("")}</tbody></table></div><p class="small muted">Non-aliens is retained as a separate field from the supplied B4 template; its definition/entry rule should be confirmed by NIS before production.</p>`:'<p class="muted">Add expatriates in B1 to generate the nationality breakdown.</p>'}
function collectReturn(){const granted=b2Entries.reduce((a,x)=>a+x.granted,0),utilised=b2Entries.reduce((a,x)=>a+x.utilised,0);return {b1:[...b1Entries],b2:[...b2Entries],b3:{statusCounts:b1Entries.reduce((a,x)=>(a[x.status]=(a[x.status]||0)+1,a),{}),granted,utilised,unused:Math.max(0,granted-utilised),senior:num("b3Senior"),middle:num("b3Middle"),junior:num("b3Junior"),name:val("b3Name"),position:val("b3Position"),date:val("b3Date")},b4:Object.entries(b1Entries.reduce((a,x)=>{const k=x.nationality||"Not specified";a[k]??={male:0,female:0,total:0};a[k].total++;if(x.sex==="Male")a[k].male++;if(x.sex==="Female")a[k].female++;return a},{})).map(([nationality,v])=>({nationality,...v}))}}
function previewPrint(){const d=collectReturn();const month=state.selectedMonth;const company="ABC Energy Services Limited";const escp=esc;const b1rows=d.b1.map((x,i)=>`<tr><td>${i+1}</td><td>${escp(x.name)}</td><td>${escp(x.sex)}</td><td>${escp(x.dob)}</td><td>${escp(x.nationality)}</td><td>${escp(x.passport)}</td><td>${escp(x.arrival)}</td><td>${escp(x.cer)}</td><td>${escp(x.quota)}</td><td>${escp(x.status)}</td><td>${escp(x.issued)}</td><td>${escp(x.expiry)}</td><td>${escp(x.location)}</td></tr>`).join("");const b2rows=d.b2.map((x,i)=>`<tr><td>${escp(x.position)}</td><td>${escp(x.reference)}</td><td>${x.granted}</td><td>${escp(x.years)}</td><td>${x.utilised}</td><td>${x.granted-x.utilised}</td><td>${escp(x.expiry)}</td><td>${escp(x.expName)}</td><td>${escp(x.underName)}</td><td>${escp(x.underQual)}</td></tr>`).join("");const b4rows=d.b4.map(x=>`<tr><td>${escp(x.nationality)}</td><td>${x.male}</td><td>${x.female}</td><td>${x.total}</td><td>—</td></tr>`).join("");const status=d.b3.statusCounts;const doc=`<!doctype html><html><head><meta charset="utf-8"><title>NIS Monthly Returns ${month}</title><style>body{font:12px Arial,sans-serif;color:#111;margin:25px}h1,h2{text-align:center}h1{font-size:18px}h2{font-size:15px;margin-top:30px}p{text-align:center}table{border-collapse:collapse;width:100%;margin:12px 0 22px}th,td{border:1px solid #777;padding:5px;text-align:left;font-size:10px}th{background:#eee}.meta{margin:16px 0}.sign{margin-top:35px;display:flex;gap:70px}.sign span{border-top:1px solid #333;padding-top:5px;min-width:220px}@media print{button{display:none}}</style></head><body><h1>NIGERIA IMMIGRATION SERVICE</h1><p>MONTHLY EXPATRIATE STATUS AND STATISTICAL RETURNS</p><p><b>Company:</b> ${escp(company)} &nbsp; <b>Reporting month:</b> ${escp(month)}</p><h2>FORM NIS/CAR/B1 — RETURNS ON EXPATRIATES</h2><table><thead><tr><th>S/No</th><th>Name</th><th>Sex</th><th>Date of birth</th><th>Nationality</th><th>Passport No.</th><th>First arrival</th><th>CERPAC No.</th><th>Quota position</th><th>Immigration status</th><th>Date issued</th><th>Expiry</th><th>Location / travel</th></tr></thead><tbody>${b1rows}</tbody></table><h2>FORM NIS/CAR/B2 — QUOTA UTILISATION AND NIGERIAN UNDER-STUDIES</h2><table><thead><tr><th>Approved quota position</th><th>Reference no. / date granted</th><th>Number granted</th><th>Years</th><th>Utilised</th><th>Not utilised</th><th>Date to expire</th><th>Expatriate occupying position</th><th>Nigerian understudy</th><th>Qualification</th></tr></thead><tbody>${b2rows}</tbody></table><p><b>Total approved quota positions:</b> ${d.b3.granted} &nbsp; <b>Total utilised:</b> ${d.b3.utilised} &nbsp; <b>Not utilised:</b> ${d.b3.unused}</p><h2>FORM NIS/CAR/B3 — SUMMARY OF UTILISATION</h2><table><tbody><tr><th>Residence Permit Form A</th><td>${status["Residence Permit Form A"]||0}</td></tr><tr><th>Residence Permit Form B</th><td>${status["Residence Permit Form B"]||0}</td></tr><tr><th>ECOWAS Residence Card</th><td>${status["ECOWAS Residence Card"]||0}</td></tr><tr><th>Temporary Work Permit</th><td>${status["Temporary Work Permit"]||0}</td></tr><tr><th>Visiting Business Visa</th><td>${status["Visiting Business Visa"]||0}</td></tr><tr><th>Total expatriates in B1</th><td>${d.b1.length}</td></tr><tr><th>Approved quota positions</th><td>${d.b3.granted}</td></tr><tr><th>Utilised quota positions</th><td>${d.b3.utilised}</td></tr><tr><th>Quota positions not utilised</th><td>${d.b3.unused}</td></tr><tr><th>Nigerians in senior/managerial positions</th><td>${d.b3.senior}</td></tr><tr><th>Nigerians in middle managerial positions</th><td>${d.b3.middle}</td></tr><tr><th>Nigerians in junior level positions</th><td>${d.b3.junior}</td></tr><tr><th>Total Nigerian employees reported in these categories</th><td>${d.b3.senior+d.b3.middle+d.b3.junior}</td></tr></tbody></table><p><b>Person making these returns:</b> ${escp(d.b3.name)} &nbsp; <b>Position:</b> ${escp(d.b3.position)} &nbsp; <b>Date:</b> ${escp(d.b3.date)}</p><h2>FORM NIS/CAR/B4 — SUMMARY OF EXPATRIATES BY NATIONALITY</h2><table><thead><tr><th>S/No</th><th>Nationality</th><th>Male</th><th>Female</th><th>Total</th><th>Non-aliens</th></tr></thead><tbody>${b4rows}</tbody></table><p><b>Grand total:</b> ${d.b4.reduce((a,x)=>a+x.total,0)}</p><div class="sign"><span>Authorised company representative</span><span>Date / company stamp</span></div><p style="margin-top:35px">Generated by NIS Monthly Returns Portal prototype. Review against the approved NIS master forms before official use.</p><script>window.onload=()=>window.print()</script></body></html>`;const w=window.open("","_blank");if(!w){toast("Allow pop-ups to preview and print the generated forms.");return}w.document.open();w.document.write(doc);w.document.close()}
$("addExpat").addEventListener("click",addB1);$("addQuota").addEventListener("click",addB2);
document.addEventListener("click",e=>{const t=e.target.closest("[data-tab]");if(t)setTab(t.dataset.tab);const nx=e.target.closest("[data-next]");if(nx)setTab(nx.dataset.next);const pv=e.target.closest("[data-prev]");if(pv)setTab(pv.dataset.prev);const r1=e.target.closest("[data-remove-b1]");if(r1){b1Entries.splice(Number(r1.dataset.removeB1),1);refreshB1()}const r2=e.target.closest("[data-remove-b2]");if(r2){b2Entries.splice(Number(r2.dataset.removeB2),1);refreshB2()}});
$("previewReturn").addEventListener("click",previewPrint);

$("directReturnForm").addEventListener("submit", async (e) => {
  e.preventDefault();

  if (!b1Entries.length) {
    $("uploadError").textContent =
      "Add at least one expatriate record to B1 before submitting.";
    setTab("b1");
    return;
  }

  if (!b2Entries.length) {
    $("uploadError").textContent =
      "Add at least one quota utilisation record to B2 before submitting.";
    setTab("b2");
    return;
  }

  if (!val("b3Name") || !val("b3Position") || !val("b3Date")) {
    $("uploadError").textContent =
      "Complete the person making the returns fields in B3.";
    setTab("b3");
    return;
  }

  const monthMatch = state.selectedMonth?.match(/^([A-Za-z]+)\s+(\d{4})$/);
  const monthNumber = monthMatch
    ? new Date(`${monthMatch[1]} 1, ${monthMatch[2]}`).getMonth() + 1
    : null;
  const reportingYear = monthMatch ? Number(monthMatch[2]) : null;

  if (!reportingYear || !monthNumber) {
    $("uploadError").textContent = "Invalid reporting month.";
    return;
  }

  const permitCategories = {
    "Residence Permit Form A": "residence_permit_form_a",
    "Residence Permit Form B": "residence_permit_form_b",
    "ECOWAS Residence Card": "ecowas_residence_card",
    "Temporary Work Permit": "temporary_work_permit",
    "Visiting Business Visa": "visiting_business_visa",
    "Other": "other"
  };

  const payload = {
    reportingYear,
    reportingMonth: monthNumber,

    b1: b1Entries.map((x) => ({
      full_name: x.name,
      sex: x.sex || null,
      date_of_birth: x.dob || null,
      nationality: x.nationality || null,
      passport_number: x.passport || null,
      first_arrival_date: x.arrival || null,
      cerpac_number: x.cer || null,
      quota_position: x.quota || null,
      permit_category: permitCategories[x.status] || null,
      immigration_status: x.status || null,
      permit_date_issued: x.issued || null,
      permit_expiry_date: x.expiry || null,
      location_or_travel: x.location || null
    })),

    b2: b2Entries.map((x) => ({
      approved_quota_position: x.position,
      reference_number: x.reference || null,
      number_granted: x.granted,
      duration_years: x.years ? Number(x.years) : null,
      number_utilised: x.utilised,
      date_to_expire: x.expiry || null,
      expatriate_occupant_name: x.expName || null,
      understudies: x.underName
        ? [{
            understudy_name: x.underName,
            qualification: x.underQual || null
          }]
        : []
    })),

    b3: {
      senior_managerial_count: num("b3Senior"),
      middle_managerial_count: num("b3Middle"),
      junior_level_count: num("b3Junior"),
      return_maker_name: val("b3Name"),
      return_maker_position: val("b3Position"),
      return_date: val("b3Date")
    },

    b4: Object.entries(
      b1Entries.reduce((acc, x) => {
        const nationality = x.nationality || "Not specified";

        acc[nationality] ??= { male: 0, female: 0 };

        if (x.sex === "Male") acc[nationality].male++;
        if (x.sex === "Female") acc[nationality].female++;

        return acc;
      }, {})
    ).map(([nationality, counts]) => ({
      nationality,
      male_count: counts.male,
      female_count: counts.female,
      non_aliens_count: null
    }))
  };

  const submitButton = $("directReturnForm").querySelector(
    '[type="submit"]'
  );

  try {
    $("uploadError").textContent = "";

    if (submitButton) submitButton.disabled = true;

    const response = await fetch("/api/portal/submissions", {
      method: "POST",
      credentials: "same-origin",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify(payload)
    });

    const result = await response.json();

    if (!response.ok) {
      $("uploadError").textContent =
        result.message || "Unable to submit monthly return.";
      return;
    }

    const data = collectReturn();

    const record = {
      month: state.selectedMonth,
      company: "Company account",
      date: new Date().toLocaleDateString(),
      status: "Submitted",
      data,
      submissionId: result.submission.id
    };

    const existingIndex = state.submissions.findIndex(
      (s) => s.month === record.month
    );

    if (existingIndex >= 0) {
      state.submissions[existingIndex] = record;
    } else {
      state.submissions.push(record);
    }

    save();
    closeUpload();
    renderAll();

    toast(result.message || "Monthly return submitted successfully.");

  } catch (error) {
    console.error("Monthly return submission error:", error);
    $("uploadError").textContent =
      "Unable to connect to the server. Please try again.";
  } finally {
    if (submitButton) submitButton.disabled = false;
  }
});

function downloadTemplate(type){let csv=type==="expatriate"?"S/N,Expatriate Full Name,Nationality,Passport Number,Passport Expiry Date,Position,Quota Position,Work Location,Permit Reference\\n1,,,,,,,,\\n":"S/N,Nigerian Understudy Full Name,Position,Department,Expatriate Supervisor,Date Engaged,Work Location\\n1,,,,,,\\n";const blob=new Blob([csv],{type:"text/csv;charset=utf-8"});const a=document.createElement("a");a.href=URL.createObjectURL(blob);a.download=type+"_data_template.csv";a.click();URL.revokeObjectURL(a.href)}
$("companyReturnSearch").addEventListener("input",renderCompanyTable);$("companyStatusFilter").addEventListener("change",renderCompanyTable);$("adminSearch").addEventListener("input",renderAdmin);$("adminFilter").addEventListener("change",renderAdmin);
$("messageForm").addEventListener("submit",e=>{e.preventDefault();const text=$("messageText").value.trim();if(!text)return;state.messages.push({text,date:new Date().toLocaleString()});save();$("messageText").value="";$("messageFeedback").textContent="Message saved in this browser demo. A live portal would route it to the NIS help desk.";toast("Demo message saved.")});
$("supportForm").addEventListener("submit",e=>{e.preventDefault();$("supportFeedback").textContent="Your enquiry has been recorded in this browser demo only. A live portal would send it to the NIS support desk.";toast("Demo enquiry recorded.")});
$("editProfile").addEventListener("click",()=>toast("Profile editing will be connected to verified company records in the live version."));
$("reportIssue").addEventListener("click",()=>showView("support"));
$("exportCsv").addEventListener("click",()=>{const rows=[["Company","Month","Submitted","B1 expatriate rows","B2 quota rows","B3 quota granted","B3 quota utilised","B4 nationality rows","Status"],...state.submissions.map(s=>[s.company,s.month,s.date,s.data?.b1?.length||0,s.data?.b2?.length||0,s.data?.b3?.granted||0,s.data?.b3?.utilised||0,s.data?.b4?.length||0,s.status])];const csv=rows.map(r=>r.map(v=>'"'+String(v).replace(/"/g,'""')+'"').join(",")).join("\n");const blob=new Blob([csv],{type:"text/csv"});const a=document.createElement("a");a.href=URL.createObjectURL(blob);a.download="nis_monthly_returns_demo.csv";a.click();URL.revokeObjectURL(a.href)});
if("serviceWorker" in navigator && location.protocol!=="file:"){window.addEventListener("load",()=>navigator.serviceWorker.register("./sw.js").catch(()=>{}))}
async function initializePortalSession() {
  try {
    const response = await fetch("/api/portal/session", {
      credentials: "same-origin"
    });

    if (!response.ok) {
      window.location.href = "/login";
      return;
    }

    const result = await response.json();
    portalRole = result.user.role;

    const isAdmin = ["officer", "reviewer", "approver", "admin"].includes(portalRole);

    document.body.classList.toggle("admin-mode", isAdmin);

    $("portalUserRole").textContent = isAdmin
      ? "NIS Administrator"
      : "Company User";

    $("welcomeTitle").textContent = isAdmin
      ? "NIS Returns Administration"
      : "Monthly Reporting";

    $("welcomeSub").textContent = isAdmin
      ? "Monitor company returns, review submissions and generate statistics."
      : "Upload and manage your monthly expatriate status and statistical returns.";

    showView(isAdmin ? "review" : "dashboard");

  } catch (error) {
    console.error("Portal session error:", error);
    window.location.href = "/login";
    return;
  }

  renderAll();
}

initializePortalSession();