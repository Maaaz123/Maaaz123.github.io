/* لغة العرض: العربية هي المصدر، والإنجليزية من en.js */
let LANG='ar';
/* تُستخدم على النص العربي مباشرة: tr`باقي ${x} من ${n}` */
function tr(s,...args){
  const key=typeof s==='string'?s:s.reduce((out,part,i)=>out+`{${i-1}}`+part);
  let text=key;
  if(LANG==='en'){text=EN[key];if(text===undefined){(window.untranslated??=new Set()).add(key);text=key}}
  return args.length?text.replace(/\{(\d)\}/g,(_,i)=>args[i]):text;
}
/* نسخة من بيانات ثابتة تُقرأ نصوصها بلغة العرض الحالية */
function live(value){
  if(value===null||typeof value!=='object')return value;
  const copy=Array.isArray(value)?[]:{};
  for(const k of Object.keys(value)){
    const v=value[k];
    if(typeof v==='string'&&/[\u0600-\u06FF]/.test(v))Object.defineProperty(copy,k,{get:()=>tr(v),enumerable:true});
    else copy[k]=live(v);
  }
  return copy;
}
