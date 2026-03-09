# Zoli Admin Dashboard

لوحة تحكم إدارية لتطبيق **Zoli** مبنية بـ Next.js + Firebase Admin SDK.

## المتطلبات

- Node.js 18+
- npm
- مشروع Firebase مع Firestore و FCM

## التثبيت

```bash
# 1. انتقل لمجلد المشروع
cd zoli-admin

# 2. ثبّت الحزم
npm install

# 3. أنشئ ملف البيئة
cp .env.local.example .env.local
```

## إعداد متغيرات البيئة

عدّل ملف `.env.local` وأضف بيانات Firebase Service Account:

```env
FIREBASE_PROJECT_ID=your-project-id
FIREBASE_CLIENT_EMAIL=your-service-account@your-project.iam.gserviceaccount.com
FIREBASE_PRIVATE_KEY="-----BEGIN PRIVATE KEY-----\n...\n-----END PRIVATE KEY-----\n"
ADMIN_SECRET_KEY=your-secret-key-here
```

> **ملاحظة:** احصل على بيانات Service Account من Firebase Console → Project Settings → Service Accounts → Generate New Private Key

## التشغيل

```bash
npm run dev
```

يعمل على `http://localhost:3000`

## API Routes

جميع الـ API routes محمية بـ `ADMIN_SECRET_KEY` عبر الـ header:

```
x-admin-secret: YOUR_SECRET_KEY
```

| Route            | Method   | الوصف                                     |
| ---------------- | -------- | ----------------------------------------- |
| `/api/stats`     | `GET`    | إجمالي المستخدمين والبلينكس والرسائل      |
| `/api/users`     | `GET`    | قائمة جميع المستخدمين                      |
| `/api/blinks`    | `GET`    | قائمة جميع البلينكس                        |
| `/api/blinks?id=xxx` | `DELETE` | حذف بلينك بالـ ID                      |
| `/api/broadcast` | `POST`   | إرسال إشعار FCM لجميع المستخدمين          |

### أمثلة (cURL)

```bash
# جلب الإحصائيات
curl -H "x-admin-secret: YOUR_SECRET" http://localhost:3000/api/stats

# جلب المستخدمين
curl -H "x-admin-secret: YOUR_SECRET" http://localhost:3000/api/users

# حذف بلينك
curl -X DELETE -H "x-admin-secret: YOUR_SECRET" "http://localhost:3000/api/blinks?id=BLINK_ID"

# إرسال إشعار جماعي
curl -X POST -H "x-admin-secret: YOUR_SECRET" \
  -H "Content-Type: application/json" \
  -d '{"title":"عنوان","body":"محتوى الرسالة"}' \
  http://localhost:3000/api/broadcast
```

## Firebase Collections

| Collection   | الحقول                                          |
| ------------ | ----------------------------------------------- |
| `users`      | name, phone, username, country, createdAt       |
| `blinks`     | userId, videoUrl, caption, views, likes, status |
| `messages`   | chatId, senderId, content, timestamp            |
| `fcmTokens`  | uid, token, country                             |

## هيكل المشروع

```
src/
├── app/
│   ├── api/
│   │   ├── stats/route.ts       # إحصائيات
│   │   ├── users/route.ts       # المستخدمين
│   │   ├── blinks/route.ts      # البلينكس (GET + DELETE)
│   │   └── broadcast/route.ts   # إشعارات FCM
│   ├── layout.tsx
│   └── page.tsx                 # لوحة التحكم
└── lib/
    ├── firebaseAdmin.ts         # إعداد Firebase Admin
    └── auth.ts                  # حماية الـ API
```
