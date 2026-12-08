const app = document.getElementById("app");
const pageName = document.getElementById("pageName");
const sidebar = document.getElementById("sidebar");
const toast = document.getElementById("toast");

const exams = [
  {id:"pf",name:"Programming Fundamentals",subject:"C++",type:"purple",questions:5,minutes:10,marks:5,date:"Dec 12, 2026 · 10:00 AM",status:"Available"},
  {id:"english",name:"Functional English",subject:"EN",type:"orange",questions:5,minutes:10,marks:5,date:"Dec 15, 2026 · 11:30 AM",status:"Scheduled"},
  {id:"physics",name:"Applied Physics",subject:"PHY",type:"green",questions:5,minutes:10,marks:5,date:"Dec 18, 2026 · 09:00 AM",status:"Scheduled"}
];
const questions = [
  {q:"Which symbol is used to end most C++ statements?",o:["Colon (:)","Semicolon (;)","Comma (,)","Full stop (.)"],a:1},
  {q:"Which data type is commonly used to store whole numbers in C++?",o:["int","float","char","bool"],a:0},
  {q:"Which loop is generally used when the number of iterations is known?",o:["while loop","do-while loop","for loop","if statement"],a:2},
  {q:"Which operator is used to compare two values for equality?",o:["=","==","!=","<="],a:1},
  {q:"Which header is commonly used for input and output with cout and cin?",o:["<math>","<string>","<iostream>","<fstream>"],a:2}
];
let quiz = {examId:null,index:0,answers:{},seconds:600,interval:null};
let latestResult = null;
let previousResults = [
  {name:"Introduction to Computing",date:"Dec 02, 2026",score:"18/20",percent:"90%",status:"Passed"},
  {name:"Islamic Studies",date:"Nov 28, 2026",score:"16/20",percent:"80%",status:"Passed"}
];

