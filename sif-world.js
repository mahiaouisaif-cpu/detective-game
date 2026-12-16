(() => {
  "use strict";
  const KEY = "sif_world_addon_v1";
  const fresh = () => ({name:"محقق SIF",xp:0,done:[],skills:{analysis:1,observe:1,puzzle:1},streak:0,lastVisit:"",riddleSolved:false});
  let state;
  try { state = {...fresh(), ...JSON.parse(localStorage.getItem(KEY) || "{}")}; }
  catch { state = fresh(); }
  state.skills = {...fresh().skills, ...(state.skills || {})};
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(state)); } catch {} render(); };
  const $ = id => document.getElementById("sw-" + id);
  const rank = xp => xp >= 500 ? "أسطورة SIF" : xp >= 250 ? "خبير" : xp >= 100 ? "محقق متقدم" : "مبتدئ";
  const addXP = n => { state.xp += n; save(); };
  function render(){
    $("rank").textContent = rank(state.xp);
    $("xp").textContent = state.xp + " XP";
    $("done").textContent = state.done.length;
    $("streak").textContent = state.streak + " يوم";
    $("progress-fill").style.width = Math.min(100,(state.xp%100)) + "%";
    $("progress-label").textContent = (state.xp%100) + " / 100 XP نحو الرتبة التالية";
    $("skill-analysis").textContent = "المستوى " + state.skills.analysis;
    $("skill-observe").textContent = "المستوى " + state.skills.observe;
    $("skill-puzzle").textContent = "المستوى " + state.skills.puzzle;
    document.querySelectorAll("[data-skill]").forEach(b => b.disabled = state.xp < 40);
    $("edit-name").textContent = state.name;
    const tasks = [
      ["hq","افتح مقر العمليات",20],
      ["riddle","حل لغز اليوم",30],
      ["name","عدّل اسم المحقق",10]
    ];
    $("missions").innerHTML = tasks.map(([id,label,xp]) => `<li><span>${label} ${state.done.includes(id)?"✓":""}</span><b>${state.done.includes(id)?"مكتملة":"+"+xp+" XP"}</b></li>`).join("");
  }
  function complete(id,xp){
    if(state.done.includes(id)) return;
    state.done.push(id); addXP(xp);
  }
  $("start-mission").addEventListener("click",()=>complete("hq",20));
  $("edit-name").addEventListener("click",()=>{
    const name = prompt("اكتب اسم المحقق الجديد:",state.name);
    if(name && name.trim()){state.name=name.trim().slice(0,24);complete("name",10);save();}
  });
  $("answers").addEventListener("click",e=>{
    const b=e.target.closest("button[data-answer]"); if(!b || state.riddleSolved) return;
    const ok=b.dataset.answer==="0";
    $("riddle-result").textContent=ok?"إجابة صحيحة! فحص آثار الأقدام خطوة منطقية. +30 XP":"ليست الإجابة الأفضل. حاول التفكير في أثر المطر والدخول.";
    $("riddle-result").style.color=ok?"#047857":"#b45309";
    if(ok){state.riddleSolved=true;complete("riddle",30);$("answers").querySelectorAll("button").forEach(x=>x.disabled=true);}
  });
  document.querySelectorAll("[data-skill]").forEach(b=>b.addEventListener("click",()=>{
    const key=b.dataset.skill;
    if(state.xp<40){alert("تحتاج إلى 40 XP لتطوير المهارة.");return;}
    state.xp-=40;state.skills[key]++;save();
  }));
  const today=new Date().toISOString().slice(0,10);
  if(state.lastVisit!==today){state.streak = state.lastVisit ? state.streak+1 : 1;state.lastVisit=today;save();}
  if(state.riddleSolved){$("riddle-result").textContent="لقد حللت لغز اليوم بالفعل."; $("answers").querySelectorAll("button").forEach(x=>x.disabled=true);}
  render();
})();