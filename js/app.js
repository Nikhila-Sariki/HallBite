/* HallBite frontend prototype
   Data is stored in this browser's localStorage. This is not a shared online database.
   Demo admin PIN: 2468. Change ADMIN_PIN before public deployment.
*/
const ADMIN_PIN = "2468";
const STORAGE_KEY = "hallbite_data_v1";
const DAYS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];
const MEALS = ["Breakfast", "Lunch", "Snacks", "Dinner"];
const $ = (selector, root = document) => root.querySelector(selector);
const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];

const initialData = () => ({
  dishes: [
    ["Monday","Breakfast","Idli, sambar & chutney","Vegetarian","Soft idlis with classic sambar.",false],
    ["Monday","Lunch","Rice, dal & vegetable curry","Vegetarian","A comforting everyday lunch.",false],
    ["Monday","Snacks","Tea & samosa","Vegetarian","A warm evening snack.",false],
    ["Monday","Dinner","Chapati & paneer curry","Special","A hearty dinner favourite.",true],
    ["Tuesday","Breakfast","Poha & banana","Vegetarian","Light and filling breakfast.",false],
    ["Tuesday","Lunch","Jeera rice & chana masala","Vegetarian","Chickpeas in a spiced gravy.",false],
    ["Tuesday","Snacks","Vegetable sandwich","Vegetarian","Toasted sandwich with vegetables.",false],
    ["Tuesday","Dinner","Veg pasta & garlic bread","Special","Pasta tossed in a savoury sauce.",true],
    ["Wednesday","Breakfast","Dosa & coconut chutney","Vegetarian","Crisp dosa with chutney.",false],
    ["Wednesday","Lunch","Rice, rasam & aloo fry","Vegetarian","A South Indian-style meal.",false],
    ["Wednesday","Snacks","Biscuits & tea","Vegetarian","A simple tea-time break.",false],
    ["Wednesday","Dinner","Veg pulao & raita","Vegetarian","Fragrant rice with cooling raita.",false],
    ["Thursday","Breakfast","Puri & potato masala","Vegetarian","A classic breakfast combination.",false],
    ["Thursday","Lunch","Rice, sambar & beans poriyal","Vegetarian","A balanced lunch plate.",false],
    ["Thursday","Snacks","Bhel puri","Vegetarian","A tangy, crunchy snack.",false],
    ["Thursday","Dinner","Chapati & mixed veg curry","Vegetarian","Seasonal vegetables in curry.",false],
    ["Friday","Breakfast","Upma & chutney","Vegetarian","Warm savoury semolina.",false],
    ["Friday","Lunch","Rice, dal & egg curry","Non-Vegetarian","Egg curry with rice and dal.",false],
    ["Friday","Snacks","Veg puff & tea","Vegetarian","Flaky savoury pastry.",false],
    ["Friday","Dinner","Fried rice & gobi manchurian","Special","A popular Indo-Chinese combination.",true],
    ["Saturday","Breakfast","Aloo paratha & curd","Vegetarian","Stuffed paratha with curd.",false],
    ["Saturday","Lunch","Veg biryani & raita","Special","Aromatic rice with vegetables.",true],
    ["Saturday","Snacks","Fruit & juice","Dessert","A refreshing afternoon snack.",false],
    ["Saturday","Dinner","Dal makhani & naan","Vegetarian","Creamy dal with naan.",false],
    ["Sunday","Breakfast","Masala dosa","Vegetarian","Crisp dosa with potato filling.",false],
    ["Sunday","Lunch","Rice, chicken curry & salad","Non-Vegetarian","Chicken curry served with rice.",false],
    ["Sunday","Snacks","Ice cream","Dessert","A sweet weekend treat.",false],
    ["Sunday","Dinner","Veg noodles & manchurian","Special","Noodles with savoury vegetable balls.",true]
  ].map((d, i) => ({id:`seed-${i+1}`,day:d[0],meal:d[1],name:d[2],type:d[3],description:d[4],highlight:d[5]})),
  ratings: {},
  votes: {},
  feedback: [],
  poll: {id:"poll-initial",question:"Which special meal would you love to see next?",description:"Choose the option you'd be most excited to have in the mess.",options:["Chole bhature","Masala dosa","Veg biryani"],createdAt:Date.now()}
});

