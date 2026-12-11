// import { Injectable, inject } from '@angular/core';
// import { isPlatformBrowser } from '@angular/common';
// import { PLATFORM_ID } from '@angular/core';
// import { TranslateService } from '@ngx-translate/core';

// import { locale as arLocale } from '../../../assets/i18n/ar';
// import { locale as enLocale } from '../../../assets/i18n/en';

// type Language = 'ar' | 'en';

// @Injectable({
//   providedIn: 'root',
// })
// export class I18nService {
//   private platformId = inject(PLATFORM_ID);

//   private isBrowser = isPlatformBrowser(this.platformId);

//   currentLanguage: Language = 'ar';

//   constructor(private translate: TranslateService) {
//     this.translate.setTranslation('ar', arLocale.data);
//     this.translate.setTranslation('en', enLocale.data);

//     const savedLanguage = this.isBrowser
//       ? localStorage.getItem('app-language')
//       : null;

//     const lang: Language = savedLanguage === 'en' ? 'en' : 'ar';

//     this.changeLanguage(lang);
//   }

//   // changeLanguage(lang: Language): void {
//   //   this.currentLanguage = lang;
//   //   // تغيير لغة الترجمة
//   //   this.translate.use(lang);
//   //   if (this.isBrowser) {
//   //     // حفظ اللغة في المتصفح
//   //     localStorage.setItem('app-language', lang);
//   //     // تغيير اتجاه الصفحة
//   //     document.documentElement.lang = lang;
//   //     document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
//   //   }
//   // }

//   changeLanguage(lang: Language): void {
//     this.translate.use(lang).subscribe({
//       next: () => {
//         this.currentLanguage = lang;

//         if (this.isBrowser) {
//           localStorage.setItem('app-language', lang);

//           document.documentElement.lang = lang;
//           document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
//         }
//       },
//       error: (error) => {
//         console.error('Language change failed:', error);
//       },
//     });
//   }

//   toggleLanguage(): void {
//     const newLang: Language = this.currentLanguage === 'ar' ? 'en' : 'ar';

//     this.changeLanguage(newLang);
//   }
// }
