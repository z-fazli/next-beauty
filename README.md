# Next Beauty – Full-Stack E-commerce Platform

[English](#english) | [فارسی](#فارسی)

---

<a name="english"></a>

## English

### Overview

Next Beauty is a full-stack beauty and skincare e-commerce application built with Next.js and Laravel.

The platform features a Persian (Farsi) right-to-left (RTL) interface and provides a responsive shopping experience, product discovery, user authentication, and an administrative dashboard.

This project demonstrates practical development skills in frontend development, REST API integration, state management, authentication, responsive design, and e-commerce functionality.

## Screenshots

### Homepage
![Next Beauty Homepage](screenshots/homepage.png)

### Shop
![Shop Page](screenshots/shop.png)

### Category Section
![Category Section](screenshots/category-section.png)

### Shopping Cart
![Shopping Cart](screenshots/shopping-cart.png)

### Checkout Process
![Checkout Process](screenshots/checkout-process.png)

### Blog Section
![Blog Section](screenshots/blog-section.png)

### Admin Dashboard
![Admin Dashboard](screenshots/admin-dashboard.png)

### Features

#### Customer Features
- User registration and login
- Product browsing and product detail pages
- Product search and filtering
- Category and brand browsing
- Shopping cart with guest and authenticated-user support
- Favorites and product comparison
- Checkout and order placement
- User profile and order management
- Blog and article pages
- Contact form

#### Admin Dashboard
- Dashboard for managing store operations
- Product creation, editing, and deletion
- Category and brand management
- Order management
- User management
- Blog management
- Comment moderation
- Contact message management
- Product inventory and pricing management

#### UI & User Experience
- Fully responsive layout
- Persian RTL interface
- Persian typography and number formatting
- Reusable React components
- Context-based state management
- Toast notifications and confirmation dialogs
- Mobile-friendly navigation and shopping cart drawer

### Tech Stack

**Frontend**
- Next.js 16
- React 19
- JavaScript
- Tailwind CSS 4
- Axios
- React Context API

**Backend**
- PHP 8.1+
- Laravel 10
- Laravel Sanctum
- MySQL
- RESTful API

### Project Structure

```text
next-beauty/
│
├── app/                    # Next.js App Router pages
├── components/             # Reusable UI components
├── context/                # React Context providers
├── hooks/                  # Custom React hooks
├── lib/                    # API configuration and utilities
├── public/                 # Static assets and images
│
├── shop-backend/           # Laravel REST API
│   ├── app/
│   ├── config/
│   ├── database/
│   ├── public/
│   ├── routes/
│   └── ...
│
├── .gitignore
├── package.json
└── README.md
```

### Getting Started

#### Prerequisites

Make sure you have installed:

- Node.js and npm
- PHP 8.1 or later
- Composer
- MySQL
- Git

#### 1. Clone the Repository

```bash
git clone https://github.com/z-fazli/next-beauty.git
cd next-beauty
```

#### 2. Set Up the Laravel Backend

Navigate to the backend directory:

```bash
cd shop-backend
```

Install PHP dependencies:

```bash
composer install
```

Create your environment file (Windows CMD):

```cmd
copy .env.example .env
```

Configure your database credentials and required environment variables in `.env`:

```env
APP_NAME="Next Beauty"
APP_ENV=local
APP_DEBUG=true
APP_URL=http://127.0.0.1:8000

DB_CONNECTION=mysql
DB_HOST=127.0.0.1
DB_PORT=3306
DB_DATABASE=your_database
DB_USERNAME=your_username
DB_PASSWORD=your_password

ADMIN_EMAIL=your_admin_email
ADMIN_PASSWORD=your_admin_password
TEST_USER_PASSWORD=your_test_user_password
```

Generate the application key:

```bash
php artisan key:generate
```

Run database migrations and seeders:

```bash
php artisan migrate --seed
```

Start the Laravel development server:

```bash
php artisan serve
```

The backend API will be available at:

```text
http://127.0.0.1:8000/api
```

#### 3. Set Up the Next.js Frontend

Open a new terminal in the project root directory.

Install dependencies:

```bash
npm install
```

Create a `.env.local` file in the project root with the following configuration:

```env
NEXT_PUBLIC_API_URL=http://127.0.0.1:8000/api
```

Start the development server:

```bash
npm run dev
```

Open the application:

```text
http://localhost:3000
```

### Available Scripts

Run these commands from the project root:

| Command | Description |
|---|---|
| `npm run dev` | Starts the development server |
| `npm run build` | Creates an optimized production build |
| `npm run start` | Starts the production server |

### API Configuration

The frontend uses a centralized API configuration in `lib/api.js`.

The API base URL is configured through:

```env
NEXT_PUBLIC_API_URL=http://127.0.0.1:8000/api
```

If the environment variable is not provided, the application uses the local development API URL as its fallback.

### Security Notes

- Never commit `.env` or `.env.local` files.
- Use your own database credentials.
- Set unique administrator and test-user passwords in your local environment.
- Do not publish API keys, application keys, or other private credentials.

### Current Project Status

The project includes the main e-commerce workflows, customer-facing pages, and administrative features.

Checkout currently supports order placement and payment method selection. A live payment gateway integration is not included in the current version.

### Author

**Zohre Fazli**

Frontend Developer

- GitHub: [z-fazli](https://github.com/z-fazli)
- Project Repository: [Next Beauty](https://github.com/z-fazli/next-beauty)

---

<a name="فارسی"></a>

## فارسی

### معرفی پروژه فروشگاه اینترنتی لوازم آرایشی و بهداشتی


این پروژه دارای رابط کاربری فارسی و کاملاً راست‌چین (RTL) است و امکاناتی مانند جست‌وجو و فیلتر محصولات، مدیریت حساب کاربری، سبد خرید و پنل مدیریت فروشگاه را ارائه می‌دهد.

هدف از توسعه این پروژه، پیاده‌سازی یک تجربه واقعی فروشگاهی و نمایش مهارت‌های عملی در توسعه فرانت‌اند، اتصال به REST API، مدیریت وضعیت برنامه، احراز هویت و طراحی رابط کاربری واکنش‌گرا بوده است.

### امکانات پروژه

#### امکانات کاربران و مشتریان
- ثبت‌نام و ورود کاربران
- مشاهده محصولات و صفحات جزئیات محصول
- جست‌وجو و فیلتر محصولات
- مشاهده محصولات بر اساس دسته‌بندی و برند
- سبد خرید با پشتیبانی از کاربران مهمان و کاربران واردشده
- افزودن محصولات به علاقه‌مندی‌ها
- مقایسه محصولات
- ثبت سفارش و فرایند تسویه‌حساب
- پروفایل کاربری و مدیریت سفارش‌ها
- وبلاگ و نمایش مقالات
- فرم تماس با فروشگاه

#### پنل مدیریت
- داشبورد مدیریت فروشگاه
- افزودن، ویرایش و حذف محصولات
- مدیریت دسته‌بندی‌ها و برندها
- مدیریت سفارش‌ها
- مدیریت کاربران
- مدیریت مقالات وبلاگ
- مدیریت و بررسی دیدگاه‌ها
- مدیریت پیام‌های دریافتی از فرم تماس
- مدیریت موجودی و قیمت محصولات

#### رابط کاربری و تجربه کاربری
- طراحی واکنش‌گرا برای موبایل، تبلت و دسکتاپ
- رابط کاربری فارسی و راست‌چین
- استفاده از فونت فارسی و نمایش اعداد فارسی
- طراحی کامپوننت‌های قابل استفاده مجدد
- مدیریت وضعیت با React Context API
- نمایش پیام‌های موفقیت و خطا و پنجره‌های تأیید عملیات
- منوی موبایل و پنل کشویی سبد خرید

### فناوری‌های استفاده‌شده

**فرانت‌اند**
- Next.js 16
- React 19
- JavaScript
- Tailwind CSS 4
- Axios
- React Context API

**بک‌اند**
- PHP 8.1+
- Laravel 10
- Laravel Sanctum
- MySQL
- RESTful API

### ساختار پروژه

```text
next-beauty/
│
├── app/                    # صفحات و مسیرهای Next.js
├── components/             # کامپوننت‌های قابل استفاده مجدد
├── context/                # مدیریت وضعیت با React Context
├── hooks/                  # هوک‌های سفارشی
├── lib/                    # تنظیمات API و توابع کمکی
├── public/                 # تصاویر و فایل‌های استاتیک
│
├── shop-backend/           # بک‌اند Laravel و REST API
│   ├── app/
│   ├── config/
│   ├── database/
│   ├── public/
│   ├── routes/
│   └── ...
│
├── .gitignore
├── package.json
└── README.md
```

### راه‌اندازی پروژه

#### پیش‌نیازها

برای اجرای پروژه به ابزارهای زیر نیاز دارید:

- Node.js و npm
- PHP نسخه 8.1 یا بالاتر
- Composer
- MySQL
- Git

#### ۱. دریافت پروژه

```bash
git clone https://github.com/z-fazli/next-beauty.git
cd next-beauty
```

#### ۲. راه‌اندازی بک‌اند Laravel

وارد پوشه بک‌اند شوید:

```bash
cd shop-backend
```

نصب وابستگی‌های PHP:

```bash
composer install
```

ساخت فایل تنظیمات محیطی در Windows CMD:

```cmd
copy .env.example .env
```

اطلاعات دیتابیس و متغیرهای موردنیاز را در فایل `.env` تنظیم کنید:

```env
APP_NAME="Next Beauty"
APP_ENV=local
APP_DEBUG=true
APP_URL=http://127.0.0.1:8000

DB_CONNECTION=mysql
DB_HOST=127.0.0.1
DB_PORT=3306
DB_DATABASE=your_database
DB_USERNAME=your_username
DB_PASSWORD=your_password

ADMIN_EMAIL=your_admin_email
ADMIN_PASSWORD=your_admin_password
TEST_USER_PASSWORD=your_test_user_password
```

تولید کلید برنامه:

```bash
php artisan key:generate
```

اجرای Migrationها و Seederها:

```bash
php artisan migrate --seed
```

اجرای سرور بک‌اند:

```bash
php artisan serve
```

آدرس API بک‌اند:

```text
http://127.0.0.1:8000/api
```

#### ۳. راه‌اندازی فرانت‌اند Next.js

یک ترمینال جدید در مسیر اصلی پروژه باز کنید.

نصب وابستگی‌ها:

```bash
npm install
```

در ریشه پروژه یک فایل با نام `.env.local` ایجاد کنید و تنظیم زیر را در آن قرار دهید:

```env
NEXT_PUBLIC_API_URL=http://127.0.0.1:8000/api
```

اجرای فرانت‌اند:

```bash
npm run dev
```

سپس برنامه را در مرورگر باز کنید:

```text
http://localhost:3000
```

### اسکریپت‌های قابل اجرا

این دستورات در مسیر اصلی پروژه اجرا می‌شوند:

| دستور | کاربرد |
|---|---|
| `npm run dev` | اجرای سرور توسعه |
| `npm run build` | ساخت نسخه بهینه‌شده پروژه |
| `npm run start` | اجرای نسخه Production |

### تنظیمات اتصال به API

تنظیمات اصلی اتصال به API در فایل `lib/api.js` قرار دارد.

آدرس API از طریق متغیر محیطی زیر مشخص می‌شود:

```env
NEXT_PUBLIC_API_URL=http://127.0.0.1:8000/api
```

در صورت تعریف‌نشدن این متغیر، برنامه از آدرس پیش‌فرض سرور محلی استفاده می‌کند.

### نکات امنیتی

- فایل‌های `.env` و `.env.local` نباید در GitHub منتشر شوند.
- از اطلاعات اتصال دیتابیس شخصی خود استفاده کنید.
- برای حساب مدیر و کاربر آزمایشی رمزهای عبور اختصاصی تعیین کنید.
- کلیدهای برنامه، رمزهای عبور و اطلاعات محرمانه را در مخزن قرار ندهید.

### وضعیت فعلی پروژه

امکانات اصلی فروشگاه اینترنتی، صفحات کاربران و بخش مدیریت در پروژه پیاده‌سازی شده‌اند.

در نسخه فعلی، فرایند Checkout از ثبت سفارش و انتخاب روش پرداخت پشتیبانی می‌کند؛ اما اتصال عملیاتی به درگاه پرداخت آنلاین هنوز پیاده‌سازی نشده است.

### توسعه‌دهنده

**Zohre Fazli**

Frontend Developer

- گیت‌هاب: [z-fazli](https://github.com/z-fazli)
- مخزن پروژه: [Next Beauty](https://github.com/z-fazli/next-beauty)

