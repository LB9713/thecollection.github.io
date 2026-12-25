'use strict';

const SUPABASE_URL = "https://mlicdwxxvhamuqiglyeq.supabase.co";
const SUPABASE_KEY = "sb_publishable_AZjlRY8kDpgl4e3os58EPw_lf_009gF";

let db = null;

try {
    db = window.supabase.createClient(
        SUPABASE_URL,
        SUPABASE_KEY,
        {
            auth: {
                persistSession: false,
                autoRefreshToken: true,
                detectSessionInUrl: false
            }
        }
    );
} catch (error) {
    console.error("Supabase connection failed:", error);
}


const $=(s,r=document)=>r.querySelector(s), $$=(s,r=document)=>Array.from(r.querySelectorAll(s));
const local={get(k){try{return localStorage.getItem(k)}catch{return null}},set(k,v){try{localStorage.setItem(k,v);return true}catch{return false}}};
const root=document.documentElement;
const systemTheme=matchMedia('(prefers-color-scheme: dark)');
function applyTheme(theme){root.dataset.theme=theme;$$('.theme-symbol').forEach(e=>e.textContent=theme==='dark'?'☀':'☾');$('meta[name="theme-color"]').content=theme==='dark'?'#160f12':'#fff9ef'}
applyTheme(local.get('lb-theme')|| (systemTheme.matches?'dark':'light'));
systemTheme.addEventListener('change',e=>{if(!local.get('lb-theme'))applyTheme(e.matches?'dark':'light')});
let themeBusy=false;$$('.theme-toggle').forEach(btn=>btn.addEventListener('click',()=>{if(themeBusy)return;themeBusy=true;let next=root.dataset.theme==='dark'?'light':'dark';let flash=$('#themeFlash');flash.classList.add('theme-flash');setTimeout(()=>{applyTheme(next);local.set('lb-theme',next);flash.classList.remove('theme-flash');themeBusy=false},matchMedia('(prefers-reduced-motion: reduce)').matches?0:230)}));
$('#year').textContent=new Date().getFullYear();
function toast(message){const el=$('#toast');el.textContent=message;el.classList.add('show');clearTimeout(toast.timer);toast.timer=setTimeout(()=>el.classList.remove('show'),3000)}
const navSearch=$('#navSearch');function toggleSearch(){const show=navSearch.hidden;navSearch.hidden=!show;$$('.search-toggle').forEach(e=>e.setAttribute('aria-expanded',show));if(show)$('#navigationSearch').focus()}
$$('.search-toggle').forEach(el=>el.addEventListener('click',toggleSearch));
$('.mobile-menu-toggle').addEventListener('click',()=>{const open=$('.nav').classList.toggle('open');$('.mobile-menu-toggle').setAttribute('aria-expanded',open)});
const routes=['home','library','essays','categories','about','contact','privacy','study','preview','article'];
let current='home',previewData=null,searchTerm='',routeKey='',routeVersion=0,selectedCategory='',sortOrder='new',savedOnly=false;
const ADMIN_UID='dd58d68f-0abf-4520-a64b-95fd02a454a6';
let studyAuthorized=false,adminEpoch=0,activeArticle=null,articleLive=false;
function route(){
 const [raw,query='']=(location.hash.slice(1)||'home').split('?');
 let value=routes.includes(raw)?raw:'home';
 if(value==='preview'&&(!previewData||!studyAuthorized))value='study';
 const next=value+(value==='article'?'?'+query:'');
 if(next===routeKey)return;
 finishReading(); routeKey=next;const version=++routeVersion;
 current=value;activeArticle=null;articleLive=false;
 $$('.view').forEach(v=>v.hidden=v.id!=='view-'+value);
 $$('[data-route]').forEach(e=>e.dataset.route===value?e.setAttribute('aria-current','page'):e.removeAttribute('aria-current'));
 $('.nav').classList.remove('open');$('.mobile-menu-toggle').setAttribute('aria-expanded','false');
 navSearch.hidden=true;$$('.search-toggle').forEach(e=>e.setAttribute('aria-expanded','false'));
 document.title=({home:'The Collection',library:'The Library',essays:'Essays',categories:'Categories',about:'About',contact:'Write to Me',privacy:'Privacy',study:'The Private Study',preview:'Draft preview',article:'Article'}[value])+' — Lakshita Bhatia.';
 setMeta('A collection of thoughts, questions and perspectives.');
 window.scrollTo({top:0,behavior:'instant'});
 if(value==='home')revealHome();
 if(value==='study')syncStudy();
 if(['home','library','essays','categories'].includes(value)){renderPublicLists();loadPublicLists();}
 if(value==='about')loadBiography(false);
 if(value==='article')openPublicArticle(new URLSearchParams(query).get('slug')||'',version);
 else if(!['study','preview'].includes(value))trackPublicPage(value);
 if(value==='preview')updateProgress();
 updateConsentUI();
}
window.addEventListener('hashchange',route);
navSearch.addEventListener('submit',e=>{e.preventDefault();searchTerm=$('#navigationSearch').value.trim();savedOnly=false;selectedCategory='';if(current==='essays')renderPublicLists();else location.hash='essays';navSearch.hidden=true});
$$('.article-search').forEach(e=>e.addEventListener('input',()=>{searchTerm=e.value;renderPublicLists()}));
$$('.category-filter').forEach(e=>e.addEventListener('change',()=>{selectedCategory=e.value;renderPublicLists()}));
$$('.sort-filter').forEach(e=>e.addEventListener('change',()=>{sortOrder=e.value;renderPublicLists()}));
let observer;function revealHome(){if(observer)observer.disconnect();let items=$$('.reveal');if(!('IntersectionObserver' in window)||matchMedia('(prefers-reduced-motion: reduce)').matches){items.forEach(e=>e.classList.add('visible'));return}observer=new IntersectionObserver(entries=>entries.forEach(e=>{if(e.isIntersecting){e.target.classList.add('visible');observer.unobserve(e.target)}}),{threshold:.13});items.forEach(e=>observer.observe(e))}
const intro=$('#introOverlay');
let introActive=false, introFinishing=false, walkCancel=null, introToken=0, introWatchdog=null;
const pageAreas=[$('.site-header'),$('#main'),$('.mobile-nav'),$('.site-footer'),$('#analyticsConsent')];
function finishIntro(fast=false){
 if(!introActive||introFinishing)return;
 introActive=false;introFinishing=true;introToken++;clearTimeout(introWatchdog);
 const fadeMs=fast?260:900;
 intro.style.setProperty('--walk-fade-time',fadeMs+'ms');
 // Render the real collection underneath the still-visible final walking frame.
 if(location.hash!=='#library')location.hash='library';
 route();
 const cleanup=()=>{
  walkCancel?.();walkCancel=null;
  intro.hidden=true;intro.classList.remove('is-exiting');
  document.body.style.overflow='';
  pageAreas.forEach(el=>{if(el)el.inert=false});
  introFinishing=false;
  if(current==='library')$('#main').focus({preventScroll:true});
 };
 // Start the dissolve only after the collection is laid out beneath it.
 void intro.offsetWidth;
 intro.classList.add('is-exiting');
 setTimeout(cleanup,fadeMs+80);
}
$('#enterLibrary').addEventListener('click',async()=>{
 if(introActive||introFinishing)return;
 if(matchMedia('(prefers-reduced-motion: reduce)').matches||!window.LibraryWalk){location.hash='library';return}
 introActive=true;const token=++introToken;
 intro.classList.remove('is-exiting');
 $('.walk-progress>span').style.width='0%';
 intro.hidden=false;document.body.style.overflow='hidden';
 pageAreas.forEach(el=>{if(el)el.inert=true});
 $('#skipIntro').focus();
 // If the graphics renderer stalls, still open the Library automatically.
 introWatchdog=setTimeout(()=>finishIntro(true),6800);
 try{
  const cancel=await window.LibraryWalk.start($('#libraryWalk'),{duration:5000,onProgress(p){$('.walk-progress>span').style.width=(p*100)+'%'},onDone:()=>finishIntro(false)});
  if(token!==introToken)cancel?.();else if(cancel)walkCancel=cancel;else finishIntro(true);
 }catch{finishIntro(true)}
});
$('#skipIntro').addEventListener('click',()=>finishIntro(true));
document.addEventListener('keydown',e=>{
 if(e.key==='Escape'){
  if(introActive){e.preventDefault();finishIntro(true);return}
  if(introFinishing){e.preventDefault();return}
  if(!navSearch.hidden)toggleSearch();
  if(!$('#toc').hidden){$('#toc').hidden=true;$('#tocToggle').setAttribute('aria-expanded','false')}
  if(!$('#articleToc').hidden){$('#articleToc').hidden=true;$('#articleTocToggle').setAttribute('aria-expanded','false')}
 }
 if((introActive||introFinishing)&&e.key==='Tab'){e.preventDefault();if(introActive)$('#skipIntro').focus()}
});
window.addEventListener('hashchange',()=>{if(introActive)finishIntro(true)});
const glow=$('#cursorLight');if(matchMedia('(pointer:fine)').matches){window.addEventListener('pointermove',e=>{if(current==='home'||current==='library'){glow.style.left=e.clientX+'px';glow.style.top=e.clientY+'px';glow.style.opacity='1'}else glow.style.opacity='0'});document.addEventListener('pointerleave',()=>glow.style.opacity='0')}
$('#contactForm').addEventListener('submit', async (e) => {
    e.preventDefault();

    const name = $('#senderName').value.trim();
    const message = $('#message').value.trim();
    const status = $('#contactStatus');
    const button = e.currentTarget.querySelector(
        'button[type="submit"]'
    );

    $('#sealAnimation').hidden = true;

    if (!message) {
        status.textContent = 'Please enter a message.';
        return;
    }

    if (!db) {
        status.textContent = 'Messaging service unavailable.';
        return;
    }

    button.disabled = true;
    status.textContent = 'Sealing your letter...';

    try {
        const { error } = await db
            .from('messages')
            .insert({
                sender_name: name || null,
                message: message
            });

        if (error) throw error;

        status.textContent = 'Your message has been delivered.';
        $('#sealAnimation').hidden = false;

        $('#senderName').value = '';
        $('#message').value = '';

        $('#sealAnimation').scrollIntoView({
            block: 'nearest',
            behavior: 'smooth'
        });

    } catch (error) {
        console.error(error);
        status.textContent =
            'Your message could not be sent. Please try again.';
    } finally {
        button.disabled = false;
    }
});
function sanitizeHTML(html){
    const input=document.createElement('template');
    input.innerHTML=String(html||'');
    const output=document.createElement('div');
    const allowed=new Set(['P','DIV','BR','B','STRONG','I','EM','U','H2','H3','BLOCKQUOTE','UL','OL','LI','A','TABLE','TBODY','THEAD','TR','TD','TH','SPAN','SUP','SUB']);
    const blocked=new Set(['SCRIPT','STYLE','IFRAME','OBJECT','EMBED','IMG','VIDEO','AUDIO','TEMPLATE','FORM','INPUT','BUTTON','NOSCRIPT','LINK','META']);
    function copyNode(node,parent){
        if(node.nodeType===Node.TEXT_NODE){parent.append(document.createTextNode(node.textContent));return}
        if(node.nodeType!==Node.ELEMENT_NODE || node.namespaceURI!=='http://www.w3.org/1999/xhtml' || blocked.has(node.tagName))return;
        let target=parent;
        if(allowed.has(node.tagName)){
            target=document.createElement(node.tagName.toLowerCase());
            if(node.tagName==='A'){
                try{const u=new URL(node.getAttribute('href')||'');if(['http:','https:'].includes(u.protocol)){target.href=u.href;target.rel='noopener noreferrer';target.target='_blank'}}catch{}
            }
            parent.append(target);
        }
        for(const child of node.childNodes)copyNode(child,target);
    }
    for(const node of input.content.childNodes)copyNode(node,output);
    return output.innerHTML;
}
function node(tag,content='',cls=''){const e=document.createElement(tag);if(content!=='')e.textContent=content;if(cls)e.className=cls;return e}
function button(label,handler,cls='button button-quiet'){const b=node('button',label,cls);b.type='button';b.addEventListener('click',handler);return b}
function empty(target,msg){target.replaceChildren(node('p',msg,'empty-copy'))}
function num(n){return Number(n||0).toLocaleString('en-IN')}
function dateLabel(date){return date?new Date(date).toLocaleDateString('en-IN',{day:'numeric',month:'long',year:'numeric'}):''}
function duration(n){n=Math.max(0,Math.round(Number(n)||0));return Math.floor(n/60)+'m '+n%60+'s'}
function errorLog(label,error){console.warn(label,error?.code||error?.message||String(error))}
function setMeta(description){const m=$('meta[name="description"]');if(m)m.content=description||'A collection of thoughts, questions and perspectives.'}
function uuid(){return crypto.randomUUID()}
function readJSON(key,fallback){try{return JSON.parse(local.get(key)||'null')??fallback}catch{return fallback}}
function savedArticles(){const v=readJSON('collection-saved-articles',{});return v&&typeof v==='object'&&!Array.isArray(v)?v:{}}
function articleLink(a){return '#article?slug='+encodeURIComponent(a.slug)}
function getActor(){let id=local.get('collection-reader-id');if(!id){id=uuid();if(!local.set('collection-reader-id',id))return sessionActor||(sessionActor=id)}return id}
let sessionActor='';
let publicArticles=[],metrics={},listState='loading',listRequest=0,metricsAvailable=false;
const publicFields='id,slug,title,subtitle,description,category,word_count,published_at,status';
async function loadPublicLists(){
 if(!db){listState='error';renderPublicLists();return}
 const req=++listRequest;
 try{
  const {data,error}=await db.from('articles').select(publicFields).eq('status','published').lte('published_at',new Date().toISOString()).order('published_at',{ascending:false}).limit(1000);
  if(req!==listRequest)return;if(error)throw error;
  publicArticles=data||[];listState='ready';metricsAvailable=false;renderPublicLists();
  const result=await db.rpc('collection_metrics');
  if(req!==listRequest)return;
  if(result.error)throw result.error;
  metrics=Object.fromEntries((result.data||[]).map(x=>[x.article_id,x]));metricsAvailable=true;renderPublicLists();
 }catch(e){if(req!==listRequest)return;errorLog('Collection loading',e);if(listState!=='ready')listState='error';renderPublicLists()}
}
function listItem(a,showViews=false){
 const el=node('a','','article-list-item');el.href=articleLink(a);el.append(node('h3',a.title));
 if(a.description||a.subtitle)el.append(node('p',a.description||a.subtitle));
 el.append(node('span',[a.category,dateLabel(a.published_at),Math.max(1,Math.ceil(a.word_count/220))+' min read',showViews&&metricsAvailable?num(metrics[a.id]?.views)+' measured views':''].filter(Boolean).join(' · '),'article-list-meta'));
 return el
}
function makeBook(a){
 const el=node('a','','library-book');el.href=articleLink(a);el.setAttribute('aria-label',a.title);
 const front=node('span','','book-front');front.append(node('span','Lakshita Bhatia.','book-top'),node('strong',a.title),node('small',a.category||'Essay'),node('span','✧','book-ornament'));
 el.append(node('span','','book-pages'),front,node('span',a.description||a.subtitle||a.title,'book-description'));return el
}
function renderPublicLists(){
 const cats=[...new Set([...publicArticles,...Object.values(savedArticles())].map(a=>a.category).filter(Boolean))].sort((a,b)=>a.localeCompare(b));
 $$('.category-filter').forEach(s=>{s.replaceChildren(new Option('All categories',''));cats.forEach(c=>s.add(new Option(c,c)));if(cats.includes(selectedCategory))s.value=selectedCategory});
 $$('.sort-filter').forEach(s=>s.value=sortOrder);
 $$('.article-search').forEach(s=>{if(s.value!==searchTerm)s.value=searchTerm});
 $('#knownCategories').replaceChildren(...cats.map(c=>new Option(c,c)));
 const filter=arr=>arr.filter(a=>(!searchTerm||a.title.toLowerCase().includes(searchTerm.toLowerCase()))&&(!selectedCategory||a.category===selectedCategory)).sort((a,b)=>(sortOrder==='old'?1:-1)*(Date.parse(a.published_at)-Date.parse(b.published_at)));
 const books=$('#libraryBooks'),rows=filter(savedOnly?Object.values(savedArticles()):publicArticles);
 const status=listState==='error'?'Could not reach the collection. Refresh or open saved articles.':listState==='loading'?'Loading collection…':'';
 $('#libraryStatus').textContent=savedOnly?'Saved on this device. '+rows.length+' article(s).':status;
 $('#showBookmarks').textContent=savedOnly?'Show all articles':'Saved articles';
 books.classList.toggle('has-books',rows.length>0);books.replaceChildren();
 if(rows.length)books.append(...rows.map(makeBook));else books.append(node('div','✧','empty-emblem'),node('h2',savedOnly?'No saved articles.':status|| (searchTerm||selectedCategory?'No matching articles.':'The collection is empty.'),'empty-result'),node('p',savedOnly?'Save an article from its reading page.':'Published articles will appear here as books.','empty-detail'));
 books.append(node('div','','shelf-edge'));
 const essays=filter(publicArticles);$('#essayList').replaceChildren(...essays.map(a=>listItem(a)));if(!essays.length)empty($('#essayList'),status||'No matching published articles.');
 $('#latestArticles').replaceChildren(...publicArticles.slice(0,4).map(a=>listItem(a)));if(!publicArticles.length)empty($('#latestArticles'),status||'New articles will appear here.');
 const ranked=publicArticles.filter(a=>Number(metrics[a.id]?.views)>0).sort((a,b)=>Number(metrics[b.id].views)-Number(metrics[a.id].views)).slice(0,4);
 $('#mostReadArticles').replaceChildren(...ranked.map(a=>listItem(a,true)));if(!ranked.length)empty($('#mostReadArticles'),metricsAvailable?'No measured readership yet.':listState==='ready'?'Readership data unavailable.':status);
 const categoryList=$('#categoryList');categoryList.replaceChildren(...cats.filter(c=>publicArticles.some(a=>a.category===c)).map(c=>button(c+' · '+publicArticles.filter(a=>a.category===c).length,()=>{selectedCategory=c;searchTerm='';savedOnly=false;location.hash='essays'},'button button-outline')));
 if(!categoryList.children.length)empty(categoryList,status||'Categories appear when articles are published.');
}
$('#showBookmarks').addEventListener('click',()=>{savedOnly=!savedOnly;searchTerm='';selectedCategory='';renderPublicLists()});
$('#refreshLibrary').addEventListener('click',loadPublicLists);

