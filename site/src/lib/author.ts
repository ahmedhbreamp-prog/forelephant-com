/**
 * المصدر الوحيد لبيانات الكاتبة والمراجعة التحريرية.
 * أي ذكر لاسم الكاتبة أو صفتها أو رابط صفحتها في الموقع يأتي من هنا — لا تكرار ولا تعارض.
 *
 * لا تُضاف هنا أي بيانات غير مثبتة: لا شهادات، ولا سنوات خبرة، ولا حسابات اجتماعية،
 * ولا مؤهلات مهنية لم يقدّمها المالك.
 */
import { SITE, abs } from './sections';

export const AUTHOR = {
  name: 'سارة عمارة',
  nameEn: 'Sara Amara',
  /** مسار الصفحة داخل الموقع (البناء ينتج .html لأن build.format = 'file') */
  path: '/author/sara-amara.html',
  roleAr: 'كاتبة محتوى الموقع، والمراجعة والتدقيق التحريري',
  roleEn: 'Content Writer, Editorial Reviewer & Proofreader',
  /** الصفة كما تُعرض في سطر المقال */
  bylineRole: 'كاتبة المحتوى والمراجعة التحريرية',
  country: 'فلسطين',
  countryEn: 'Palestine',
  jobTitle: 'كاتبة محتوى ومراجعة تحريرية وتدقيق لغوي',
  shortBio:
    'سارة عمارة كاتبة محتوى فلسطينية، تكتب صفحات موقع الفيل وتراجعها يدويًا قبل النشر: تدقيق لغوي وتحريري، وضبط للصياغة ووضوح المحتوى، ومراجعة اتساق كل صفحة مع هوية الموقع.',
  duties: [
    'كتابة محتوى الموقع: العبارات والبوستات والتهاني والردود والرسائل ودلع الأسماء.',
    'المراجعة اليدوية الكاملة للمقالات قبل النشر.',
    'التدقيق اللغوي والتحريري للمقالات.',
    'مراجعة الصياغة ووضوح المحتوى.',
    'مراجعة جودة المحتوى واتساقه مع هوية موقع الفيل.',
  ],
  /** ما لا ندّعي معرفته — يُعرض صراحةً بدل اختراع بيانات */
  notClaimed: [
    'لا نذكر شهادات جامعية أو مؤهلات مهنية لم يقدّمها المالك.',
    'لا نذكر سنوات خبرة رقمية دون إثبات.',
    'لا نضيف حسابات اجتماعية غير موجودة.',
  ],
} as const;

export const authorUrl = abs(AUTHOR.path);

/** كائن Person موحّد لكل استخدامات Schema.org في الموقع */
export const personSchema = {
  '@type': 'Person',
  '@id': authorUrl,
  name: AUTHOR.name,
  alternateName: AUTHOR.nameEn,
  url: authorUrl,
  jobTitle: AUTHOR.jobTitle,
  description: AUTHOR.shortBio,
  address: { '@type': 'PostalAddress', addressCountry: AUTHOR.country },
  worksFor: {
    '@type': 'Organization',
    name: SITE.name,
    url: SITE.url,
  },
};

/** كائن الناشر (الموقع) — منفصل عن الكاتبة عن قصد */
export const publisherSchema = {
  '@type': 'Organization',
  name: SITE.name,
  url: SITE.url,
  logo: {
    '@type': 'ImageObject',
    url: `${SITE.url}/icon-512.png`,
    width: 512,
    height: 512,
  },
};
