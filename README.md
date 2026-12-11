# SRMS Frontend — Smart Restaurant Management System

واجهة Angular لنظام إدارة المطاعم الذكي. هذا المستودع يحتوي الواجهة فقط؛ وتعمل بالتكامل مع [SRMS-API](https://github.com/Abdalluh11/SRMS-API). المشروع قيد التطوير.

## الوظائف الموجودة في الواجهة

تتضمن المسارات والمكونات الحالية شاشات لتسجيل الدخول، وإدارة الأدوار والصلاحيات، والبنوك، ووحدات القياس، والموظفين وأقسامهم. كما يحتوي المشروع على مكونات CRUD مشتركة وخدمات للطلبات واتصال SignalR للمطبخ.

واجهة الطلبات ومسارات المطبخ ما تزال غير مكتملة أو غير مفعّلة بالكامل. وجود خدمة في الشيفرة لا يعني أن لها شاشة موصولة أو أن تدفقها يعمل من البداية إلى النهاية.

## التقنيات

- Angular 17 وTypeScript.
- Angular Material وAngular CDK وRxJS.
- SignalR JavaScript client.
- ngx-translate وngx-permissions وFormly.
- ApexCharts وMoment وXLSX.

## المتطلبات

- Node.js 20.x؛ يحدد `package.json` النطاق `>=16 <21`.
- Yarn Classic 1.x.
- تشغيل API محلي متوافق عند `http://localhost:5172`.

## التثبيت والتشغيل

من جذر المستودع:

```bash
yarn install --frozen-lockfile
yarn start
```

يستخدم خادم التطوير إعداد `proxy.config.js` لتحويل بعض طلبات API إلى `http://localhost:5172`.

## إعداد ملفات البيئة

يستورد التطبيق `@env/environment` ويتوقع Angular وجود `src/environments/environment.ts` و`src/environments/environment.prod.ts`. هذه الملفات غير موجودة في المستودع، وهي مستثناة في `.gitignore`؛ أنشئها محليًا واضبط `baseUrl` على عنوان API المناسب. لا تضع أسرارًا أو كلمات مرور فيها.

مثال محلي مبسط لـ`environment.ts`:

```typescript
export const environment = {
  baseUrl: 'http://localhost:5172',
};
```

## حالة التطوير

لم يصل البناء الكامل إلى النجاح في الحالة الحالية. إضافةً إلى ملفات البيئة، يستورد مكوّن Excel حزمتَي `exceljs` و`file-saver` اللتين لا تظهران ضمن اعتماديات `package.json`. يجب معالجة هذه المتطلبات قبل اعتماد البناء.

خدمة SignalR موجودة في `src/app/service/signalr.service.ts`، لكن لا يظهر لها استدعاء من شاشة ضمن التطبيق حاليًا. ويعتمد الاتصال على إعداد API والمصادقة في المستودع الخلفي.

## English summary

SRMS Frontend is an Angular 17 client for a restaurant-management system. It includes authentication, role and permission screens, bank and unit-of-measure pages, shared CRUD components, and in-progress order and kitchen integrations. The project requires local environment files and dependency fixes before a clean build.
