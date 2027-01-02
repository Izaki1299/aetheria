/* MAYA — habillage des menus avec les illustrations et le GIF (zones en % d'une scène 16:9) */
'use strict';
(()=>{
const R0=document.getElementById('mu'),css=document.createElement('style');
const S='#mu.sc';
const box=(sel,x,y,w,h)=>`${S}${sel}{position:absolute!important;left:${x}%!important;top:${y}%!important;width:${w}%!important;height:${h}%!important;margin:0!important;max-width:none!important;max-height:none!important}`;
let r=`${S}{inset:auto;left:50%;top:50%;transform:translate(-50%,-50%);width:min(100vw,177.78vh);aspect-ratio:16/9;background-size:100% 100%!important;box-shadow:0 0 0 100vmax #1a0d33}
${S} .tete,${S} .niv{display:none}${S} .corps,${S} .titre{position:static;display:contents}
${S} .bas{left:auto;background:#150828cc;border-radius:10px 0 0 0;font-size:.65rem;padding:2px 8px}
${S} .zone,${S} .corps>.fiche{background:#2a1450f7;border-radius:14px;padding:1%;font-size:clamp(.6rem,1.5vw,1rem)}
${S}.s-titre .titre h1,${S}.s-titre .titre p{display:none}
${S}.s-titre .titre button,${S}.s-titre .fete{background:transparent;border:2px solid transparent;box-shadow:none;color:transparent;text-shadow:none;padding:0;border-radius:10px}
${S}.s-titre button:is(:hover,:focus-visible){border-color:#fff!important;background:#ffffff22!important;box-shadow:0 0 16px #ff9fe0}
${S}.s-persos .zone{display:contents}${S}.s-persos .grille{display:contents}
${S}.s-persos .carte{background:transparent!important;border:2px solid transparent}${S}.s-persos .carte>*{display:none}
${S}.s-persos .carte.on{border-color:#ffc2f1;box-shadow:0 0 18px #ff7fd0}
${S}.s-persos .fiche{background:none;padding:0;justify-content:flex-end}${S}.s-persos .fiche .art{display:none}
${S}.s-persos .fiche.autre .art{display:block;background:center top/cover}`;
[40.8,47.9,55,61.8,68.7,75.5,82.4].forEach((y,i)=>r+=box(`.s-titre .titre button:nth-of-type(${i+1})`,3.6,y,18.6,6.1));
r+=box('.s-titre .titre button.quit',3.6,89.2,18.6,6.1)+box('.s-titre .fete',76.5,89.5,21,6);
r+=`${S}.s-titre .titre button.extra{position:absolute!important;bottom:1%;color:#fff;background:#35195ee6;font-size:.7rem;padding:3px 10px;text-shadow:none}
${S}.s-titre button.monde{left:28%}${S}.s-titre button.neuf{left:52%}${S}.s-titre .bas{top:0;bottom:auto}${S}.s-titre .bas span:first-child{display:none}`;
[[5,31.5],[18.1,31.5],[31.2,31.5],[44.3,31.5],[5,62.7],[18.1,62.7],[31.2,62.7],[44.3,62.7]].forEach(([x,y],i)=>r+=box(`.s-persos .carte:nth-of-type(${i+1})`,x,y,12,28.8));
r+=box('.s-persos .fiche',68,45,30,48)+box('.s-persos .fiche.autre',62,3,36,90);
r+=box('.s-inv .zone',4.5,27.5,50.5,63)+box('.s-inv .corps>.fiche',56.8,27.5,19.5,61);
r+=box('.s-shop .zone',5.8,26,53.5,66)+box('.s-shop .corps>.fiche',64,61,33,33)+`${S}.s-shop .fiche .art{display:none}`;
r+=box('.s-quetes .zone',3.5,28,57,63)+box('.s-quetes .corps>.fiche',63.5,21.5,31.5,70);
r+=`${S}.s-persos .fiche .panneau,${S}.s-shop .fiche .panneau{background:#2a1450}`;
css.textContent=r;document.head.append(css);
const IMG={titre:'menu_titre.gif',persos:'menu_persos.jpg',inv:'menu_inv.jpg',shop:'menu_shop.jpg',quetes:'menu_quetes.jpg'};
const NOMS={Personnages:'persos',Inventaire:'inv',Boutique:'shop','Quêtes':'quetes'};
function habiller(){
  const e=R0.querySelector('.titre')?'titre':NOMS[R0.querySelector('.tete h2')?.textContent];
  R0.className=e?'sc s-'+e:'';if(!e)return;
  R0.style.backgroundImage=`url(img/${IMG[e]})`;
  if(e==='titre')for(const b of R0.querySelectorAll('.titre button')){const t=b.textContent;b.setAttribute('aria-label',t);
    if(t.includes('Quitter'))b.className='quit';else if(t.includes('Monde'))b.className='extra monde';else if(t.includes('histoire'))b.className='extra neuf'}
  if(e==='persos'){const i=[...R0.querySelectorAll('.carte')].findIndex(b=>b.classList.contains('on')),f=R0.querySelector('.corps>.fiche');
    if(i>0){f.classList.add('autre');const k=['lysea','kori','elya','kaela','ondine','nyx','rhea','noctharion'][i];
      f.querySelector('.art').style.backgroundImage=`url(img/${['kori','elya','kaela'].includes(k)?'f_':'p_'}${k}.jpg)`}}
}
new MutationObserver(habiller).observe(R0,{childList:true});habiller();
})();
