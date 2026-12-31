# TrackBud: Financial Management

A demo platform for small businesses to monitor finances. Grids Apps GA-FS-F04 final project.

## Features
- Landing page: hero, features, workflow, pricing, testimonials, FAQ, CTA
- Dashboard views: overview, income and expenses, customers, products and orders, invoices, budgets, analytics, reports, settings, profile

## Tools
Vite, Tailwind CSS v4 (official Vite plugin), plain JavaScript, Electron. No component library.

## Setup
Install a current LTS version of Node.js, then:

    npm install
    npm run dev        # development server
    npm run build      # production build in dist/
    npm run preview    # serve the build
    npm run desktop    # build and open as a desktop app

## Structure
    index.html         landing page
    dashboard.html     dashboard views
    src/style.css      Tailwind import and brand tokens
    src/dashboard.js   sample data, forms, view switching
    electron/main.cjs  desktop window
    vite.config.js     Vite and Tailwind setup

## Limitations
Sample data only, no server or login. Added transactions and saved forms stay on the device.

## Screenshots
Add screenshots here.

## Author
Ezzaldeen
