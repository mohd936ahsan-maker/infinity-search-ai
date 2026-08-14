const searchInput=document.getElementById("searchInput"),
searchBtn=document.getElementById("searchBtn"),
searchModes=document.querySelectorAll(".mode-btn"),
resultsSection=document.getElementById("resultsSection"),
resultsTitle=document.getElementById("resultsTitle"),
answerContent=document.getElementById("answerContent"),
sourcesList=document.getElementById("sourcesList"),
webResultsList=document.getElementById("webResultsList"),
relatedQuestions=document.getElementById("relatedQuestions"),
followupInput=document.getElementById("followupInput"),
followupBtn=document.getElementById("followupBtn"),
newSearchBtn=document.getElementById("newSearchBtn"),
themeBtn=document.getElementById("themeBtn"),
mobileMenu=document.getElementById("mobileMenu"),
sidebar=document.getElementById("sidebar"),
sidebarOverlay=document.getElementById("sidebarOverlay"),
fileBtn=document.getElementById("fileBtn"),
imageBtn=document.getElementById("imageBtn"),
fileInput=document.getElementById("fileInput"),
imageInput=document.getElementById("imageInput"),
voiceBtn=document.getElementById("voiceBtn"),
copyAnswerBtn=document.getElementById("copyAnswerBtn"),
shareAnswerBtn=document.getElementById("shareAnswerBtn"),
toast=document.getElementById("toast"),
toastMessage=document.getElementById("toastMessage"),
exampleButtons=document.querySelectorAll(".example-btn"),
featureCards=document.querySelectorAll(".feature-card"),
navItems=document.querySelectorAll(".nav-item");

let currentMode="quick",
currentQuery="",
conversationHistory=[];

const WORKER_URL="https://tight-mode-c16c.mohd936ahsan.workers.dev";

function showToast(m){
  if(!toast)return;
  toastMessage.textContent=m;
  toast.classList.add("show");
  setTimeout(()=>toast.classList.remove("show"),2500);
}

searchModes.forEach(b=>b.addEventListener("click",()=>{
  searchModes.forEach(x=>x.classList.remove("active"));
  b.classList.add("active");
  currentMode=b.dataset.mode||"quick";
  showToast(currentMode+" mode selected");
}));

function escapeHTML(v){
  return String(v)
    .replaceAll("&","&amp;")
    .replaceAll("<","&lt;")
    .replaceAll(">","&gt;")
    .replaceAll('"',"&quot;")
    .replaceAll("'","&#039;");
}

function showLoadingState(){
  answerContent.innerHTML='<div class="loading-state"><div class="loading-spinner"></div><p>Infinity AI is searching and analyzing sources...</p></div>';
  sourcesList.innerHTML="";
  webResultsList.innerHTML="";
  relatedQuestions.innerHTML="";
}

function startSearch(q=null){
  const value=(q!==null?q:searchInput.value).trim();

  if(!value){
    showToast("Please enter something to search.");
    searchInput.focus();
    return;
  }

  currentQuery=value;
  conversationHistory.push({
    role:"user",
    content:value
  });

  resultsSection.classList.remove("hidden");
  resultsSection.scrollIntoView({
    behavior:"smooth",
    block:"start"
  });

  resultsTitle.textContent=value;
  showLoadingState();

  searchWithAPI(value);
}