let drafts=[],activeDraft=null,editorDirty=false,saveBusy=false;
const editor=$('#editorPanel'),draftBody=$('#draftBody');
function countWords(t){return String(t||'').trim().split(/\s+/).filter(Boolean).length}
function htmlWordCount(html){const temp=node('div');temp.innerHTML=html.replace(/<\/?(?:p|div|h2|h3|blockquote|li|td|th|br|tr)\b[^>]*>/gi,' ');return countWords(temp.textContent)}
function slugFor(title,id){return (title.toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9]+/g,'-').replace(/^-+|-+$/g,'').slice(0,130)||'article')+'-'+id.slice(0,12)}
function currentDraft(){
 const title=$('#draftTitle').value.trim(),body=sanitizeHTML(draftBody.innerHTML),tmp=node('div');tmp.innerHTML=body;
 return {id:activeDraft.id,slug:activeDraft.slug||slugFor(title,activeDraft.id),title,subtitle:$('#draftSubtitle').value.trim(),description:$('#draftDescription').value.trim(),category:$('#draftCategory').value.trim(),body_html:body,word_count:htmlWordCount(body),updated_at:new Date().toISOString(),status:activeDraft.status||'draft',published_at:activeDraft.published_at||null}
}
function localDrafts(){const v=readJSON('lb-prototype-drafts',[]);return Array.isArray(v)?v:[]}
function updateWords(){
 $('#draftWords').textContent=countWords(draftBody.innerText)+' words';
 $('#coverTitle').textContent=$('#draftTitle').value.trim()||'Untitled article';$('#coverSubtitle').textContent=$('#draftSubtitle').value.trim()||'Your subtitle';$('#coverDescription').textContent=$('#draftDescription').value.trim()||'The title, subtitle and description will appear here as you write.';
}
function changed(){editorDirty=true;updateWords()}
function canLeave(){return !editorDirty||confirm('Discard unsaved changes?')}
function openEditor(d={}){
 if(!studyAuthorized||saveBusy||!canLeave())return;
 activeDraft={id:d.id||uuid(),slug:d.slug||'',status:d.status||'draft',published_at:d.published_at||null};
 $('#draftTitle').value=d.title||'';$('#draftSubtitle').value=d.subtitle||'';$('#draftDescription').value=d.description||'';$('#draftCategory').value=d.category||'';draftBody.innerHTML=sanitizeHTML(d.body_html||'');
 editor.hidden=false;editorDirty=false;
 $('#saveDraft').disabled=activeDraft.status==='published';$('#publishArticle').textContent=activeDraft.status==='published'?'Publish changes':'Publish now';$('#editorStatus').textContent=activeDraft.status==='published'?'Edits become public when you publish changes.':'Drafts stay private until you publish.';
 updateWords();editor.scrollIntoView({behavior:'smooth',block:'start'});$('#draftTitle').focus();
}
function renderDraftList(){
 if(!studyAuthorized)return;
 $('#publishedCount').textContent=drafts.filter(d=>d.status==='published').length;$('#draftCount').textContent=drafts.filter(d=>d.status==='draft').length;
 const target=$('#draftList');target.replaceChildren();$('#importLocalDrafts').hidden=!localDrafts().length;
 if(!drafts.length){empty(target,'No articles or drafts yet. Start with New article.');return}
 for(const d of drafts){
  const row=node('div','','draft-row'),label=node('div');label.append(node('strong',d.title||'Untitled draft'),node('span',(d.status==='published'?'Published':'Private draft')+' · '+dateLabel(d.updated_at),'row-meta'));
  const actions=node('div');actions.append(button('Edit',()=>openEditor(d)));
  if(d.status==='published'){const link=node('a','Read','button button-quiet');link.href=articleLink(d);actions.append(link)}
  actions.append(button('Delete',async()=>{if(!studyAuthorized||saveBusy||!confirm('Permanently delete this article and its comments, likes and article analytics?'))return;const epoch=adminEpoch;try{const {error}=await db.from('articles').delete().eq('id',d.id);if(error)throw error;if(!studyAuthorized||epoch!==adminEpoch)return;if(activeDraft?.id===d.id){editor.hidden=true;activeDraft=null;editorDirty=false}toast('Article deleted.');loadPrivateArticles();loadPublicLists();loadAnalytics()}catch(e){errorLog('Delete article',e);toast('Could not delete article.')}}));
  row.append(label,actions);target.append(row)
 }
}
let privateRequest=0;
async function loadPrivateArticles(){
 if(!studyAuthorized||!db)return;const epoch=adminEpoch,req=++privateRequest;$('#writingStatus').textContent='Loading writings…';
 try{const {data,error}=await db.from('articles').select('*').order('updated_at',{ascending:false}).limit(1000);if(epoch!==adminEpoch||req!==privateRequest||!studyAuthorized)return;if(error)throw error;drafts=data||[];renderDraftList();$('#writingStatus').textContent='Connected · '+drafts.length+' writings';$('#studyConnection').textContent='Publishing database connected.'}
 catch(e){if(epoch!==adminEpoch||req!==privateRequest)return;errorLog('Private writings',e);$('#writingStatus').textContent='Unable to load writings. Check the SQL setup or connection.';$('#studyConnection').textContent='Publishing database unavailable. Run database.sql and refresh.'}
}
$('#newDraft').addEventListener('click',()=>openEditor());
$('#closeEditor').addEventListener('click',()=>{if(!saveBusy&&canLeave()){editor.hidden=true;activeDraft=null;editorDirty=false;draftBody.replaceChildren()}});
$('#refreshDrafts').addEventListener('click',loadPrivateArticles);
draftBody.addEventListener('input',changed);
['#draftTitle','#draftSubtitle','#draftDescription','#draftCategory'].forEach(id=>$(id).addEventListener('input',changed));
$$('.editor-toolbar button').forEach(b=>{b.addEventListener('mousedown',e=>e.preventDefault());b.addEventListener('click',()=>{draftBody.focus();if(b.dataset.command)document.execCommand(b.dataset.command,false,null);if(b.dataset.block)document.execCommand('formatBlock',false,b.dataset.block);changed()})});
draftBody.addEventListener('paste',e=>{e.preventDefault();const rich=e.clipboardData?.getData('text/html');if(rich)document.execCommand('insertHTML',false,sanitizeHTML(rich));else document.execCommand('insertText',false,e.clipboardData?.getData('text/plain')||'');changed()});
async function saveArticle(publish){
 if(!studyAuthorized||!activeDraft||saveBusy)return;
 const data=currentDraft(),epoch=adminEpoch;
 if(!publish&&data.status==='published')return;
 if(publish&&(!data.title||!data.word_count)){ $('#editorStatus').textContent='Enter a title and article content before publishing.';return}
 if(publish&&!confirm(data.status==='published'?'Publish these changes immediately?':'Publish this article for everyone to read?'))return;
 if(data.body_html.length>500000||data.word_count>100000){$('#editorStatus').textContent='Article is too long.';return}
 if(publish){data.status='published';data.published_at=data.published_at||new Date().toISOString()}
 saveBusy=true;draftBody.contentEditable='false';for(const id of ['draftTitle','draftSubtitle','draftDescription','draftCategory'])$('#'+id).disabled=true;$('#saveDraft').disabled=true;$('#publishArticle').disabled=true;$('#editorStatus').textContent=publish?'Publishing…':'Saving private draft…';
 try{
  const {error}=await db.from('articles').upsert(data,{onConflict:'id'});if(error)throw error;
  if(epoch!==adminEpoch||!studyAuthorized)return;
  activeDraft={id:data.id,slug:data.slug,status:data.status,published_at:data.published_at};editorDirty=false;$('#editorStatus').textContent=publish?'Published. Your article is now in The Collection.':'Saved privately in Supabase.';$('#publishArticle').textContent=publish?'Publish changes':'Publish now';toast(publish?'Article published.':'Private draft saved.');loadPrivateArticles();loadPublicLists();loadAnalytics();
 }catch(e){if(epoch!==adminEpoch)return;errorLog('Save article',e);$('#editorStatus').textContent='Unable to save. Your writing remains in the editor; please retry.'}
 finally{saveBusy=false;draftBody.contentEditable='true';for(const id of ['draftTitle','draftSubtitle','draftDescription','draftCategory'])$('#'+id).disabled=false;if(epoch===adminEpoch){$('#saveDraft').disabled=activeDraft?.status==='published';$('#publishArticle').disabled=false}}
}
$('#saveDraft').addEventListener('click',()=>saveArticle(false));$('#publishArticle').addEventListener('click',()=>saveArticle(true));
$('#exportArticles').addEventListener('click',async()=>{if(!studyAuthorized)return;const epoch=adminEpoch;try{const [a,b]=await Promise.all([db.from('articles').select('*').limit(1000),db.from('author_profile').select('biography').eq('id',1).single()]);if(a.error||b.error)throw a.error||b.error;if(epoch!==adminEpoch||!studyAuthorized)return;const blob=new Blob([JSON.stringify({exported_at:new Date().toISOString(),articles:a.data,author_profile:b.data},null,2)],{type:'application/json'});const url=URL.createObjectURL(blob),link=node('a');link.href=url;link.download='the-collection-private-backup-'+new Date().toISOString().slice(0,10)+'.json';link.click();setTimeout(()=>URL.revokeObjectURL(url),1000);toast('Private backup exported. Keep it secure.')}catch(e){errorLog('Export',e);toast('Could not export backup.')}});
$('#importLocalDrafts').addEventListener('click',async()=>{const old=localDrafts();if(!studyAuthorized||!old.length||!confirm('Import '+old.length+' old local drafts privately?'))return;const epoch=adminEpoch;const b=$('#importLocalDrafts');b.disabled=true;try{const rows=old.map(d=>{const id=uuid(),body=sanitizeHTML(d.body||d.body_html||''),temp=node('div');temp.innerHTML=body;return {id,slug:slugFor(String(d.title||''),id),title:String(d.title||'').slice(0,300),subtitle:String(d.subtitle||'').slice(0,500),description:String(d.description||'').slice(0,2000),body_html:body,word_count:htmlWordCount(body),status:'draft'}});const {error}=await db.from('articles').insert(rows);if(error)throw error;if(epoch!==adminEpoch)return;local.set('lb-prototype-drafts','[]');toast('Local drafts imported.');loadPrivateArticles()}catch(e){errorLog('Import',e);toast('Could not import drafts. Local originals were kept.')}finally{b.disabled=false}});
window.addEventListener('beforeunload',e=>{if(editorDirty){e.preventDefault();e.returnValue=''}});

