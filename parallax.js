(()=>{'use strict';
const steps=[
{name:'Start',title:'Start in the right place',icon:'compass',items:['A 5-minute questionnaire finds your level','A first-week checklist, with a badge for every step','Set up ORCID, Google Scholar and Web of Science','Your own road to publication, with a target date','Sign up with Google, LinkedIn or email','Half price for students in many countries']},
{name:'Learn',title:'Learn the method',icon:'book-open',items:['Narrative review, systematic review, meta-analysis and manuscripts','Short videos, quizzes and real tasks, week by week','Feedback on your work before you move on','Weekly goals, streaks and reminders','Live sessions, and replays if you miss one','Badges to share as you finish each part']},
{name:'Question',title:'Find a question worth asking',icon:'lightbulb',items:['Find the gap and write a clear PICO question','Check that nobody has answered it already','Match the study type to the question','Mentors propose topics, with the gap and the plan','Every topic is reviewed within 3 days','Fourteen kinds of study, from reviews to trials']},
{name:'Team',title:'Join a mentored team',icon:'users',items:['See open projects, their roles and who leads them','Apply for one clear role','Hear back from the mentor','A private workspace for every team','A permanent meeting room for every team','Up to two projects at a time, so you can finish them']},
{name:'Plan',title:'Plan it properly',icon:'clipboard-list',items:['A task board made for your type of study','The right guideline: PRISMA, STROBE, CARE and more','Protocol, registration and ethics as tasks','Who does what, and by when','Reminders before every deadline','One record of what each person contributed']},
{name:'Search',title:'Search and build the library',icon:'search',items:['Search strategy taught step by step','Import from PubMed, Scopus, Web of Science, Embase and Zotero','Duplicates found and shown side by side','References checked against Crossref and PubMed','Free full texts found and attached','Your in-house shared library, with unlimited space']},
{name:'Screen',title:'Screen as a team',icon:'filter',items:['Title, abstract and full-text screening','Blinded, with at least two people on every paper','Include, exclude and PICO words in colour','Likely papers ranked first as you go','Conflicts settled, and agreement measured','The PRISMA diagram fills itself in','In-house screening, with no extra subscription']},
{name:'Collect',title:'Collect and appraise',icon:'database',items:['Extraction forms made for your study','Two people extract, and differences are shown','Risk of bias and quality tools built in','Data entry and cleaning for surveys and cohorts','Case timelines, images and consent for case reports','Everything exports to a spreadsheet']},
{name:'Analyse',title:'Analyse and draw',icon:'chart-no-axes-combined',items:['Meta-analysis with RevMan and R, taught step by step','Forest and funnel plots','Subgroup and sensitivity analyses','GRADE summary of findings','Statistics for observational studies','Tables and figures, each with an owner']},
{name:'Write',title:'Write it together',icon:'pen-line',items:['Each person writes a section, and everyone can read it','Cite from the library as you write','Your journal style, from Vancouver to APA','Mentor feedback on every draft','Reviewers check the whole paper','The full manuscript, ready in Word']},
{name:'Submit',title:'Submit and respond',icon:'send',items:['Choose a journal that fits','Build the submission package','Get the manuscript ready for the journal','Answer reviewers point by point','Follow the paper: submitted, revisions, accepted','Authorship that follows what each person did']},
{name:'Publish',title:'Publish and present',icon:'award',items:['A directory of conferences that take student abstracts','Reminders before abstract deadlines','Write your abstract here, with a word count','Free poster and talk templates, and a poster workshop','Badges to share and a place on the published wall','The next project, with more behind you']}
];
const icon=n=>`<i data-lucide="${n}" aria-hidden="true"></i>`;
const lines=(n=3)=>Array.from({length:n},(_,i)=>`<div class="work-line" style="width:${[100,83,93,68][i%4]}%"></div>`).join('');
const btn=(label,extra='')=>`<button type="button" class="work-button ${extra}" data-demo-action>${label}</button>`;
const check=(label)=>`<div class="work-row"><span class="work-check">${icon('check')}</span><span>${label}</span></div>`;
const toast=label=>`<div class="work-toast action-reveal">${icon('circle-check')}<span>${label}</span></div>`;
const screens=[
()=>`<div class="work-kicker">Your starting point</div><h4>A research profile,<br>built around you.</h4><label class="work-label">Research interest<input aria-label="Illustrative research interest" class="work-input demo-typed" readonly data-text="Cardiovascular research" value="Cardiovascular research"></label>${check('Experience and goals')}${check('Your first-week checklist')}<div class="work-actions">${btn('Find my first step')}</div>${toast('Your learning path is ready')}`,
()=>`<div class="work-kicker">The academy</div><h4>Learn. Then put it to work.</h4><div class="video-surface">${icon('play')}<span>Developing a research question</span></div><div class="demo-progress"><span></span></div><div class="work-row"><span class="work-pill">Watch</span><span class="work-pill">Practice</span><span class="work-pill">Get feedback</span></div><div class="work-actions">${btn('Complete the activity')}</div>${toast('Activity complete · feedback unlocked')}`,
()=>`<div class="work-kicker">From curiosity to a clear question</div><h4>What will you investigate?</h4><label class="work-label">Your research question<input class="work-input demo-typed" aria-label="Illustrative research question" readonly data-text="How does sleep relate to heart health?" value="How does sleep relate to heart health?"></label><div class="pico-row"><span>Population</span><span>Exposure</span><span>Outcome</span></div><div class="work-actions">${btn('Send for topic review')}</div>${toast('Topic sent for Research Junction review')}`,
()=>`<div class="work-kicker">Find your contribution</div><h4>A team. A role. A shared goal.</h4><div class="work-avatars"><span class="work-avatar">${icon('user-round')}</span><span class="work-avatar">${icon('user-round')}</span><span class="work-avatar">${icon('user-round')}</span></div><div class="work-row"><strong>Literature screening</strong><span class="work-pill">Open role</span></div><p class="work-muted">Project lead · shared library · private meeting room</p><div class="work-actions">${btn('Apply for this role')}</div>${toast('Application sent · awaiting mentor review')}`,
()=>`<div class="work-kicker">Your project workspace</div><h4>A clear next step for everyone.</h4><div class="kanban"><div class="kanban-col">To do<div class="kanban-task">Agree the protocol</div></div><div class="kanban-col">In progress</div><div class="kanban-col">Reviewed<div class="kanban-task">Research question</div></div></div><div class="task-motion">Search strategy<br><span class="work-muted">Assigned to you</span></div><div class="work-actions">${btn('Update task')}</div>`,
()=>`<div class="work-kicker">The in-house library</div><h4>Your evidence. Unlimited space.</h4><input class="work-input demo-typed" aria-label="Illustrative literature search" readonly data-text="sleep AND cardiac arrhythmia" value="sleep AND cardiac arrhythmia"><div class="action-reveal"><div class="result-row">${icon('file-text')}<span>Sleep and cardiovascular outcomes<small>Sample result · abstract available</small></span></div><div class="result-row">${icon('file-text')}<span>Sleep patterns and cardiac rhythm<small>Sample result · reference checked</small></span></div><div class="result-row">${icon('file-text')}<span>A review of the available evidence<small>Sample result · add to shared library</small></span></div></div><div class="work-actions">${btn('Add to library')}<span class="library-capacity">Unlimited library space</span></div>`,
()=>`<div class="work-kicker">In-house screening · no extra subscription</div><h4>Read. Decide. Compare.</h4><div class="work-pill">Title and abstract screening</div><div class="work-document"><strong style="font-size:12px">Sample study for screening</strong>${lines(3)}</div><div class="work-actions">${btn('Exclude','secondary')}${btn('Include')}</div>${toast('Decision saved · compare with second reviewer')}`,
()=>`<div class="work-kicker">Extraction workspace</div><h4>Turn papers into structured data.</h4><table class="work-table"><thead><tr><th>Study</th><th>Design</th><th>Appraisal</th></tr></thead><tbody><tr><td>Study A</td><td>Cohort</td><td class="filled">Reviewed</td></tr><tr><td>Study B</td><td>Case-control</td><td class="filled">Reviewed</td></tr><tr><td>Study C</td><td>Survey</td><td class="filled">Check needed</td></tr></tbody></table><div class="work-actions">${btn('Save extraction')}</div>${toast('Extraction saved · ready for comparison')}`,
()=>`<div class="work-kicker">Make the evidence visible</div><h4>From data to understanding.</h4><div class="forest-plot" aria-label="Illustrative forest plot without clinical results"><div class="forest-bar"></div><div class="forest-bar"></div><div class="forest-bar"></div><div class="forest-bar"></div></div><p class="work-muted">Illustrative analysis · not clinical findings</p><div class="work-actions">${btn('Build the figure')}</div>${toast('Figure ready for interpretation and review')}`,
()=>`<div class="work-kicker">The shared manuscript</div><h4>One paper. Many contributions.</h4><div class="work-row"><span class="work-pill">Introduction</span><span class="work-pill">Methods</span><span class="work-pill">Results</span></div><div class="work-document"><div class="typed-copy demo-typed" data-text="We examined the available evidence, compared study methods, and identified the limitations that shape interpretation.">We examined the available evidence.</div>${lines(2)}</div><div class="work-actions">${btn('Request mentor feedback')}</div>${toast('Draft shared with your mentor')}`,
()=>`<div class="work-kicker">Journal submission</div><h4>Your work, ready for review.</h4><div class="action-file">${icon('file-text')}<span>Manuscript.docx</span><span>Ready</span></div><div class="action-file">${icon('files')}<span>Figures and cover letter</span><span>Ready</span></div><div class="work-row"><span class="work-check">${icon('check')}</span><span>Authors and requirements checked</span></div><div class="work-actions">${btn('Submit manuscript')}</div>${toast('Submission received · awaiting journal review')}`,
()=>`<div class="work-kicker">After review and acceptance</div><h4>Research worth sharing.</h4><div class="journal-preview"><div class="mini-journal"><small>RESEARCH JOURNAL</small><strong>A question.<br>A study.<br>A contribution.</strong><div class="journal-rule"></div><small>YOUR PUBLISHED WORK</small></div><div><span class="work-pill">Published article</span><div class="work-row">${icon('award')}<span>First publication badge</span></div><p class="work-muted">Present your findings.<br>Build on your next question.</p></div></div><div class="work-actions">${btn('Explore presentation opportunities')}</div>`
];

const root=document.getElementById('research-journey');
if(!root)return;
const section=document.getElementById('how-it-works');
const stickyTop=()=>parseFloat(getComputedStyle(section).getPropertyValue('--rj-sticky-top'))||0;
const runwayTop=()=>runway.getBoundingClientRect().top+scrollY;
const runway=document.getElementById('journey-runway');
const nav=document.getElementById('journey-nav');
const count=document.getElementById('journey-count');
const phase=document.getElementById('journey-phase');
const reduced=matchMedia('(prefers-reduced-motion:reduce)').matches;
const mobile=matchMedia('(max-width:800px)');
const pad=i=>String(i+1).padStart(2,'0');
const clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x));
const ease=x=>x*x*(3-2*x);
let current=-1,queued=false,unit=500,animation=0;
nav.innerHTML=steps.map((s,i)=>`<button type="button" data-step="${i}" ${i===0?'aria-current="step"':''}>${s.name}</button>`).join('');
function draw(i,p=0){
 if(i!==current){
 current=i;root.dataset.step=i;
 root.querySelector('.journey-copy').innerHTML=`<div class="step-tag">${pad(i)} / ${steps[i].name}</div><h3>${steps[i].title}</h3><ul>${steps[i].items.map(t=>`<li>${t}</li>`).join('')}</ul>`;
 root.querySelector('.work-body').innerHTML=screens[i]();
 root.querySelector('.demo-subcaption').textContent=['Your starting point','Learning you can put to work','A question taking shape','A place on the team','A clear plan of action','An unlimited in-house library','In-house screening · no extra subscription','Evidence ready to compare','Illustrative analysis','A manuscript taking shape','Ready for journal review','After peer review and acceptance'][i];
 count.textContent=pad(i)+' / 12';
 phase.textContent=i<4?'Find your footing':i<9?'Build the evidence':'Share the discovery';
 nav.querySelectorAll('button').forEach((b,j)=>{if(i===j)b.setAttribute('aria-current','step');else b.removeAttribute('aria-current');});
 root.querySelectorAll('[data-demo-action]').forEach(b=>b.addEventListener('click',()=>play(i)));
 if(window.lucide)lucide.createIcons();
 }
 p=reduced?1:clamp(p/.82);
 const reveal=reduced?1:ease(clamp((p-.56)/.18));
 root.style.setProperty('--scene-progress',p);root.style.setProperty('--reveal',reveal);
 root.style.setProperty('--scene-drift',`${reduced?0:(p-.5)*12}px`);
 root.style.setProperty('--cursor-x',`${52+29*ease(clamp((p-.08)/.46))}%`);
 root.style.setProperty('--cursor-y',`${38+42*ease(clamp((p-.08)/.46))}%`);
 root.style.setProperty('--cursor-scale',p>.52&&p<.61?.82:1);
 const click=clamp((p-.53)/.19);root.style.setProperty('--pulse',p>.53&&p<.72?1-click:0);root.style.setProperty('--pulse-scale',.6+click*1.3);
 root.querySelectorAll('.demo-typed').forEach(t=>{const full=t.dataset.text;const shown=p<.03?full:full.slice(0,Math.max(1,Math.round(full.length*clamp(p/.5))));if(t.tagName==='INPUT')t.value=shown;else t.textContent=shown;});
 document.querySelector('.journey-progress').style.setProperty('--total-progress',`${(i+p)/12*100}%`);
}
function play(i){cancelAnimationFrame(animation);if(reduced){draw(i,1);return;}const start=performance.now();function tick(now){const p=clamp((now-start)/2200);draw(i,p*.8);if(p<1)animation=requestAnimationFrame(tick);}animation=requestAnimationFrame(tick);}
function layout(){unit=Math.max(420,innerHeight*.75);runway.style.height=(unit*12+document.querySelector('.journey-sticky').offsetHeight)+'px';update();}
function update(){queued=false;if(mobile.matches||reduced)return;const offset=scrollY+stickyTop()-runwayTop();const position=clamp(offset/unit,0,11.99);const i=Math.floor(position);draw(i,position-i);}
window.addEventListener('scroll',()=>{if(!queued){queued=true;requestAnimationFrame(update);}},{passive:true});
window.addEventListener('wheel',()=>cancelAnimationFrame(animation),{passive:true});
window.addEventListener('touchstart',()=>cancelAnimationFrame(animation),{passive:true});
window.addEventListener('resize',layout);
nav.querySelectorAll('button').forEach((b,i)=>b.addEventListener('click',()=>{cancelAnimationFrame(animation);if(mobile.matches||reduced){draw(i,0);play(i);window.scrollTo({top:root.getBoundingClientRect().top+scrollY-stickyTop()-8,behavior:reduced?'auto':'smooth'});}else{window.scrollTo({top:runwayTop()-stickyTop()+(i+.03)*unit,behavior:'smooth'});}}));
draw(0,0);layout();if(window.lucide)lucide.createIcons();
})();