async function searchWithAPI(q){
  try{
    
const url="https://tight-mode-c16c.mohd936ahsan.workers.dev/api/search?q="+encodeURIComponent(q);
    const response=await fetch(url);

    const data=await response.json();

    if(!response.ok){
      throw new Error(data.error||"Search failed");
    }

    const results=Array.isArray(data.results)?data.results:[];

    if(!results.length){
      answerContent.innerHTML=`
        <h3>Infinity Search AI</h3>
        <p>No web results were found for <strong>${escapeHTML(q)}</strong>.</p>
      `;

      sourcesList.innerHTML="";
      webResultsList.innerHTML="";
      generateRelatedQuestions(q);
      return;
    }

    answerContent.innerHTML=`
      <h3>Infinity Search AI</h3>
      <p>Live web results found for:</p>
      <p><strong>${escapeHTML(q)}</strong></p>
      <p>Infinity Search AI searched the web and found ${results.length} relevant sources.</p>
    `;

    webResultsList.innerHTML=results.map(r=>{
      const title=r.title||"Search Result";
      const url=r.url||"#";
      const content=r.content||r.snippet||"";

      return `
        <a class="web-result"
           href="${escapeHTML(url)}"
           target="_blank"
           rel="noopener noreferrer">

          <div class="web-result-site">
            ${escapeHTML(url)}
          </div>

          <h4>${escapeHTML(title)}</h4>

          <p>${escapeHTML(content)}</p>
        </a>
      `;
    }).join("");

    sourcesList.innerHTML=results.map((r,i)=>`
      <div class="source-card">
        <span class="source-number">${i+1}</span>
        <h4>${escapeHTML(r.title||"Source")}</h4>
        <p>${escapeHTML(r.url||"")}</p>
      </div>
    `).join("");

    generateRelatedQuestions(q);

  }catch(error){

    console.error("Infinity Search error:",error);

    answerContent.innerHTML=`
      <h3>Search Error</h3>
      <p>${escapeHTML(error.message||"Something went wrong.")}</p>
    `;

    sourcesList.innerHTML="";
    webResultsList.innerHTML="";

    showToast("Search failed");
  }
}

function generateDemoAnswer(q){
  const safe=escapeHTML(q);

  let mode=
    currentMode==="quick"
      ?"Quick Search"
      :currentMode==="deep"
      ?"Deep Search"
      :"Research Mode";

  answerContent.innerHTML=`
    <h3>${mode}</h3>
    <p>You searched for: <strong>${safe}</strong></p>
    <p>Infinity Search AI is connected to live web search.</p>
  `;

  generateDemoSources();
  generateDemoWebResults(q);
  generateRelatedQuestions(q);
}

function generateDemoSources(){
  sourcesList.innerHTML=[
    ["1","Primary Web Source"],
    ["2","Supporting Source"],
    ["3","Verification Source"]
  ].map(x=>`
    <div class="source-card">
      <span class="source-number">${x[0]}</span>
      <h4>${x[1]}</h4>
      <p>A live source will appear here after the search.</p>
    </div>
  `).join("");
}

function generateDemoWebResults(q){
  const s=escapeHTML(q);

  webResultsList.innerHTML=[
    ["Web Search",`${s} — Search Result`],
    ["Trusted Sources",`Information related to ${s}`],
    ["Research",`Research about ${s}`]
  ].map(x=>`
    <a class="web-result" href="#" onclick="return false">
      <div class="web-result-site">${x[0]}</div>
      <h4>${x[1]}</h4>
      <p>Real-time results will be displayed here.</p>
    </a>
  `).join("");
}

function generateRelatedQuestions(q){
  const arr=[
    `What are the latest developments about ${q}?`,
    `Can you explain ${q} simply?`,
    `What are the advantages and disadvantages of ${q}?`,
    `Can you compare the best options related to ${q}?`
  ];

  relatedQuestions.innerHTML=arr.map(x=>`
    <button class="related-question">
      ${escapeHTML(x)}
    </button>
  `).join("");

  document.querySelectorAll(".related-question").forEach(b=>{
    b.addEventListener("click",()=>{
      searchInput.value=b.textContent.trim();
      startSearch();
    });
  });
}

searchBtn.addEventListener("click",()=>startSearch());

searchInput.addEventListener("keydown",e=>{
  if(e.key==="Enter"){
    e.preventDefault();
    startSearch();
  }
});

followupBtn.addEventListener("click",()=>{
  const q=followupInput.value.trim();

  if(!q){
    showToast("Type a follow-up question first.");
    return;
  }

  followupInput.value="";
  startSearch(q);
});

followupInput.addEventListener("keydown",e=>{
  if(e.key==="Enter"){
    e.preventDefault();
    followupBtn.click();
  }
});

