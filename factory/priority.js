/* الأولويات بالطريقة المنشورة للمؤشر: أثر المحور = التكلفة + المؤشرات + البعد عن أفضل المصانع.
   d = درجة الصلة بكل محور بترتيب DIMS: 3 مباشرة، 1 محدودة، 0 لا تذكر.
   en = الاسم كما يكتب في التقرير الرسمي، ويستخدمه قارئ التقرير. */
const COSTS=live([
{t:'المواد الخام والمستهلكات',en:'Raw Materials & Consumables',d:'3311111113310111'},
{t:'العمالة',en:'Labour',d:'3003031013033333'},
{t:'البيع والإدارة',en:'Selling, General & Administrative',d:'1310300100303333'},
{t:'الكهرباء والمرافق',en:'Utilities',d:'1101131111130101'},
{t:'الصيانة والإصلاح',en:'Maintenance & Repair',d:'3111111113133111'},
{t:'الإهلاك',en:'Depreciation',d:'1000001011010101'},
{t:'النقل والتوزيع',en:'Transportation & Distribution',d:'0300100100301131'},
{t:'الإيجار',en:'Rental & Operating Lease',d:'1101111111110101'},
{t:'البحث والتطوير',en:'Research & Development',d:'1130300100303133'},
{t:'الضمان وما بعد البيع',en:'After Service',d:'0130300100301111'}]);
/* m = المقياس الذي يثبت تحسن المؤشر، ويستخدم في طلب الحل */
const KPIS=live([
{t:'كفاءة المكائن',en:'Asset & Equipment Efficiency',m:'ساعات التوقف في الشهر',d:'3103133133131111'},
{t:'كفاءة العمالة',en:'Workforce Efficiency',m:'إنتاج العامل في الوردية',d:'3333331113333333'},
{t:'كفاءة الطاقة',en:'Utilities Efficiency',m:'فاتورة الكهرباء في الشهر، ريال',d:'1001031031031111'},
{t:'كفاءة المخزون',en:'Inventory Efficiency',m:'قيمة المخزون، ريال',d:'3303301103301111'},
{t:'كفاءة المواد',en:'Materials Efficiency',m:'نسبة الهدر من الإنتاج، ٪',d:'3031101103301111'},
{t:'جودة العمليات',en:'Process Quality',m:'نسبة القطع المعاد تصنيعها، ٪',d:'3113331113333331'},
{t:'جودة المنتج',en:'Product Quality',m:'مرتجعات العملاء في الشهر',d:'3133111113113131'},
{t:'السلامة',en:'Safety',m:'الحوادث في الشهر',d:'1003031013031311'},
{t:'الأمن',en:'Security',m:'الأعطال الأمنية في السنة',d:'1110003331113313'},
{t:'التخطيط والجدولة',en:'Planning & Scheduling Effectiveness',m:'الالتزام بخطة الإنتاج، ٪',d:'1300301301301111'},
{t:'مرونة الإنتاج',en:'Production Flexibility',m:'زمن التبديل بين المنتجات، دقيقة',d:'3103013013011313'},
{t:'مرونة العمالة',en:'Workforce Flexibility',m:'العاملون القادرون على أكثر من مهمة، ٪',d:'3111113133133333'},
{t:'سرعة طرح المنتج',en:'Time to Market',m:'أيام تجهيز منتج جديد',d:'0030300300301313'},
{t:'سرعة التسليم',en:'Time to Delivery',m:'الطلبات المتأخرة في الشهر',d:'3303313313311331'}]);
const KPI_MAX=5;
const HORIZONS=live([{t:'من 3 إلى 5 سنوات',w:[.3,.4,.3]},{t:'سنة إلى سنتين',w:[.45,.3,.25]},{t:'من 3 إلى 6 أشهر',w:[.6,.2,.2]}]);
/* مستوى أفضل المصانع: صف التصنيع العام من الجدول المنشور. الجدول الأحدث لكل قطاع غير منشور */
const BEST='4443324423324444';
const rel=(x,i)=>+x.d[i];
/* أثر رفع كل محور. العامل الذي لم تُدخل بياناته لا يدخل الحساب */
function impacts(f){
  const share=v=>{const s=v.reduce((a,b)=>a+b,0);return s?v.map(x=>x/s):v},all=DIMS.map((_,i)=>i);
  const cost=share(all.map(i=>COSTS.reduce((s,c,k)=>s+rel(c,i)*(+f.cost[k]||0),0)));
  const kpi=share(all.map(i=>f.kpi.reduce((s,k)=>s+rel(KPIS[k],i),0)));
  const gap=share(all.map(i=>Math.max(0,BEST[i]-(f.lv[i]??0))));
  const w=HORIZONS[f.hz].w;
  return all.map(i=>w[0]*cost[i]+w[1]*kpi[i]+w[2]*gap[i]);
}
/* الأعلى أثراً في كل مجموعة، ثم الأعلى من الباقي */
function pickFour(f){
  const v=impacts(f),free=DIMS.map((_,i)=>i).filter(i=>f.lv[i]<5),top=l=>l.reduce((a,i)=>a==null||v[i]>v[a]+1e-12?i:a,null);
  const out=BLOCKS.map((_,b)=>top(free.filter(i=>DIMS[i].b===b))).filter(i=>i!=null),last=top(free.filter(i=>!out.includes(i)));
  if(last!=null)out.push(last);
  return out.sort((a,b)=>v[b]-v[a]||a-b);
}