function notify(message){
  toast.textContent=message;toast.classList.add("show");
  clearTimeout(notify.timeout);notify.timeout=setTimeout(()=>toast.classList.remove("show"),2600);
}
function route(){return (location.hash.replace("#","")||"dashboard").split("?")[0];}
function setActive(page){
  document.querySelectorAll(".nav-link").forEach(link=>link.classList.toggle("active",link.dataset.route===page));
  const labels={dashboard:"Dashboard",exams:"My Exams",results:"Results",instructions:"Instructions",quiz:"Take Exam",result:"Exam Result"};
  pageName.textContent=labels[page]||"Dashboard";
  sidebar.classList.remove("open");
}
function go(page){location.hash=page;}
function examCard(exam){
  return `<article class="exam-card"><div class="exam-card-top"><div class="subject-icon ${exam.type}">${exam.subject}</div><span class="tag ${exam.status==="Available"?"":"scheduled"}">${exam.status.toUpperCase()}</span></div><h3>${exam.name}</h3><p>${exam.questions} questions · ${exam.minutes} minutes · ${exam.marks} marks</p><div class="exam-card-footer"><span>◷ ${exam.date}</span><button class="outline-button" data-action="exam" data-id="${exam.id}">${exam.status==="Available"?"Start exam":"View details"} →</button></div></article>`;
}
function renderDashboard(){
 return `<section class="welcome-row"><div><p class="eyebrow">TUESDAY, DECEMBER 08, 2026</p><h1>Welcome back, Saima <span style="color:#d7a64d">✦</span></h1><p class="muted">Ready to learn something new today? Let's make it count.</p></div><button class="primary-button" data-go="exams">＋ Browse exams</button></section>
 <section class="stats-grid"><article class="stat-card"><div class="stat-top"><span class="stat-icon lavender">▤</span><span class="trend">↗ 12%</span></div><p class="stat-label">Exams completed</p><div class="stat-value">08 <span>/ 12</span></div><p class="stat-foot">You're making progress</p></article><article class="stat-card"><div class="stat-top"><span class="stat-icon pink">◎</span><span class="trend">↗ 5%</span></div><p class="stat-label">Average score</p><div class="stat-value">86<span>%</span></div><p class="stat-foot">Great work! Keep it up.</p></article><article class="stat-card"><div class="stat-top"><span class="stat-icon blue">◷</span></div><p class="stat-label">Study time</p><div class="stat-value">24<span>h 30m</span></div><p class="stat-foot">Across completed exams</p></article><article class="stat-card"><div class="stat-top"><span class="stat-icon yellow">♛</span><span class="trend">Top 15%</span></div><p class="stat-label">Current rank</p><div class="stat-value">#12</div><p class="stat-foot">Among your classmates</p></article></section>
 <section class="content-grid"><div class="column"><section class="panel"><div class="section-heading"><div><h2>Upcoming exams</h2><p class="muted">Your next opportunities to shine.</p></div><a class="text-link" href="#exams">View all →</a></div>${exams.slice(0,2).map(e=>`<div class="exam-row"><div class="subject-icon ${e.type}">${e.subject}</div><div class="exam-details"><span class="tag">${e.status.toUpperCase()}</span><h3>${e.name}</h3><p>${e.questions} questions · ${e.minutes} minutes · ${e.marks} marks</p><div class="exam-date">◷ ${e.date}</div></div><button class="outline-button" data-action="exam" data-id="${e.id}">Open →</button></div>`).join("")}</section>
 <section class="panel"><div class="section-heading"><div><h2>Recent results</h2><p class="muted">A snapshot of your performance.</p></div><a class="text-link" href="#results">All results →</a></div>${previousResults.slice(0,2).map(r=>`<div class="result-row"><div><strong>${r.name}</strong><small>${r.date}</small></div><strong>${r.score} <span style="color:#999;font-weight:500">${r.percent}</span></strong><span class="passed">${r.status}</span></div>`).join("")}</section></div>
 <div class="column"><section class="panel"><div class="section-heading"><div><h2>My progress</h2><p class="muted">Your learning overview</p></div></div><div class="progress-ring"><div class="progress-inner"><strong>68%</strong><small>Completed</small></div></div><div class="legend"><span>● Completed</span><b>8 exams</b></div><div class="legend"><span style="color:#aaa">● Remaining</span><b>4 exams</b></div></section><section class="panel"><h2>Quick study tip</h2><div class="tip-box"><span style="font-size:22px">💡</span><div><strong>Stay consistent</strong><p>Short, focused study sessions can help you remember more. Review your notes regularly!</p></div></div></section><section class="purple-banner"><p class="eyebrow">YOUR NEXT GOAL</p><h3>Complete 4 more exams to reach your monthly target.</h3><a href="#exams">Keep going →</a></section></div></section>`;
}
function renderExams(){
 return `<section class="page-heading"><div><p class="eyebrow">YOUR LEARNING SPACE</p><h1>My Exams</h1><p class="muted">Choose an exam to view its details and begin when you're ready.</p></div><span class="tag">3 EXAMS</span></section><section class="cards-grid">${exams.map(examCard).join("")}</section>`;
}
function renderResults(){
 const rows=[...previousResults,...(latestResult?[latestResult]:[])];
 return `<section class="page-heading"><div><p class="eyebrow">PERFORMANCE OVERVIEW</p><h1>My Results</h1><p class="muted">Review your completed examination scores.</p></div></section>${rows.length?`<section class="panel"><div class="section-heading"><div><h2>Result history</h2><p class="muted">Your completed exams and scores.</p></div></div><div class="table-wrap"><table class="data-table"><thead><tr><th>EXAM</th><th>DATE</th><th>SCORE</th><th>PERCENTAGE</th><th>STATUS</th></tr></thead><tbody>${rows.map(r=>`<tr><td><strong>${r.name}</strong></td><td>${r.date}</td><td>${r.score}</td><td class="score-pill">${r.percent}</td><td><span class="passed">${r.status}</span></td></tr>`).join("")}</tbody></table></div></section>`:`<div class="empty-state"><div class="big-icon">▥</div><h3>No results yet</h3><p>Complete an exam and your score will appear here.</p><button class="primary-button" data-go="exams">Browse exams</button></div>`}`;
}
function renderInstructions(){
 const items=[
 ["Before starting","Read the exam details carefully and make sure you have enough uninterrupted time."],
 ["During the exam","Choose one answer for each question. You can move between questions using the navigation buttons."],
 ["Keep track of time","The timer begins when you start. Submit your answers before the time reaches zero."],
 ["Review your answers","Use the question navigator to revisit unanswered questions before submitting."],
 ["Submit carefully","Select Submit Exam when you are ready. Your score will be calculated from your selected answers."]
 ];
 return `<section class="page-heading"><div><p class="eyebrow">PLEASE READ BEFORE YOU BEGIN</p><h1>Exam Instructions</h1><p class="muted">A few simple rules to help your exam run smoothly.</p></div></section><section class="panel"><div class="instruction-list">${items.map((it,i)=>`<div class="instruction-item"><div class="instruction-number">${i+1}</div><div><strong>${it[0]}</strong><p>${it[1]}</p></div></div>`).join("")}</div><div style="margin-top:20px"><button class="primary-button" data-go="exams">I understand — view exams →</button></div></section>`;
}
function startExam(id){
 const exam=exams.find(e=>e.id===id);if(!exam)return;
 if(exam.status!=="Available"){notify(`${exam.name} is scheduled for ${exam.date}.`);return;}
 clearInterval(quiz.interval);quiz={examId:id,index:0,answers:{},seconds:exam.minutes*60,interval:null};
 go("quiz");
}
function formatTime(sec){return `${String(Math.floor(sec/60)).padStart(2,"0")}:${String(sec%60).padStart(2,"0")}`;}
function renderQuiz(){
 const exam=exams.find(e=>e.id===quiz.examId)||exams[0],q=questions[quiz.index],answered=Object.keys(quiz.answers).length;
 return `<section class="page-heading"><div><p class="eyebrow">EXAM IN PROGRESS</p><h1>${exam.name}</h1><p class="muted">Take your time and choose the best answer.</p></div><span class="tag">PRACTICE EXAM</span></section><section class="quiz-layout"><div class="quiz-panel"><div class="quiz-top"><strong>Question ${quiz.index+1} of ${questions.length}</strong><span class="timer" id="timer">◷ ${formatTime(quiz.seconds)}</span></div><div class="quiz-progress"><span style="width:${((quiz.index+1)/questions.length)*100}%"></span></div><p class="question-count">QUESTION ${String(quiz.index+1).padStart(2,"0")}</p><h2 class="question-text">${q.q}</h2><div class="option-list">${q.o.map((opt,i)=>`<div class="option ${quiz.answers[quiz.index]===i?"selected":""}" data-option="${i}"><span class="option-letter">${String.fromCharCode(65+i)}</span>${opt}</div>`).join("")}</div><div class="quiz-actions"><button class="secondary-button" data-action="previous" ${quiz.index===0?"disabled":""}>← Previous</button>${quiz.index===questions.length-1?`<button class="primary-button" data-action="submit">Submit exam ✓</button>`:`<button class="primary-button" data-action="next">Next question →</button>`}</div></div><aside class="question-nav"><h3>Question navigator</h3><p>${answered} of ${questions.length} answered</p><div class="number-grid">${questions.map((_,i)=>`<button class="number-button ${i===quiz.index?"current":""} ${quiz.answers[i]!==undefined?"answered":""}" data-question="${i}">${i+1}</button>`).join("")}</div><p>Filled = answered · Purple = current</p><button class="outline-button" style="width:100%" data-action="submit">Submit exam</button></aside></section>`;
}
function renderResult(){
 if(!latestResult)return `<div class="empty-state"><h3>No exam result to show</h3><button class="primary-button" data-go="exams">Browse exams</button></div>`;
 return `<section class="page-heading"><div><p class="eyebrow">EXAM COMPLETED</p><h1>Your Result</h1><p class="muted">${latestResult.name}</p></div><span class="passed">${latestResult.status}</span></section><section class="panel"><div style="text-align:center;padding:15px 0"><div class="stat-icon lavender" style="margin:auto;width:52px;height:52px;font-size:22px">✓</div><h2 style="font-size:24px;margin-top:15px">Well done!</h2><p class="muted">You have successfully submitted your practice exam.</p></div><div class="summary-grid"><div class="summary-box"><span>Your score</span><strong>${latestResult.score}</strong></div><div class="summary-box"><span>Percentage</span><strong>${latestResult.percent}</strong></div><div class="summary-box"><span>Correct answers</span><strong>${latestResult.correct}/${questions.length}</strong></div></div><button class="primary-button" data-go="results">View all results →</button> <button class="secondary-button" data-go="exams">Back to exams</button></section>`;
}
function submitExam(){
 clearInterval(quiz.interval);
 const correct=questions.reduce((sum,q,i)=>sum+(quiz.answers[i]===q.a?1:0),0);
 const exam=exams.find(e=>e.id===quiz.examId)||exams[0];
 const percent=Math.round(correct/questions.length*100);
 latestResult={name:exam.name,date:"Dec 08, 2026",score:`${correct}/${questions.length}`,percent:`${percent}%`,status:percent>=50?"Passed":"Needs practice",correct};
 go("result");
}
function render(){
 const page=route();setActive(page);
 const views={dashboard:renderDashboard,exams:renderExams,results:renderResults,instructions:renderInstructions,quiz:renderQuiz,result:renderResult};
 app.innerHTML=(views[page]||renderDashboard)();
 if(page==="quiz"&&!quiz.interval){
   quiz.interval=setInterval(()=>{
     if(quiz.seconds>0){quiz.seconds--;const timer=document.getElementById("timer");if(timer)timer.textContent=`◷ ${formatTime(quiz.seconds)}`;}
     else{submitExam();notify("Time is up. Your answers have been submitted.");}
   },1000);
 }
}
app.addEventListener("click",event=>{
 const goButton=event.target.closest("[data-go]");if(goButton){go(goButton.dataset.go);return;}
 const examButton=event.target.closest('[data-action="exam"]');if(examButton){startExam(examButton.dataset.id);return;}
 const option=event.target.closest("[data-option]");if(option){quiz.answers[quiz.index]=Number(option.dataset.option);render();return;}
 const qButton=event.target.closest("[data-question]");if(qButton){quiz.index=Number(qButton.dataset.question);render();return;}
 const action=event.target.closest("[data-action]")?.dataset.action;
 if(action==="next"){if(quiz.index<questions.length-1)quiz.index++;render();}
 if(action==="previous"){if(quiz.index>0)quiz.index--;render();}
 if(action==="submit"){const unanswered=questions.length-Object.keys(quiz.answers).length;if(unanswered>0&&!confirm(`You have ${unanswered} unanswered question(s). Submit anyway?`))return;submitExam();}
});
document.getElementById("menuToggle").addEventListener("click",()=>sidebar.classList.toggle("open"));
window.addEventListener("hashchange",render);
if(!location.hash)location.hash="dashboard";else render();
