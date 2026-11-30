# Next Beauty – Full-Stack E-commerce Platform

A full-stack beauty and skincare e-commerce application built with **Next.js** and **Laravel**. The platform provides a responsive shopping experience, product discovery, user accounts, and an administrative dashboard for managing store operations.

## Overview

Next Beauty is a Persian (Farsi) e-commerce platform with a fully right-to-left (RTL) interface. It features a Next.js frontend connected to a Laravel REST API and a MySQL database.

The project was developed to demonstrate practical frontend and full-stack development skills, including API integration, state management, authentication, responsive UI development, and admin dashboard implementation.

## Features

### Customer Features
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

### Admin Dashboard
- Dashboard for managing store operations
- Product creation, editing, and deletion
- Category and brand management
- Order management
- User management
- Blog management
- Comment moderation
- Contact message management
- Product inventory and pricing management

### UI & Experience
- Fully responsive layout
- Persian RTL interface
- Persian typography and number formatting
- Reusable React components
- Context-based state management
- Toast notifications and confirmation dialogs
- Mobile-friendly navigation and shopping cart drawer

## Tech Stack

### Frontend
- Next.js 16
- React 19
- JavaScript
- Tailwind CSS 4
- Axios
- Context API

### Backend
- PHP 8.1+
- Laravel 10
- Laravel Sanctum
- MySQL
- RESTful API

## Project Structure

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

## Getting Started

Follow these instructions to run the project locally.

### Prerequisites

Make sure you have installed:

- Node.js and npm
- PHP 8.1 or later
- Composer
- MySQL
- Git

### 1. Clone the Repository

```bash
git clone https://github.com/z-fazli/next-beauty.git
cd next-beauty
```

### 2. Set Up the Laravel Backend

Navigate to the backend directory:

```bash
cd shop-backend
```

Install PHP dependencies:

```bash
composer install
```

Create your environment file:

```bash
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

### 3. Set Up the Next.js Frontend

Open a new terminal in the project root directory.

Install dependencies:

```bash
npm install
```

Create a `.env.local` file in the project root:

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

## Available Scripts

Run these commands from the project root:

| Command | Description |
|---|---|
| `npm run dev` | Starts the development server |
| `npm run build` | Creates an optimized production build |
| `npm run start` | Starts the production server |

## API Configuration

The frontend uses a centralized API configuration in `lib/api.js`.

The API base URL is configured through:

```env
NEXT_PUBLIC_API_URL=http://127.0.0.1:8000/api
```

If the environment variable is not provided, the application uses the local development API URL as its fallback.

## Security Notes

- Never commit `.env` or `.env.local` files.
- Use your own database credentials.
- Set unique administrator and test-user passwords in your local environment.
- Do not publish API keys, application keys, or other private credentials.

## Current Project Status

The project includes the main e-commerce workflows, customer-facing pages, and administrative features.

Checkout currently supports order placement and payment method selection. A live payment gateway integration is not included in the current version.

## Author

**Zohre Fazli**

Frontend Developer

- GitHub: [z-fazli](https://github.com/z-fazli)
- Project Repository: [Next Beauty](https://github.com/z-fazli/next-beauty)