newSearchBtn.addEventListener("click",()=>{
  searchInput.value="";
  resultsSection.classList.add("hidden");
  conversationHistory=[];
  window.scrollTo({
    top:0,
    behavior:"smooth"
  });
  searchInput.focus();
});

exampleButtons.forEach(b=>{
  b.addEventListener("click",()=>{
    searchInput.value=b.textContent.trim();
    startSearch();
  });
});

if(localStorage.getItem("infinity-theme")==="light"){
  document.body.classList.add("light");
}

themeBtn.addEventListener("click",()=>{
  document.body.classList.toggle("light");

  localStorage.setItem(
    "infinity-theme",
    document.body.classList.contains("light")
      ?"light"
      :"dark"
  );
});

function closeSidebar(){
  sidebar.classList.remove("open");
  sidebarOverlay.classList.remove("active");
}

mobileMenu.addEventListener("click",()=>{
  sidebar.classList.add("open");
  sidebarOverlay.classList.add("active");
});

sidebarOverlay.addEventListener("click",closeSidebar);

navItems.forEach(i=>{
  i.addEventListener("click",e=>{
    e.preventDefault();

    navItems.forEach(x=>x.classList.remove("active"));

    i.classList.add("active");

    closeSidebar();
  });
});

const featureQueries={
  research:"Research this topic in depth",
  compare:"Compare the best options",
  news:"What is the latest news today?",
  shopping:"Find the best products and compare them",
  coding:"Help me write and debug code",
  documents:"Analyze my PDF or document"
};

featureCards.forEach(c=>{
  c.addEventListener("click",()=>{
    searchInput.value=
      featureQueries[c.dataset.feature]||
      "Help me with this task";

    startSearch();
  });
});

fileBtn.addEventListener("click",()=>{
  fileInput.click();
});

fileInput.addEventListener("change",e=>{
  if(e.target.files[0]){
    showToast(e.target.files[0].name+" selected");
  }
});

imageBtn.addEventListener("click",()=>{
  imageInput.click();
});

imageInput.addEventListener("change",e=>{
  if(e.target.files[0]){
    showToast(e.target.files[0].name+" selected");
  }
});

const SR=
  window.SpeechRecognition||
  window.webkitSpeechRecognition;

if(SR){

  const r=new SR();

  r.continuous=false;
  r.interimResults=false;
  r.lang="en-IN";

  r.onstart=()=>{
    showToast("Listening...");
  };

  r.onresult=e=>{
    const t=e.results[0][0].transcript;

    searchInput.value=t;

    startSearch(t);
  };

  r.onerror=()=>{
    showToast("Voice search could not start.");
  };

  voiceBtn.addEventListener("click",()=>{
    try{
      r.start();
    }catch(e){}
  });

}else{

  voiceBtn.addEventListener("click",()=>{
    showToast(
      "Voice search is not supported in this browser."
    );
  });

}

copyAnswerBtn.addEventListener("click",async()=>{
  try{

    await navigator.clipboard.writeText(
      answerContent.innerText
    );

    showToast("Answer copied");

  }catch(e){

    showToast("Could not copy answer");

  }
});

shareAnswerBtn.addEventListener("click",async()=>{

  if(navigator.share){

    try{

      await navigator.share({
        title:"Infinity Search AI",
        text:`Infinity Search AI\n\n${currentQuery}`
      });

    }catch(e){}

  }else{

    try{

      await navigator.clipboard.writeText(
        `Infinity Search AI\n\n${currentQuery}`
      );

      showToast("Share text copied");

    }catch(e){}

  }

});

document
  .querySelectorAll(".feedback-btn")
  .forEach(b=>{
    b.addEventListener("click",()=>{
      showToast("Thanks for the feedback!");
    });
  });

document.addEventListener("keydown",e=>{

  if(
    (e.ctrlKey||e.metaKey)&&
    e.key.toLowerCase()==="k"
  ){
    e.preventDefault();
    searchInput.focus();
  }

  if(e.key==="Escape"){
    closeSidebar();
  }

});
