const AUDIO = (item) => item.audioLinks || [];
const safeLink = (url) => { try { const u = new URL(url, window.location.href); return u.protocol === 'https:' ? u.href : null; } catch { return null; } };
const el = (tag, cls, text) => { const x = document.createElement(tag); if (cls) x.className = cls; if (text !== undefined) x.textContent = text; return x; };
function addLink(parent, label, url, primary=false) { const href=safeLink(url); if(!href)return; const a=el('a','action'+(primary?' primary':''),label); a.href=href; a.target='_blank'; a.rel='noopener noreferrer'; parent.append(a); }
function makeCard(item) {
  const article=el('article','lib-card'); article.id='card-'+item.key;
  const top=el('div','card-top'); if(item.eyebrow)top.append(el('span','card-label',item.eyebrow));
  const chips=el('div','chips'); if(item.version)chips.append(el('span','chip version',item.version)); if(item.updated)chips.append(el('span','chip','آخر تحديث '+item.updated)); top.append(chips); article.append(top);
  article.append(el('h2','card-title',item.title||'')); if(item.summary)article.append(el('p','summary',item.summary)); if(item.group)article.append(el('p','group-note',item.group));
  const actions=el('div','actions'); if(item.pdfUrl)addLink(actions,'PDF',item.pdfUrl,true); if(item.videoUrl)addLink(actions,'فيديو',item.videoUrl); if(item.videoReviewUrl)addLink(actions,'فيديو مراجعة',item.videoReviewUrl); if(item.remnoteUrl)addLink(actions,'RemNote',item.remnoteUrl); if(item.flashcardsUrl)addLink(actions,item.flashcardsLabel||'فلاش كاردز',item.flashcardsUrl); if(item.revisionUrl)addLink(actions,'ملخص المراجعة',item.revisionUrl); if(item.museReviewUrl)addLink(actions,'ملخص ميوز',item.museReviewUrl); for(const r of item.revisionLinks||[])addLink(actions,r.label,r.url); for(const r of item.resourceLinks||[])addLink(actions,r.label,r.url); if(actions.childElementCount)article.append(actions);
  const audios=AUDIO(item); if(audios.length){const list=el('div','audio-list'); for(const a of audios){const panel=el('section','audio-panel'); const label=el('div','audio-title',a.label||'مراجعة صوتية'); const player=document.createElement('audio'); player.controls=true; player.preload='metadata'; player.setAttribute('aria-label',a.label||'مراجعة صوتية'); const u=new URL(a.url,window.location.href); if(u.origin===window.location.origin && u.pathname.endsWith('.mp3'))player.src=u.href; panel.append(label,player); list.append(panel);} article.append(list);}
  return article;
}
fetch('./pediatrics.json').then(r=>{if(!r.ok)throw Error('تعذر تحميل المكتبة');return r.json()}).then(data=>{
 const cards=data.cards||[]; const totalAudio=cards.reduce((n,x)=>n+AUDIO(x).length,0); const stats=document.getElementById('stats'); stats.append(el('span','stat',cards.length+' كروت'),el('span','stat',totalAudio+' مراجعة صوتية'),el('span','stat','الصوت داخل الموقع'));
 const toc=document.getElementById('toc'), list=document.getElementById('cards'); cards.forEach((item,i)=>{const a=el('a','',`${item.eyebrow||'كارت'} · ${item.title||''}`);a.href='#card-'+item.key;toc.append(a);list.append(makeCard(item));});
 const search=document.getElementById('search'), empty=document.getElementById('empty'); search.addEventListener('input',()=>{const q=search.value.trim().toLocaleLowerCase();let shown=0;for(const card of list.children){const match=!q||card.textContent.toLocaleLowerCase().includes(q);card.hidden=!match;if(match)shown++;}empty.hidden=shown>0;});
}).catch(()=>{document.getElementById('cards').append(el('p','empty','تعذر تحميل المكتبة حاليًا. حدّث الصفحة وحاول مرة أخرى.'));});