function loadData(){
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (!saved) return initialData();
    const parsed = JSON.parse(saved);
    const base = initialData();
    return {...base,...parsed,dishes:Array.isArray(parsed.dishes)?parsed.dishes:base.dishes,ratings:parsed.ratings||{},votes:parsed.votes||{},feedback:Array.isArray(parsed.feedback)?parsed.feedback:[],poll:parsed.poll||base.poll};
  } catch (error) {
    console.warn("HallBite data could not be read; using sample data.", error);
    return initialData();
  }
}
let data = loadData();
let adminUnlocked = false;
let toastTimer;
function saveData(){ localStorage.setItem(STORAGE_KEY,JSON.stringify(data)); }
function escapeHTML(value){return String(value??"").replace(/[&<>"']/g,ch=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[ch]));}
function showToast(message){const toast=$("#toast");toast.textContent=message;toast.classList.add("show");clearTimeout(toastTimer);toastTimer=setTimeout(()=>toast.classList.remove("show"),2600);}
function showPage(name){
  const target=$("#"+name);
  if(!target){showToast("That page is not available.");return;}
  $$(".page").forEach(p=>p.classList.remove("active"));
  target.classList.add("active");
  $$(".nav-link").forEach(b=>b.classList.toggle("active",b.dataset.page===name));
  window.scrollTo({top:0,behavior:"smooth"});
  if(name==="admin") renderAdmin();
  if(name==="ratings") renderRatings();
  if(name==="community") renderCommunity();
}
$$("[data-page]").forEach(el=>el.addEventListener("click",e=>{e.preventDefault();showPage(el.dataset.page);}));
$("#adminNav").addEventListener("click",()=>showPage("admin"));

function todayDay(){return DAYS[(new Date().getDay()+6)%7];}
function dishEmoji(meal,type){if(type==="Dessert")return "🍨";return {Breakfast:"🥞",Lunch:"🍛",Snacks:"☕",Dinner:"🍽️"}[meal]||"🍴";}
function renderHome(){
  $("#todayLabel").textContent=new Date().toLocaleDateString("en-IN",{weekday:"long",day:"numeric",month:"long"});
  const today=data.dishes.filter(d=>d.day===todayDay());
  const special=today.find(d=>d.highlight)||today[0];
  $("#homeSpecial").textContent=special?special.name:"No menu added for today";
  $("#homeSpecialDesc").textContent=special?`${special.meal} · ${special.description}`:"Ask your mess admin to add today's menu.";
  const allRatings=Object.values(data.ratings).flatMap(r=>Object.values(r));
  $("#homeRating").textContent=allRatings.length?`${allRatings.length} rating${allRatings.length===1?"":"s"} submitted`:"Be the first to rate";
  $("#homePoll").textContent=data.poll?.question||"No active poll";
}
function populateDayFilters(){
  $("#dayFilter").innerHTML='<option value="all">All days</option>'+DAYS.map(d=>`<option>${d}</option>`).join("");
  $("#dishDay").innerHTML=DAYS.map(d=>`<option>${d}</option>`).join("");
}
function renderMenu(){
  const term=$("#menuSearch").value.trim().toLowerCase(),day=$("#dayFilter").value,meal=$("#mealFilter").value,type=$("#typeFilter").value;
  const results=data.dishes.filter(d=>(!term||`${d.name} ${d.description} ${d.day} ${d.meal}`.toLowerCase().includes(term))&&(day==="all"||d.day===day)&&(meal==="all"||d.meal===meal)&&(type==="all"||d.type===type));
  $("#menuCount").textContent=`${results.length} dish${results.length===1?"":"es"} found`;
  $("#menuResults").innerHTML=results.map(d=>`<article class="dish-card"><div class="dish-top"><span class="dish-emoji">${dishEmoji(d.meal,d.type)}</span><span class="dish-tag">${escapeHTML(d.type)}</span></div><h3>${escapeHTML(d.name)}</h3><p>${escapeHTML(d.description||"A dish on the SNVH menu.")}</p><div class="dish-meta"><span>${escapeHTML(d.day)}</span><span>${escapeHTML(d.meal)}</span>${d.highlight?'<span class="highlight-badge">✦ Highlight</span>':""}</div></article>`).join("");
  $("#menuEmpty").classList.toggle("hidden",results.length!==0);
  $("#menuResults").classList.toggle("hidden",results.length===0);
  $("#menuResultTitle").textContent=term?`Search results for “${$("#menuSearch").value.trim()}”`:"Weekly menu";
}
["menuSearch","dayFilter","mealFilter","typeFilter"].forEach(id=>$("#"+id).addEventListener(id==="menuSearch"?"input":"change",renderMenu));
$("#clearFilters").addEventListener("click",()=>{$("#menuSearch").value="";$("#dayFilter").value="all";$("#mealFilter").value="all";$("#typeFilter").value="all";renderMenu();});

function dishRatings(dishId){return Object.values(data.ratings[dishId]||{});}
function average(values){return values.length?values.reduce((a,b)=>a+b,0)/values.length:0;}
function renderRatings(){
  const all=data.dishes.flatMap(d=>dishRatings(d.id));
  $("#overallRating").textContent=all.length?average(all).toFixed(1)+" / 5":"—";
  $("#ratingCount").textContent=`${all.length} rating${all.length===1?"":"s"} submitted`;
  const ranked=data.dishes.map(d=>({dish:d,avg:average(dishRatings(d.id)),count:dishRatings(d.id).length})).filter(x=>x.count).sort((a,b)=>b.avg-a.avg);
  $("#topDish").textContent=ranked[0]?ranked[0].dish.name:"Waiting for ratings";
  $("#ratingList").innerHTML=data.dishes.map(d=>{
    const ratings=dishRatings(d.id),avg=average(ratings),myRating=ratings[0]||0;
    return `<article class="rating-item"><div><h3>${escapeHTML(d.name)}</h3><p>${escapeHTML(d.day)} · ${escapeHTML(d.meal)} · ${ratings.length?avg.toFixed(1)+" average":"Not rated yet"}</p></div><div class="stars" aria-label="Rate ${escapeHTML(d.name)}">${[1,2,3,4,5].map(n=>`<button class="star-btn ${n<=myRating?"selected":""}" data-rate="${d.id}" data-value="${n}" aria-label="${n} star${n>1?"s":""}">★</button>`).join("")}</div></article>`;
  }).join("")||'<p class="muted">No dishes are available to rate yet.</p>';
  $$(".star-btn").forEach(btn=>btn.addEventListener("click",()=>submitRating(btn.dataset.rate,Number(btn.dataset.value))));
}
function submitRating(dishId,value){
  const key="hallbite_demo_student";
  const voter=localStorage.getItem(key)||(()=>{const id="student-"+Math.random().toString(36).slice(2);localStorage.setItem(key,id);return id;})();
  data.ratings[dishId]=data.ratings[dishId]||{};
  data.ratings[dishId][voter]=value;
  saveData();renderRatings();renderHome();showToast("Your rating has been saved!");
}

function renderCommunity(){
  const poll=data.poll;
  if(!poll){$("#pollQuestion").textContent="No active poll right now";$("#pollDescription").textContent="Check back later.";$("#pollOptions").innerHTML="";$("#voteBtn").disabled=true;return;}
  $("#pollQuestion").textContent=poll.question;$("#pollDescription").textContent=poll.description||"Cast your vote.";
  const counts=poll.options.map((_,i)=>Object.values(data.votes[poll.id]||{}).filter(v=>v===i).length);
  const total=counts.reduce((a,b)=>a+b,0);
  const voter=localStorage.getItem("hallbite_demo_voter");
  const hasVoted=!!(voter&&data.votes[poll.id]?.[voter]!==undefined);
  $("#pollOptions").innerHTML=poll.options.map((option,i)=>`<label class="poll-option"><input type="radio" name="pollChoice" value="${i}" ${hasVoted?"disabled":""} ${hasVoted&&data.votes[poll.id][voter]===i?"checked":""}>${escapeHTML(option)}</label>`).join("");
  $("#voteBtn").disabled=hasVoted;$("#voteBtn").textContent=hasVoted?"Vote submitted ✓":"Submit vote →";
  $("#pollNote").textContent=hasVoted?"Thanks for voting! Your vote is recorded in this browser.":"You can vote once per browser for each poll.";
  $("#pollResults").classList.toggle("hidden",!hasVoted);
  $("#pollResults").innerHTML=hasVoted?poll.options.map((o,i)=>`<div><div class="result-line"><span>${escapeHTML(o)}</span><strong>${total?Math.round(counts[i]/total*100):0}% · ${counts[i]} vote(s)</strong></div><div class="result-track"><div class="result-fill" style="width:${total?counts[i]/total*100:0}%"></div></div></div>`).join(""):"";
  renderFeedbackBoard();
}
$("#pollForm").addEventListener("submit",e=>{
  e.preventDefault();const selected=$('input[name="pollChoice"]:checked');
  if(!selected){showToast("Choose an option before voting.");return;}
  const voter=localStorage.getItem("hallbite_demo_voter")||(()=>{const id="voter-"+Math.random().toString(36).slice(2);localStorage.setItem("hallbite_demo_voter",id);return id;})();
  data.votes[data.poll.id]=data.votes[data.poll.id]||{};
  if(data.votes[data.poll.id][voter]!==undefined){showToast("You've already voted in this poll.");return;}
  data.votes[data.poll.id][voter]=Number(selected.value);saveData();renderCommunity();renderAdmin();showToast("Your vote has been counted!");
});
$("#feedbackForm").addEventListener("submit",e=>{
  e.preventDefault();const category=$("#feedbackCategory").value,message=$("#feedbackMessage").value.trim();
  if(!category||!message){showToast("Please complete both feedback fields.");return;}
  data.feedback.unshift({id:"fb-"+Date.now(),category,message,status:"Pending",createdAt:Date.now()});saveData();$("#feedbackForm").reset();$("#feedbackMessageStatus").textContent="Thank you! Your anonymous feedback has been submitted.";renderFeedbackBoard();renderAdmin();showToast("Feedback submitted anonymously.");
});
function renderFeedbackBoard(){
  const items=data.feedback.slice(0,6);
  $("#feedbackBoard").innerHTML=items.length?items.map(f=>`<article class="feedback-card"><span class="status-pill ${f.status==="Reviewed"?"status-reviewed":f.status==="Resolved"?"status-resolved":""}">${escapeHTML(f.status)}</span><p>${escapeHTML(f.message)}</p><small>${escapeHTML(f.category)} · ${new Date(f.createdAt).toLocaleDateString("en-IN")}</small></article>`).join(""):'<div class="empty-state"><span>💬</span><h3>No feedback yet</h3><p>Be the first to share a suggestion.</p></div>';
}

$("#loginForm").addEventListener("submit",e=>{
  e.preventDefault();if($("#adminPin").value===ADMIN_PIN){adminUnlocked=true;$("#loginMessage").textContent="";$("#adminPin").value="";renderAdmin();showToast("Welcome to the admin dashboard.");}
  else{$("#loginMessage").textContent="Incorrect PIN. Please try again.";}
});
$("#adminLogout").addEventListener("click",()=>{adminUnlocked=false;renderAdmin();showToast("You have been logged out.");});
function renderAdmin(){
  $("#adminLogin").classList.toggle("hidden",adminUnlocked);$("#adminWorkspace").classList.toggle("hidden",!adminUnlocked);if(!adminUnlocked)return;
  const ratings=data.dishes.flatMap(d=>dishRatings(d.id)),pending=data.feedback.filter(f=>f.status==="Pending").length,resolved=data.feedback.filter(f=>f.status==="Resolved").length;
  $("#statDishes").textContent=data.dishes.length;$("#statRating").textContent=ratings.length?average(ratings).toFixed(1):"—";$("#statFeedback").textContent=data.feedback.length;$("#statFeedbackSub").textContent=`${pending} pending · ${resolved} resolved`;$("#statVotes").textContent=Object.keys(data.votes[data.poll?.id]||{}).length;
  $("#adminDishCount").textContent=`${data.dishes.length} dishes`;
  $("#adminDishTable").innerHTML=data.dishes.map(d=>`<tr><td><strong>${escapeHTML(d.name)}</strong>${d.highlight?' <span class="highlight-badge">Highlight</span>':""}</td><td>${escapeHTML(d.day)} · ${escapeHTML(d.meal)}</td><td>${escapeHTML(d.type)}</td><td><div class="table-actions"><button class="mini-btn" data-edit="${d.id}">Edit</button><button class="mini-btn danger" data-delete="${d.id}">Delete</button></div></td></tr>`).join("")||'<tr><td colspan="4">No dishes in the menu.</td></tr>';
  $$("[data-edit]").forEach(b=>b.addEventListener("click",()=>editDish(b.dataset.edit)));
  $$("[data-delete]").forEach(b=>b.addEventListener("click",()=>deleteDish(b.dataset.delete)));
  $("#adminFeedbackList").innerHTML=data.feedback.length?data.feedback.map(f=>`<article class="admin-feedback-row"><div><strong>${escapeHTML(f.category)}</strong><p>${escapeHTML(f.message)}</p><small>${new Date(f.createdAt).toLocaleString("en-IN")}</small></div><select data-feedback-status="${f.id}" aria-label="Feedback status"><option ${f.status==="Pending"?"selected":""}>Pending</option><option ${f.status==="Reviewed"?"selected":""}>Reviewed</option><option ${f.status==="Resolved"?"selected":""}>Resolved</option></select></article>`).join(""):'<p class="muted">No student feedback has been submitted yet.</p>';
  $$("[data-feedback-status]").forEach(select=>select.addEventListener("change",()=>{const item=data.feedback.find(f=>f.id===select.dataset.feedbackStatus);if(item){item.status=select.value;saveData();renderAdmin();renderFeedbackBoard();showToast("Feedback status updated.");}}));
  if(data.poll){$("#adminPollQuestion").value=data.poll.question;$("#adminPollDescription").value=data.poll.description||"";$("#adminPollOptions").value=data.poll.options.join(", ");}
}
$("#dishForm").addEventListener("submit",e=>{
  e.preventDefault();const id=$("#dishId").value;const dish={id:id||"dish-"+Date.now(),name:$("#dishName").value.trim(),day:$("#dishDay").value,meal:$("#dishMeal").value,type:$("#dishType").value,highlight:$("#dishHighlight").value==="yes",description:$("#dishDescription").value.trim()};
  if(!dish.name){showToast("Enter a dish name.");return;}
  if(id){const index=data.dishes.findIndex(d=>d.id===id);if(index>=0)data.dishes[index]=dish;showToast("Dish updated.");}
  else{data.dishes.push(dish);showToast("Dish added to the menu.");}
  saveData();resetDishForm();renderAdmin();renderMenu();renderRatings();renderHome();
});
function editDish(id){const d=data.dishes.find(x=>x.id===id);if(!d)return;$("#dishId").value=d.id;$("#dishName").value=d.name;$("#dishDay").value=d.day;$("#dishMeal").value=d.meal;$("#dishType").value=d.type;$("#dishHighlight").value=d.highlight?"yes":"no";$("#dishDescription").value=d.description||"";$("#dishFormTitle").textContent="Edit dish";$("#saveDishBtn").textContent="Save changes";$("#cancelEdit").classList.remove("hidden");$("#dishForm").scrollIntoView({behavior:"smooth",block:"center"});}
function resetDishForm(){$("#dishForm").reset();$("#dishId").value="";$("#dishFormTitle").textContent="Add a dish";$("#saveDishBtn").textContent="Add dish";$("#cancelEdit").classList.add("hidden");}
$("#cancelEdit").addEventListener("click",resetDishForm);
function deleteDish(id){const d=data.dishes.find(x=>x.id===id);if(!d||!confirm(`Delete "${d.name}" from the menu?`))return;data.dishes=data.dishes.filter(x=>x.id!==id);delete data.ratings[id];saveData();renderAdmin();renderMenu();renderRatings();renderHome();showToast("Dish deleted.");}
$("#adminPollForm").addEventListener("submit",e=>{
  e.preventDefault();const question=$("#adminPollQuestion").value.trim(),description=$("#adminPollDescription").value.trim(),options=$("#adminPollOptions").value.split(",").map(x=>x.trim()).filter(Boolean);
  if(options.length<2){showToast("Add at least two poll options, separated by commas.");return;}
  data.poll={id:"poll-"+Date.now(),question,description,options,createdAt:Date.now()};saveData();renderAdmin();renderCommunity();renderHome();showToast("New poll published. Previous poll votes are archived.");
});

// Initialise the application.
populateDayFilters();
renderHome();
renderMenu();
renderRatings();
renderCommunity();