function makeToc(body,toc,toggle){
 toc.hidden=true;toggle.setAttribute('aria-expanded','false');toc.replaceChildren();
 $$('h2,h3',body).forEach((h,i)=>{h.id=body.id+'-section-'+i;const a=node('a',h.textContent);a.href='#'+h.id;a.addEventListener('click',e=>{e.preventDefault();h.scrollIntoView({block:'start',behavior:'smooth'});toc.hidden=true;toggle.setAttribute('aria-expanded','false')});toc.append(a)});if(!toc.children.length)toc.append(node('p','No section headings.'));
}
function showDraftPreview(){if(!studyAuthorized||!activeDraft)return;previewData=currentDraft();renderPreview();location.hash='preview'}
function renderPreview(){const d=previewData;$('#previewTitle').textContent=d.title||'Untitled draft';$('#previewSubtitle').textContent=d.subtitle;$('#previewSubtitle').hidden=!d.subtitle;$('#previewBody').innerHTML=sanitizeHTML(d.body_html)||'<p>Draft body is empty.</p>';$('#previewMeta').textContent='Private preview · '+Math.max(1,Math.ceil(d.word_count/220))+' min read · '+d.word_count+' words';makeToc($('#previewBody'),$('#toc'),$('#tocToggle'))}
$('#previewDraft').addEventListener('click',showDraftPreview);$('#draftBook').addEventListener('click',showDraftPreview);
for(const [toc,toggle] of [['#toc','#tocToggle'],['#articleToc','#articleTocToggle']])$(toggle).addEventListener('click',()=>{$(toc).hidden=!$(toc).hidden;$(toggle).setAttribute('aria-expanded',!$(toc).hidden)});
let readSize=20;
for(const [down,up,contrast,view] of [['#fontDown','#fontUp','#contrast','#view-preview'],['#articleFontDown','#articleFontUp','#articleContrast','#view-article']]){
 $(down).addEventListener('click',()=>{readSize=Math.max(14,readSize-2);root.style.setProperty('--reading-size',readSize+'px')});
 $(up).addEventListener('click',()=>{readSize=Math.min(32,readSize+2);root.style.setProperty('--reading-size',readSize+'px')});
 $(contrast).addEventListener('click',()=>{$(contrast).setAttribute('aria-pressed',$(view).classList.toggle('high-contrast'))});
}
function updateProgress(){
 if(!['preview','article'].includes(current))return;
 const view=$('#view-'+current),body=$(current==='article'?'#articleBody':'#previewBody'),bar=$('.mobile-reading-progress>div',view),wax=$('.candle-wax',view);
 if(current==='article'&&!activeArticle)return;
 const rect=body.getBoundingClientRect(),top=rect.top+window.scrollY,total=Math.max(1,body.offsetHeight),p=Math.max(0,Math.min(100,Math.round((window.scrollY+window.innerHeight-top)/total*100)));
 $(current==='article'?'#articleProgress':'#progressPercent').textContent=p+'%';wax.style.height=(90*(1-p/100)+5)+'px';$('.flame',view).hidden=p===100;$('.wick',view).hidden=p===100;bar.style.width=p+'%';
 if(currentReading&&current==='article'&&p>=95)currentReading.completed=true;
}
window.addEventListener('scroll',updateProgress,{passive:true});window.addEventListener('resize',updateProgress);
let reactionState=null,replyTo=null,commentRequest=0;
function resetReply(){replyTo=null;$('#replyStatus').hidden=true;$('#cancelReply').hidden=true}
$('#cancelReply').addEventListener('click',resetReply);
async function openPublicArticle(slug,version){
 $('#publicArticle').hidden=true;$('#articleStatus').textContent='Opening article…';$('#publicComments').replaceChildren();$('#commentBody').value='';$('#commentStatus').textContent='';resetReply();reactionState=null;$('#likeArticle').disabled=true;
 if(!slug){$('#articleStatus').textContent='Article not found.';return}
 let a=null,offline=false;
 try{if(!db)throw Error('Network unavailable');const {data,error}=await db.from('articles').select('*').eq('slug',slug).eq('status','published').lte('published_at',new Date().toISOString()).maybeSingle();if(error)throw error;a=data;if(!a){if(version===routeVersion)$('#articleStatus').textContent='This article is no longer available.';return}}
 catch(e){errorLog('Read article',e);a=savedArticles()[slug];offline=!!a}
 if(version!==routeVersion)return;
 if(!a){$('#articleStatus').textContent='Unable to open this article. Check your connection.';return}
 activeArticle=a;articleLive=!offline;
 $('#articleStatus').textContent=offline?'Offline copy · comments, likes and live counts require an internet connection.':'';
 $('#publicArticle').hidden=false;$('#articleTitle').textContent=a.title;$('#articleSubtitle').textContent=a.subtitle||'';$('#articleSubtitle').hidden=!a.subtitle;$('#articleCategory').textContent=a.category||'Essay';$('#articleMeta').textContent=[dateLabel(a.published_at),Math.max(1,Math.ceil(a.word_count/220))+' min read',num(a.word_count)+' words'].join(' · ');
 $('#articleBody').innerHTML=sanitizeHTML(a.body_html);document.title=a.title+' — The Collection';setMeta(a.description||a.subtitle||a.title);makeToc($('#articleBody'),$('#articleToc'),$('#articleTocToggle'));updateBookmark();updateProgress();
 $('#articleViews').textContent=offline?'Live views unavailable offline.':'Loading measured views…';$('#likeArticle').textContent='♡ Like';$('#commentForm').hidden=offline;$('#publicComments').replaceChildren();
 renderRecommendations(a,version);
 if(!offline){await trackPublicPage('article',a);if(version===routeVersion)loadComments()}
}
async function renderRecommendations(a,version){
 const target=$('#recommendedArticles');target.replaceChildren();if(!a.category){empty(target,'No related articles yet.');return}
 try{let result=publicArticles.filter(x=>x.category===a.category&&x.id!==a.id);
 if(db&&articleLive){const {data,error}=await db.from('articles').select(publicFields).eq('status','published').lte('published_at',new Date().toISOString()).eq('category',a.category).neq('id',a.id).limit(4);if(!error)result=data||[]}
 if(version!==routeVersion)return;target.replaceChildren(...result.slice(0,4).map(x=>listItem(x)));if(!result.length)empty(target,'No related articles yet.')}catch{if(version===routeVersion)empty(target,'Related articles unavailable.')}
}
function updateBookmark(){const saved=!!(activeArticle&&savedArticles()[activeArticle.slug]);$('#bookmarkArticle').textContent=saved?'Remove saved article':'Save article';$('#bookmarkArticle').setAttribute('aria-pressed',saved)}
$('#bookmarkArticle').addEventListener('click',()=>{if(!activeArticle)return;const saved=savedArticles(),a=activeArticle;if(saved[a.slug])delete saved[a.slug];else saved[a.slug]=a;if(local.set('collection-saved-articles',JSON.stringify(saved))){updateBookmark();toast('Saved articles updated on this device.')}else toast('Unable to save on this device.')});
$('#shareArticle').addEventListener('click',async()=>{if(!activeArticle)return;const url=new URL(location.pathname+articleLink(activeArticle),location.origin).href;try{await navigator.clipboard.writeText(url);toast('Article link copied.')}catch{prompt('Copy the article link:',url)}});
function applyReactions(r){reactionState=r;$('#articleViews').textContent=num(r.views)+' measured views';$('#likeArticle').textContent=(r.liked?'♥ ':'♡ ')+'Like · '+num(r.likes);$('#likeArticle').setAttribute('aria-pressed',!!r.liked);$('#likeArticle').disabled=false}
async function loadComments(){
 if(!activeArticle||!articleLive||current!=='article')return;const a=activeArticle,version=routeVersion,req=++commentRequest;
 try{const [c,r]=await Promise.all([db.from('perspectives').select('id,article_id,parent_id,body,created_at').eq('article_id',a.id).order('created_at',{ascending:true}).limit(200),db.rpc('article_reactions',{p_article:a.id,p_actor:getActor()})]);
 if(version!==routeVersion||req!==commentRequest)return;
 if(r.error)throw r.error;if(c.error)throw c.error;if(r.data)applyReactions(r.data);
 const map=Object.fromEntries((r.data?.comments||[]).map(x=>[x.id,x]));const target=$('#publicComments');target.replaceChildren();const records=c.data||[];
 if(!records.length){empty(target,'No perspectives yet. Be the first to share one.');return}
 const groups=new Map();for(const item of records){const key=item.parent_id||'';if(!groups.has(key))groups.set(key,[]);groups.get(key).push(item)}
 const seen=new Set();
 function add(item,depth){if(seen.has(item.id))return;seen.add(item.id);const card=node('article','','comment-card'+(depth?' is-reply':''));card.append(node('strong',depth?'Anonymous · reply':'Anonymous'),node('small',dateLabel(item.created_at)),node('p',item.body));
 const state=map[item.id]||{liked:false,likes:0},actions=node('div','','study-tools');
 const like=button((state.liked?'♥ ':'♡ ')+'Like · '+num(state.likes),async()=>{like.disabled=true;try{const {data,error}=await db.rpc('set_perspective_like',{p_perspective:item.id,p_actor:getActor(),p_liked:!state.liked});if(error)throw error;if(version!==routeVersion)return;state.liked=!state.liked;state.likes=data;like.textContent=(state.liked?'♥ ':'♡ ')+'Like · '+num(data);like.setAttribute('aria-pressed',state.liked)}catch(e){errorLog('Comment like',e);toast('Could not update like.')}finally{like.disabled=false}});
 like.setAttribute('aria-pressed',state.liked);actions.append(like,button('Reply',()=>{replyTo=item.id;$('#replyStatus').textContent='Replying to an anonymous perspective.';$('#replyStatus').hidden=false;$('#cancelReply').hidden=false;$('#commentBody').focus()}));card.append(actions);target.append(card);for(const child of groups.get(item.id)||[])add(child,depth+1)}
 for(const item of groups.get('')||[])add(item,0);for(const item of records)add(item,item.parent_id?1:0);
 if(records.length===200)target.append(node('p','Showing up to 200 perspectives.','small-note'));
 }catch(e){if(version!==routeVersion)return;errorLog('Perspectives',e);empty($('#publicComments'),'Unable to load perspectives. Reopen the article to retry.');$('#articleViews').textContent='Live views unavailable.'}
}
$('#likeArticle').addEventListener('click',async()=>{if(!articleLive||!activeArticle||!reactionState)return;const version=routeVersion,b=$('#likeArticle'),liked=!reactionState.liked;b.disabled=true;try{const {data,error}=await db.rpc('set_article_like',{p_article:activeArticle.id,p_actor:getActor(),p_liked:liked});if(error)throw error;if(version===routeVersion)applyReactions({...reactionState,liked,likes:data})}catch(e){errorLog('Article like',e);toast('Could not update like.')}finally{if(version===routeVersion)b.disabled=false}});
$('#commentForm').addEventListener('submit',async e=>{e.preventDefault();if(!articleLive||!activeArticle)return;const body=$('#commentBody').value.trim();if(!body)return;const version=routeVersion,b=$('button[type="submit"]',e.currentTarget);b.disabled=true;$('#commentStatus').textContent='Posting perspective…';try{const {error}=await db.rpc('add_perspective',{p_article:activeArticle.id,p_parent:replyTo,p_actor:getActor(),p_body:body});if(error)throw error;if(version!==routeVersion)return;$('#commentBody').value='';resetReply();$('#commentStatus').textContent='Your perspective has been published.';loadComments()}catch(e){if(version===routeVersion){errorLog('Post perspective',e);$('#commentStatus').textContent='Could not post. Please wait and try again.'}}finally{b.disabled=false}});
let currentReading=null,lastTracked='',trackingRequest=0,analyticsRequest=0,moderationRequest=0,bioRequest=0,bioDirty=false;
let analyticsChoice=local.get('collection-analytics-choice')||'';
function updateConsentUI(){
 $('#analyticsConsent').hidden=!!analyticsChoice||['study','preview'].includes(current);
 $('#analyticsPreference').textContent=analyticsChoice==='allow'?'Analytics allowed on this device.':analyticsChoice==='deny'?'Analytics declined on this device.':'No preference set.';
}
function visitorID(){
 let v=readJSON('collection-visitor-id',null);
 if(!v?.id||!v?.created||Date.now()-v.created>30*86400000){v={id:uuid(),created:Date.now()};if(!local.set('collection-visitor-id',JSON.stringify(v)))return null}
 return v.id;
}
function recordSource(){
 try{const host=new URL(document.referrer).hostname;if(host&&host!==location.hostname)return host.slice(0,150)}catch{}
 return 'Direct'
}
function deviceClass(){const ua=navigator.userAgent;return /iPad|Tablet/i.test(ua)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1)?'Tablet':/Mobi|Android/i.test(ua)?'Mobile':'Desktop'}
async function trackPublicPage(page,article=null){
 if(analyticsChoice!=='allow'||studyAuthorized||!db||['study','preview'].includes(page)||document.visibilityState==='hidden')return;
 const key=routeKey,version=routeVersion;if(lastTracked===key)return;
 const visitor=visitorID();if(!visitor)return;
 lastTracked=key;const req=++trackingRequest,event=uuid();
 try{const {data,error}=await db.rpc('record_collection_visit',{p_event:event,p_visitor:visitor,p_page:page,p_article:article?.id||null,p_device:deviceClass(),p_source:recordSource()});
 if(error)throw error;
 if(req!==trackingRequest||version!==routeVersion||analyticsChoice!=='allow'||studyAuthorized)return;
 if(data&&article){currentReading={event,visitor,seconds:0,last:Date.now(),completed:false,paused:document.visibilityState==='hidden'};updateProgress()}
 }catch(e){if(req===trackingRequest)lastTracked='';errorLog('Analytics visit',e)}
}
function readingTick(r=currentReading){if(!r)return;const now=Date.now();if(!r.paused)r.seconds+=Math.min(20,Math.max(0,(now-r.last)/1000));r.last=now;r.paused=document.visibilityState==='hidden'}
function flushReading(r=currentReading,keepalive=false){
 if(!r||analyticsChoice!=='allow'||studyAuthorized||!db)return;
 readingTick(r);const args={p_event:r.event,p_visitor:r.visitor,p_seconds:Math.min(14400,Math.floor(r.seconds)),p_completed:r.completed};
 if(keepalive){fetch(SUPABASE_URL+'/rest/v1/rpc/record_collection_reading',{method:'POST',headers:{apikey:SUPABASE_KEY,'Content-Type':'application/json'},body:JSON.stringify(args),keepalive:true}).catch(()=>{});return}
 db.rpc('record_collection_reading',args).then(({error})=>{if(error)errorLog('Reading analytics',error)}).catch(()=>{});
}
function finishReading(){if(currentReading)flushReading();currentReading=null;lastTracked='';trackingRequest++}
setInterval(()=>{if(currentReading&&document.visibilityState==='visible')flushReading()},10000);
document.addEventListener('visibilitychange',()=>{if(currentReading)flushReading(currentReading,document.visibilityState==='hidden');else if(document.visibilityState==='visible'&&!lastTracked&&(current!=='article'||articleLive))trackPublicPage(current,activeArticle)});
window.addEventListener('pagehide',()=>flushReading(currentReading,true));
function setConsent(choice){analyticsChoice=choice;local.set('collection-analytics-choice',choice);if(choice==='deny'){currentReading=null;trackingRequest++;lastTracked=''}else if(current!=='article'||articleLive)trackPublicPage(current,activeArticle);updateConsentUI()}
$('#enableAnalytics').addEventListener('click',()=>setConsent('allow'));$('#disableAnalytics').addEventListener('click',()=>setConsent('deny'));$('#consentAccept').addEventListener('click',()=>setConsent('allow'));$('#consentDecline').addEventListener('click',()=>setConsent('deny'));
function metricBlock(title,rows,labelKey){
 const box=node('section','','metrics-block');box.append(node('h4',title));if(!rows.length){box.append(node('p','No recorded activity yet.','empty-copy'));return box}
 const bars=node('div','','metric-bars'),max=Math.max(1,...rows.map(x=>Number(x.views)||0));
 for(const x of rows){const row=node('div','','metric-bar'),track=node('span','','meter-track'),fill=node('span','','meter-fill');fill.style.width=Number(x.views)/max*100+'%';track.append(fill);row.append(node('span',String(x[labelKey])),track,node('span',num(x.views)+(x.visitors===undefined?'':' / '+num(x.visitors))));bars.append(row)}box.append(bars);return box
}
function renderAnalytics(d){
 const t=$('#analyticsData');t.replaceChildren();$('#visitorCount').textContent=num(d.all_visitors);$('#totalViews').textContent=num(d.all_views);
 const grid=node('div','','metric-grid');
 for(const [title,value] of [['Measured views',num(d.views)],['Unique browsers',num(d.visitors)],['Article views',num(d.article_views)],['Average reading time',duration(d.average_seconds)],['Completion rate',Number(d.completion_pct||0)+'%'],['Article likes (all time)',num(d.article_likes)],['Comments (all time)',num(d.comments)],['Replies (all time)',num(d.replies)],['Comment likes (all time)',num(d.comment_likes)],['Comments in period',num(d.new_comments)]]){const cell=node('div','','metric-cell');cell.append(node('small',title),node('strong',value));grid.append(cell)}
 t.append(grid,metricBlock('Readership trend · views / unique browsers',d.trend||[],'period'),metricBlock('Device types · views',d.devices||[],'device'),metricBlock('Traffic sources · views',d.sources||[],'source'));
 const section=node('section','','metrics-block');section.append(node('h4','Article performance · selected period'));if(!d.articles?.length)section.append(node('p','No published articles yet.','empty-copy'));else{
 const wrap=node('div','','analytics-table-wrap'),table=node('table','','analytics-table'),head=node('thead'),tr=node('tr');for(const s of ['Article','Views','Browsers','Avg. time','Completion','Comments*','Likes*'])tr.append(node('th',s));head.append(tr);const body=node('tbody');
 for(const a of d.articles){const row=node('tr');for(const s of [a.title,num(a.views),num(a.visitors),duration(a.average_seconds),Number(a.completion_pct||0)+'%',num(a.comments),num(a.likes)])row.append(node('td',s));body.append(row)}table.append(head,body);wrap.append(table);section.append(wrap,node('p','* Comments and likes are lifetime totals.','small-note'))}
 t.append(section,node('p','Analytics measure consenting browsers, not exact people. Reading time reflects recorded visible-tab activity; completion is an estimate. Trends use India time. Visitor countries are not collected.','small-note'));
}
async function loadAnalytics(){
 if(!studyAuthorized||!db)return;const epoch=adminEpoch,req=++analyticsRequest;$('#analyticsStatus').textContent='Loading readership…';
 try{const {data,error}=await db.rpc('study_analytics',{p_days:Number($('#analyticsPeriod').value)});if(epoch!==adminEpoch||req!==analyticsRequest||!studyAuthorized)return;if(error)throw error;renderAnalytics(data);$('#analyticsStatus').textContent='Live data · '+new Date().toLocaleString('en-IN')}
 catch(e){if(epoch!==adminEpoch||req!==analyticsRequest)return;errorLog('Analytics',e);$('#analyticsStatus').textContent='Unable to load analytics. Check database setup and refresh.';$('#visitorCount').textContent='—';$('#totalViews').textContent='—';$('#analyticsData').replaceChildren()}
}
$('#refreshAnalytics').addEventListener('click',loadAnalytics);$('#analyticsPeriod').addEventListener('change',loadAnalytics);
async function loadModeration(){
 if(!studyAuthorized||!db)return;const epoch=adminEpoch,req=++moderationRequest;$('#moderationStatus').textContent='Loading reader perspectives…';
 try{
 const {data,error}=await db.from('perspectives').select('id,article_id,parent_id,body,created_at,articles(title)').order('created_at',{ascending:false}).limit(100);
 if(epoch!==adminEpoch||req!==moderationRequest||!studyAuthorized)return;if(error)throw error;
 const target=$('#moderationList');target.replaceChildren();$('#moderationStatus').textContent=data.length?'Showing '+data.length+' latest perspectives.':'No reader perspectives yet.';
 for(const item of data){const card=node('article','','comment-card');card.append(node('strong',item.articles?.title||'Article'),node('small',(item.parent_id?'Anonymous reply':'Anonymous comment')+' · '+dateLabel(item.created_at)),node('p',item.body),button('Delete perspective',async()=>{if(!studyAuthorized||!confirm('Delete this comment and any replies permanently?'))return;try{const {error}=await db.from('perspectives').delete().eq('id',item.id);if(error)throw error;if(epoch===adminEpoch){toast('Perspective deleted.');loadModeration();loadAnalytics()}}catch(e){errorLog('Delete perspective',e);toast('Could not delete perspective.')}}));target.append(card)}
 }catch(e){if(epoch!==adminEpoch||req!==moderationRequest)return;errorLog('Moderation',e);$('#moderationStatus').textContent='Unable to load comments. Check the connection.'}
}
$('#refreshModeration').addEventListener('click',loadModeration);
async function loadBiography(admin){
 if(!db||admin&&!studyAuthorized)return;const epoch=adminEpoch,req=admin?++bioRequest:0;
 if(admin&&bioDirty)return;
 if(admin)$('#bioStatus').textContent='Loading biography…';
 try{const {data,error}=await db.from('author_profile').select('biography').eq('id',1).single();if(error)throw error;
 $('#publicBio').textContent=data.biography;
 if(admin&&studyAuthorized&&epoch===adminEpoch&&req===bioRequest&&!bioDirty){$('#bioEditor').value=data.biography;$('#bioStatus').textContent='Biography connected.'}}
 catch(e){errorLog('Biography',e);if(admin&&epoch===adminEpoch)$('#bioStatus').textContent='Unable to load biography.'}
}
$('#bioEditor').addEventListener('input',()=>{bioDirty=true});
$('#saveBiography').addEventListener('click',async()=>{if(!studyAuthorized||!confirm('Update your public biography?'))return;const epoch=adminEpoch,b=$('#saveBiography'),biography=$('#bioEditor').value.trim();b.disabled=true;try{const {error}=await db.from('author_profile').update({biography}).eq('id',1);if(error)throw error;if(epoch!==adminEpoch)return;bioDirty=false;$('#publicBio').textContent=biography;$('#bioStatus').textContent='Biography updated publicly.'}catch(e){if(epoch===adminEpoch){errorLog('Biography update',e);$('#bioStatus').textContent='Unable to save biography. Please retry.'}}finally{b.disabled=false}});
// Author authentication: the email is an internal identifier, never a password.
let inboxRequest=0;
function syncStudy(){
    $('#studyLogin').hidden=studyAuthorized;
    $('#studyDashboard').hidden=!studyAuthorized;
    if(studyAuthorized && current==='study'){
        loadPrivateArticles();
        loadInbox();
        loadAnalytics();
        loadModeration();
        loadBiography(true);
    }
}
function lockStudy(){
    studyAuthorized=false;
    adminEpoch++;
    editorDirty=false;bioDirty=false;
    inboxRequest++;
    for(const id of ["analyticsData","moderationList"]) $("#"+id).replaceChildren();
    for(const id of ["publishedCount","draftCount","visitorCount","totalViews"]) $("#"+id).textContent="—";
    for(const id of ["analyticsStatus","moderationStatus","bioStatus","studyConnection","writingStatus","editorStatus"]) $("#"+id).textContent="";
    $("#bioEditor").value="";$("#draftCategory").value="";$("#importLocalDrafts").hidden=true;
    drafts=[];
    previewData=null;
    activeDraft=null;
    $('#inboxMessages').replaceChildren();
    $('#inboxStatus').textContent='';
    $('#draftList').replaceChildren();
    $('#draftCount').textContent='0';
    $('#draftTitle').value='';
    $('#draftSubtitle').value='';
    $('#draftDescription').value='';
    draftBody.replaceChildren();
    editor.hidden=true;
    $('#previewBody').replaceChildren();
    $('#toc').replaceChildren();$('#coverTitle').textContent='Untitled article';$('#coverSubtitle').textContent='Your subtitle';$('#coverDescription').textContent='The title, subtitle and description will appear here as you write.';
    $('#previewTitle').textContent='Untitled draft';
    $('#previewSubtitle').textContent='';
    $('#previewMeta').textContent='';
    $('#studyPassword').value='';
    syncStudy();
    if(current==='preview')location.hash='study';
}
$('#studyLogin').addEventListener('submit',async (e)=>{
    e.preventDefault();
    const status=$('#loginStatus');
    const button=e.currentTarget.querySelector('button[type="submit"]');
    if(!db){status.textContent='Authentication service unavailable. Refresh this page and try again.';return}
    const password=$('#studyPassword').value;
    button.disabled=true;
    status.textContent='Unlocking the Study…';
    try{
        const {data,error}=await db.auth.signInWithPassword({email:'admin@thecollection.example',password});
        if(error){
            console.warn('Sign-in failed:',error.code||error.message);
            lockStudy();
            status.textContent=/fetch|network|timeout/i.test(error.message||'')?'Cannot reach Supabase. Check your internet connection and try again.':'Unable to sign in. Check your password and try again.';
            return;
        }
        if(!data?.session || data.user?.id!==ADMIN_UID){
            await db.auth.signOut({scope:'local'});
            lockStudy();
            status.textContent='Access denied.';
            return;
        }
        studyAuthorized=true;
        finishReading();
        $('#studyPassword').value='';
        status.textContent='';
        syncStudy();
    }catch(error){
        lockStudy();
        status.textContent='Authentication failed. Please try again.';
    }finally{button.disabled=false}
});
$('#studyLogout').addEventListener('click',async ()=>{
    if(!db)return;
    if((editorDirty||bioDirty)&&!confirm('Sign out? Unsaved changes will be lost.'))return;
    lockStudy();
    try{
        const {error}=await db.auth.signOut({scope:'local'});
        if(error)toast('Signed out locally. Server sign-out could not be confirmed.');
    }catch{toast('Signed out locally. Server sign-out could not be confirmed.')}
});
if(db){
    db.auth.onAuthStateChange((event,session)=>{
        if(event==='SIGNED_OUT' || (studyAuthorized && session?.user?.id!==ADMIN_UID))lockStudy();
    });
}
async function loadInbox(){
    if(!studyAuthorized||!db)return;
    const request=++inboxRequest;
    const status=$('#inboxStatus'),inbox=$('#inboxMessages'),refresh=$('#refreshInbox');
    status.textContent='Loading correspondence…';
    refresh.disabled=true;
    inbox.replaceChildren();
    try{
        const {data,error}=await db.from('messages').select('id,sender_name,message,created_at').order('created_at',{ascending:false}).limit(100);
        if(!studyAuthorized||request!==inboxRequest)return;
        if(error)throw error;
        status.textContent=data.length ? (data.length===100?'Showing the latest 100 letters.':data.length+' '+(data.length===1?'letter':'letters')+' received.') : 'No letters received yet.';
        for(const item of data){
            const card=document.createElement('article');
            card.className='inbox-letter';
            const sender=document.createElement('strong');
            sender.textContent=item.sender_name||'Anonymous';
            const date=document.createElement('small');
            date.textContent=new Date(item.created_at).toLocaleString();
            const message=document.createElement('p');
            message.textContent=item.message;
            const remove=document.createElement('button');
            remove.className='button button-quiet';
            remove.type='button';
            remove.textContent='Delete letter';
            remove.addEventListener('click',async ()=>{
                if(!studyAuthorized||!confirm('Delete this letter permanently?'))return;
                remove.disabled=true;
                try{
                    const {error}=await db.from('messages').delete().eq('id',item.id);
                    if(error)throw error;
                    if(studyAuthorized){toast('Letter deleted.');loadInbox()}
                }catch(error){console.warn('Message deletion failed:',error.code||error.message);if(studyAuthorized)toast('Could not delete the letter.')}
                finally{remove.disabled=false}
            });
            card.append(sender,date,message,remove);
            inbox.append(card);
        }
    }catch(error){
        if(!studyAuthorized||request!==inboxRequest)return;
        console.warn('Inbox request failed:',error.code||error.message);
        status.textContent='Unable to load messages. Check the connection and refresh.';
    }finally{
        if(request===inboxRequest)refresh.disabled=false;
    }
}
$('#refreshInbox').addEventListener('click',loadInbox);
route();
if('serviceWorker' in navigator && location.protocol==='https:')navigator.serviceWorker.register('./sw.js').catch(e=>errorLog('Offline support',e));
