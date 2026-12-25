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
const routes=['home','library','essays','categories','about','contact','privacy','study','preview'];
let current='home',previewData=null,searchTerm='';
const ADMIN_UID='dd58d68f-0abf-4520-a64b-95fd02a454a6';
let studyAuthorized=false;
function route(){let value=location.hash.slice(1).split('?')[0]||'home';if(!routes.includes(value))value='home';if(value==='preview'&&(!previewData||!studyAuthorized))value='study';current=value;$$('.view').forEach(v=>v.hidden=v.id!=='view-'+value);$$('[data-route]').forEach(e=>e.dataset.route===value?e.setAttribute('aria-current','page'):e.removeAttribute('aria-current'));$('.nav').classList.remove('open');$('.mobile-menu-toggle').setAttribute('aria-expanded','false');navSearch.hidden=true;$$('.search-toggle').forEach(e=>e.setAttribute('aria-expanded','false'));document.title=value==='home'?'Lakshita Bhatia. — The Collection':({library:'The Collection',essays:'Essays',categories:'Categories',about:'About',contact:'Write to Me',privacy:'Privacy',study:'The Private Study',preview:'Draft preview'}[value]+' — Lakshita Bhatia.');window.scrollTo({top:0,behavior:'instant'});if(value==='home')revealHome();if(value==='study')syncStudy();if(value==='library'||value==='essays')updateEmpty();if(value==='preview')updateProgress()}
window.addEventListener('hashchange',route);
navSearch.addEventListener('submit',e=>{e.preventDefault();searchTerm=$('#navigationSearch').value.trim();if(current==='essays')updateEmpty();else location.hash='essays';navSearch.hidden=true});
$$('.article-search').forEach(e=>e.addEventListener('input',()=>{searchTerm=e.value;updateEmpty()}));
function updateEmpty(){const view=$('#view-'+current);if(!view)return;let field=$('.article-search',view);if(field&&field.value!==searchTerm)field.value=searchTerm;let result=$('.empty-result',view), detail=$('.empty-detail',view);if(result&&searchTerm){result.textContent='No results for “'+searchTerm+'”.';detail.textContent='No articles have been published yet.'}else if(result){result.textContent=current==='library'?'The collection is empty.':'No articles published yet.';detail.textContent=current==='library'?'Published articles will appear here as books.':'Return after the first publication.'}}
let observer;function revealHome(){if(observer)observer.disconnect();let items=$$('.reveal');if(!('IntersectionObserver' in window)||matchMedia('(prefers-reduced-motion: reduce)').matches){items.forEach(e=>e.classList.add('visible'));return}observer=new IntersectionObserver(entries=>entries.forEach(e=>{if(e.isIntersecting){e.target.classList.add('visible');observer.unobserve(e.target)}}),{threshold:.13});items.forEach(e=>observer.observe(e))}
const intro=$('#introOverlay');
let introActive=false, introFinishing=false, walkCancel=null, introToken=0, introWatchdog=null;
const pageAreas=[$('.site-header'),$('#main'),$('.mobile-nav'),$('.site-footer')];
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
let drafts=[];
function loadLocalDrafts(){try{drafts=JSON.parse(local.get('lb-prototype-drafts')||'[]')}catch{drafts=[]}if(!Array.isArray(drafts))drafts=[];}
const editor=$('#editorPanel'),draftBody=$('#draftBody');let activeDraft=null;
function countWords(text){return text.trim().split(/\s+/).filter(Boolean).length}
function currentDraft(){return {id:activeDraft||String(Date.now()),title:$('#draftTitle').value.trim(),subtitle:$('#draftSubtitle').value.trim(),description:$('#draftDescription').value.trim(),body:sanitizeHTML(draftBody.innerHTML),updated:Date.now()}}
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
function renderDraftList(){if(!studyAuthorized)return;$('#draftCount').textContent=drafts.length;let target=$('#draftList');target.replaceChildren();if(!drafts.length){let p=document.createElement('p');p.className='empty-copy';p.textContent='No local drafts yet.';target.append(p);return}for(const d of [...drafts].sort((a,b)=>b.updated-a.updated)){const row=document.createElement('div');row.className='draft-row';const name=document.createElement('strong');name.textContent=d.title||'Untitled draft';const actions=document.createElement('div');let edit=document.createElement('button');edit.className='button button-quiet';edit.textContent='Edit';edit.addEventListener('click',()=>openEditor(d));let del=document.createElement('button');del.className='button button-quiet';del.textContent='Delete';del.addEventListener('click',()=>{if(!confirm('Delete this local draft?'))return;drafts=drafts.filter(x=>x.id!==d.id);if(!local.set('lb-prototype-drafts',JSON.stringify(drafts)))toast('Unable to persist deletion in this browser.');if(activeDraft===d.id){editor.hidden=true;activeDraft=null}renderDraftList()});actions.append(edit,del);row.append(name,actions);target.append(row)}}
function updateWords(){$('#draftWords').textContent=countWords(draftBody.innerText)+' words';$('#coverTitle').textContent=$('#draftTitle').value.trim()||'Untitled article';$('#coverSubtitle').textContent=$('#draftSubtitle').value.trim()||'Your subtitle';$('#coverDescription').textContent=$('#draftDescription').value.trim()||'The title, subtitle and description will appear here as you write.'}
function openEditor(d={}){if(!studyAuthorized)return;activeDraft=d.id||null;$('#draftTitle').value=d.title||'';$('#draftSubtitle').value=d.subtitle||'';$('#draftDescription').value=d.description||'';draftBody.innerHTML=sanitizeHTML(d.body||'');editor.hidden=false;updateWords();editor.scrollIntoView({behavior:'smooth',block:'start'});$('#draftTitle').focus()}
$('#newDraft').addEventListener('click',()=>openEditor());$('#closeEditor').addEventListener('click',()=>editor.hidden=true);draftBody.addEventListener('input',updateWords);['#draftTitle','#draftSubtitle','#draftDescription'].forEach(id=>$(id).addEventListener('input',updateWords));
$$('.editor-toolbar button').forEach(b=>{b.addEventListener('mousedown',e=>e.preventDefault());b.addEventListener('click',()=>{draftBody.focus();if(b.dataset.command)document.execCommand(b.dataset.command,false,null);if(b.dataset.block)document.execCommand('formatBlock',false,b.dataset.block);updateWords()})});
draftBody.addEventListener('paste',e=>{e.preventDefault();const rich=e.clipboardData?.getData('text/html');if(rich)document.execCommand('insertHTML',false,sanitizeHTML(rich));else document.execCommand('insertText',false,e.clipboardData?.getData('text/plain')||'');updateWords()});
$('#saveDraft').addEventListener('click',()=>{if(!studyAuthorized)return;let d=currentDraft();activeDraft=d.id;drafts=drafts.filter(x=>x.id!==d.id);drafts.push(d);if(local.set('lb-prototype-drafts',JSON.stringify(drafts)))toast('Draft saved on this device only.');else toast('Local storage unavailable; draft not persisted.');renderDraftList()});
function showDraftPreview(){if(!studyAuthorized)return;previewData=currentDraft();renderPreview();location.hash='preview'}
$('#previewDraft').addEventListener('click',showDraftPreview);
$('#draftBook').addEventListener('click',()=>{if(matchMedia('(prefers-reduced-motion: reduce)').matches){showDraftPreview();return}$('#draftBook').classList.add('book-zoom');setTimeout(()=>{$('#draftBook').classList.remove('book-zoom');showDraftPreview()},260)});
function renderPreview(){let d=previewData;$('#previewTitle').textContent=d.title||'Untitled draft';$('#previewSubtitle').textContent=d.subtitle;$('#previewSubtitle').hidden=!d.subtitle;$('#previewBody').innerHTML=sanitizeHTML(d.body)||'<p>Draft body is empty.</p>';let words=countWords($('#previewBody').textContent);$('#previewMeta').textContent='Unpublished preview · '+Math.max(1,Math.ceil(words/220))+' min read · '+words+' words';let toc=$('#toc');toc.replaceChildren();$$('h2,h3',$('#previewBody')).forEach((h,i)=>{h.id='section-'+i;let a=document.createElement('a');a.href='#'+h.id;a.textContent=h.textContent;a.addEventListener('click',e=>{e.preventDefault();h.scrollIntoView({block:'start',behavior:'smooth'});toc.hidden=true;$('#tocToggle').setAttribute('aria-expanded','false')});toc.append(a)});if(!toc.children.length){const p=document.createElement('p');p.textContent='No section headings yet.';toc.append(p)}}
$('#tocToggle').addEventListener('click',()=>{const el=$('#toc');el.hidden=!el.hidden;$('#tocToggle').setAttribute('aria-expanded',!el.hidden)});
let readSize=20;$('#fontDown').addEventListener('click',()=>{readSize=Math.max(14,readSize-2);root.style.setProperty('--reading-size',readSize+'px')});$('#fontUp').addEventListener('click',()=>{readSize=Math.min(32,readSize+2);root.style.setProperty('--reading-size',readSize+'px')});$('#contrast').addEventListener('click',()=>{const on=$('#view-preview').classList.toggle('high-contrast');$('#contrast').setAttribute('aria-pressed',on)});
function updateProgress(){if(current!=='preview')return;let article=$('#articlePreview'),start=article.offsetTop,end=start+article.offsetHeight-window.innerHeight;let progress=Math.max(0,Math.min(100,Math.round((window.scrollY-start+180)/Math.max(1,end-start+180)*100)));$('#progressPercent').textContent=progress+'%';$('.candle-wax').style.height=(90*(1-progress/100)+5)+'px';$('.flame').hidden=progress===100;$('.wick').hidden=progress===100;$('.mobile-reading-progress>div').style.width=progress+'%'}window.addEventListener('scroll',updateProgress,{passive:true});window.addEventListener('resize',updateProgress);

// Author authentication: the email is an internal identifier, never a password.
let inboxRequest=0;
function syncStudy(){
    $('#studyLogin').hidden=studyAuthorized;
    $('#studyDashboard').hidden=!studyAuthorized;
    if(studyAuthorized && current==='study'){
        renderDraftList();
        loadInbox();
    }
}
function lockStudy(){
    studyAuthorized=false;
    inboxRequest++;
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
            status.textContent='Unable to sign in. Check your password and try again.';
            return;
        }
        if(!data?.session || data.user?.id!==ADMIN_UID){
            await db.auth.signOut({scope:'local'});
            lockStudy();
            status.textContent='Access denied.';
            return;
        }
        studyAuthorized=true;
        loadLocalDrafts();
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
    if(!editor.hidden&&!confirm('Sign out? Unsaved changes in the editor will be lost.'))return;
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
