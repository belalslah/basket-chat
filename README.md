# سلة الحياة - محادثة ذكية 🍓
## Basket of Life - Smart Chat

موقع ويب حديث ومتجاوب مع واجهة محادثة ذكية كاملة الشاشة مدمجة مع Flowise AI بتصميم مستوحى من الفراولة.

A modern, responsive full-screen chat interface with strawberry-inspired design powered by Flowise AI.

## المميزات / Features

- 🍓 **تصميم مستوحى من الفراولة** - Beautiful strawberry-inspired design
- 📱 **واجهة كاملة الشاشة** - Full-screen chat interface
- 📱 **متجاوب مع جميع الأجهزة** - Responsive design for phones, tablets, and desktops
- 🌐 **دعم اللغة العربية** - Full Arabic language support (RTL)
- 🤖 **تكامل مع Flowise AI** - Integrated with Flowise AI chatbot
- ⚡ **واجهة محادثة تفاعلية** - Interactive chat interface
- 🎯 **أزرار سريعة** - Quick action buttons
- 💫 **رسوم متحركة سلسة** - Smooth animations and effects
- ✨ **تأثيرات بصرية جميلة** - Beautiful visual effects and sparkles
- 🎨 **ألوان متدرجة جذابة** - Attractive gradient colors

## التقنيات المستخدمة / Technologies Used

- **HTML5** - Structure and semantics
- **CSS3** - Styling with modern features (Flexbox, Grid, Animations)
- **JavaScript (ES6+)** - Interactive functionality
- **Flowise AI API** - Chatbot integration
- **Font Awesome** - Icons
- **Google Fonts (Cairo)** - Arabic typography

## التثبيت والتشغيل / Installation & Setup

### 1. تحميل الملفات / Download Files
```bash
# Clone or download the project files
git clone [your-repository-url]
cd basketlife
```

### 2. تشغيل الموقع محلياً / Run Locally
```bash
# Simply open index.html in your browser
# Or use a local server:
python -m http.server 8000
# Then visit: http://localhost:8000
```

### 3. تخصيص Flowise API / Customize Flowise API
في ملف `script.js`، قم بتحديث URL الخاص بـ Flowise:
In `script.js`, update your Flowise URL:

```javascript
const FLOWISE_API_URL = "https://cloud.flowiseai.com/api/v1/prediction/YOUR-CHATFLOW-ID";
```

## النشر / Deployment

### GitHub Pages (مُوصى به)
1. **إنشاء مستودع جديد** على GitHub
2. **رفع الملفات** إلى المستودع:
   - `index.html`
   - `styles.css`
   - `script.js`
   - `README.md`
   - `robots.txt`
   - `sitemap.xml`
   - `.gitignore`
3. **تفعيل GitHub Pages**:
   - اذهب إلى Settings > Pages
   - اختر Source: Deploy from a branch
   - اختر main branch
   - اضغط Save
4. **الموقع سيكون متاح على**: `https://username.github.io/repository-name`

### خطوات النشر التفصيلية:
```bash
# 1. إنشاء مستودع محلي
git init
git add .
git commit -m "Initial commit"

# 2. ربط مع GitHub
git remote add origin https://github.com/username/basketlife-chat.git
git branch -M main
git push -u origin main
```

### Netlify
1. اربط مستودع GitHub مع Netlify
2. اختر Build command: (اتركه فارغ)
3. اختر Publish directory: /
4. اضغط Deploy

### Vercel
1. اربط مستودع GitHub مع Vercel
2. اختر Framework Preset: Other
3. اضغط Deploy

## التخصيص / Customization

### تغيير الألوان / Change Colors
في ملف `styles.css`، يمكنك تعديل المتغيرات التالية:
In `styles.css`, you can modify these color variables:

```css
/* Primary colors */
background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
background: linear-gradient(135deg, #4CAF50, #45a049);
```

### تغيير النصوص / Change Texts
في ملف `index.html`، قم بتعديل النصوص حسب احتياجاتك:
In `index.html`, modify texts according to your needs:

```html
<title>سلة الحياة • محادثة ذكية</title>
<h1>سلة الحياة</h1>
```

### إضافة مميزات جديدة / Add New Features
يمكنك إضافة مميزات جديدة في ملف `script.js`:
You can add new features in `script.js`:

```javascript
// Add new quick action buttons
// Modify chat behavior
// Add new animations
```

## الأمان / Security Features

### الميزات الأمنية المطبقة / Applied Security Features

- **Rate Limiting**: حد أقصى 10 رسائل في الدقيقة
- **Session Timeout**: انتهاء الجلسة بعد 5 دقائق
- **Message Validation**: فحص طول الرسائل (1000 حرف كحد أقصى)
- **Duplicate Prevention**: منع الرسائل المتكررة
- **Content Security Policy**: حماية من XSS attacks
- **Input Sanitization**: تنظيف المدخلات
- **Session Management**: إدارة آمنة للجلسات

### إعدادات الأمان / Security Configuration

```javascript
const SECURITY_CONFIG = {
    maxMessageLength: 1000,
    maxMessagesPerMinute: 10,
    maxMessagesPerSession: 50,
    sessionTimeout: 5 * 60 * 1000, // 5 minutes
    minMessageInterval: 1000, // 1 second
    duplicateMessageWindow: 30000 // 30 seconds
};
```

## استكشاف الأخطاء / Troubleshooting

### مشاكل شائعة / Common Issues

1. **الروبوت لا يرد** / Bot not responding
   - تأكد من صحة URL الخاص بـ Flowise
   - Check your Flowise URL is correct

2. **مشاكل في التصميم** / Design issues
   - تأكد من تحميل ملف CSS
   - Make sure CSS file is loaded

3. **مشاكل في اللغة العربية** / Arabic language issues
   - تأكد من وجود `dir="rtl"` في HTML
   - Make sure `dir="rtl"` is in HTML

4. **رسائل الخطأ الأمنية** / Security error messages
   - "تم إرسال رسائل كثيرة": انتظر دقيقة واحدة
   - "الرسالة طويلة جداً": قلل من طول الرسالة
   - "انتهت صلاحية الجلسة": أعد تحميل الصفحة

## الدعم / Support

إذا واجهت أي مشاكل أو لديك اقتراحات:
If you encounter any issues or have suggestions:

- 📧 البريد الإلكتروني / Email: [your-email]
- 🐛 تقرير الأخطاء / Bug Reports: [GitHub Issues]
- 💡 الاقتراحات / Suggestions: [GitHub Discussions]

## الترخيص / License

هذا المشروع مرخص تحت رخصة MIT.
This project is licensed under the MIT License.

---

**تم التطوير بـ ❤️ في 2025**
**Developed with ❤️ in 2025**
