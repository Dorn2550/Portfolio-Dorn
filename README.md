# Dorn | 3D Portfolio

![React](https://img.shields.io/badge/React-19-20232A?logo=react&logoColor=61DAFB)
![Three.js](https://img.shields.io/badge/Three.js-0.180-000000?logo=threedotjs&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-7-646CFF?logo=vite&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4-06B6D4?logo=tailwindcss&logoColor=white)
![GSAP](https://img.shields.io/badge/GSAP-3-0AE448?logo=gsap&logoColor=black)

**[ภาษาไทย](#thai)** · **[English](#english)**

![BlockBound](public/images/project1.png)

---

<a id="thai"></a>

## ภาษาไทย

เว็บพอร์ตโฟลิโอของดอน (Dorn) นักเรียนโรงเรียนมหาวชิราวุธ จังหวัดสงขลา ที่สนใจการเขียนโปรแกรม เว็บนี้รวมผลงาน กิจกรรม และการแข่งขันที่เคยเข้าร่วม พร้อมโมเดล 3 มิติที่หมุนดูได้ในเบราว์เซอร์

### ผลงานในเว็บ

| ผลงาน | รายละเอียด |
| --- | --- |
| **ภารกิจโค้ดคืนโลก (BlockBound)** | เกมพิกเซลอาร์ต 2 มิติ มุมมองจากด้านบน สอนพื้นฐานการเขียนโปรแกรมด้วยบล็อกคำสั่ง ผู้เล่นรับบทเป็น Lumo โปรแกรมเมอร์ที่ถูกดูดเข้าไปในโลกคอมพิวเตอร์และต้องแก้ปริศนาเพื่อหาทางกลับบ้าน |
| **Active Buddies** | แอปออกกำลังกายที่ตรวจท่าทางแบบเรียลไทม์ |
| **Smart-Farming** | เว็บไซต์ให้ความรู้เรื่องเกษตรอัจฉริยะ |

| Active Buddies | Smart-Farming |
| :---: | :---: |
| ![Active Buddies](public/images/project2.png) | ![Smart-Farming](public/images/project3.png) |

### กิจกรรมและการแข่งขันบางส่วน

- การแข่งขันพัฒนาโปรแกรมคอมพิวเตอร์แห่งประเทศไทย ครั้งที่ 27 (NSC 2025) ได้รับทุนพัฒนาผลงานรอบนำเสนอ 2,000 บาท
- การแข่งขันออกแบบเว็บไซต์ งาน PSU Open House 2024
- การแข่งขันแก้โจทย์ปัญหาโปรแกรมมิ่ง งาน PSU Open House 2025
- โครงการนักพัฒนามืออาชีพ 2567 และค่าย CS Camp 16 วิทยาการคอมพิวเตอร์ สจล.

รายการทั้งหมดอยู่ในส่วน Experience ของเว็บ

### ส่วนต่าง ๆ ของเว็บ

- **Hero** ห้องทำงาน 3 มิติที่ลากหมุนและซูมได้ พร้อมแสง bloom ที่หน้าจอ
- **Work** ผลงาน 3 ชิ้น แสดงด้วยแอนิเมชันตามการเลื่อนหน้า
- **Experience** ไทม์ไลน์กิจกรรม การ์ดมีขอบเรืองแสงตามตำแหน่งเมาส์
- **Skills** ไอคอน 3 มิติของ React, Python, Backend (Node.js), Game Development และ Figma
- **Contact** แบบฟอร์มที่ส่งอีเมลผ่าน EmailJS โดยไม่ต้องมีเซิร์ฟเวอร์

### เทคโนโลยีที่ใช้

| ด้าน | เครื่องมือ |
| --- | --- |
| UI | React 19, Tailwind CSS 4 |
| 3D | Three.js, React Three Fiber, Drei, Postprocessing |
| แอนิเมชัน | GSAP และ ScrollTrigger, React CountUp |
| อีเมล | EmailJS |
| Build และตรวจโค้ด | Vite 7, ESLint 9 |

### วิธีติดตั้ง

ต้องมี [Node.js](https://nodejs.org/) เวอร์ชัน 20.19 ขึ้นไป หรือ 22.12 ขึ้นไป

```bash
git clone https://github.com/Dorn2550/Portfolio-Dorn.git
cd Portfolio-Dorn
npm ci
npm run dev
```

จากนั้นเปิด <http://localhost:5173> ต้องต่ออินเทอร์เน็ตด้วย เพราะฟอนต์และไฟล์บางส่วนของฉาก 3 มิติโหลดจาก CDN

### ตั้งค่าแบบฟอร์มติดต่อ

สมัคร [EmailJS](https://www.emailjs.com/) แล้วใส่ค่าของตัวเองในไฟล์ `.env` ที่โฟลเดอร์หลักของโปรเจกต์

```env
VITE_APP_EMAILJS_SERVICE_ID=your_service_id
VITE_APP_EMAILJS_TEMPLATE_ID=your_template_id
VITE_APP_EMAILJS_PUBLIC_KEY=your_public_key
```

ในเทมเพลตของ EmailJS ให้ใช้ตัวแปร `{{name}}`, `{{email}}` และ `{{message}}` และรีสตาร์ต dev server ทุกครั้งที่แก้ `.env`

### คำสั่งที่ใช้ได้

| คำสั่ง | หน้าที่ |
| --- | --- |
| `npm run dev` | เปิดเซิร์ฟเวอร์สำหรับพัฒนา |
| `npm run build` | สร้างไฟล์สำหรับใช้งานจริงในโฟลเดอร์ `dist` |
| `npm run preview` | ดูตัวอย่างไฟล์ที่ build แล้ว |
| `npm run lint` | ตรวจโค้ดด้วย ESLint |

### โครงสร้างโปรเจกต์

```text
public/
├── images/          รูปผลงาน กิจกรรม และโลโก้
└── models/          โมเดล 3 มิติ (.glb)
src/
├── components/      ชิ้นส่วนที่ใช้ซ้ำ และฉาก 3 มิติ
├── constants/       ข้อมูลเมนู กิจกรรม ทักษะ และลิงก์โซเชียล
├── sections/        แต่ละส่วนของหน้าเว็บ
├── App.jsx          ลำดับการแสดงผลของแต่ละส่วน
└── index.css        สไตล์และธีมของ Tailwind
```

แก้ข้อมูลกิจกรรม ทักษะ และลิงก์ได้ที่ `src/constants/index.js` ส่วนผลงานแก้ที่ `src/sections/ShowcaseSection.jsx`

### ช่องทางติดต่อ

[LinkedIn](https://www.linkedin.com/in/dorn-rakkha-942b1138b/) · [Instagram](https://www.instagram.com/d._.dorn/) · [Facebook](https://www.facebook.com/drn.rakkha/) · [X](https://x.com/Kaimair81424764)

### เครดิต

ดีไซน์และโค้ดตั้งต้นมาจากบทเรียน 3D Developer Portfolio ของ [JavaScript Mastery](https://www.youtube.com/@javascriptmastery) นำมาปรับเป็นเนื้อหาและผลงานของตัวเอง

<p align="right"><a href="#dorn--3d-portfolio">กลับขึ้นด้านบน ↑</a></p>

---

<a id="english"></a>

## English

The portfolio site of Dorn, a student at Mahavajiravudh Songkhla School in Thailand who is into programming. It collects my projects, activities and competitions, with 3D models you can spin around in the browser. Most of the site's content is written in Thai.

### Featured projects

| Project | About |
| --- | --- |
| **BlockBound (ภารกิจโค้ดคืนโลก)** | A 2D top-down pixel art game that teaches programming basics with code blocks. You play as Lumo, a programmer pulled into the computer world who has to solve puzzles to get home. |
| **Active Buddies** | A workout app that checks your exercise form in real time. |
| **Smart-Farming** | A website that introduces smart agriculture. |

| Active Buddies | Smart-Farming |
| :---: | :---: |
| ![Active Buddies](public/images/project2.png) | ![Smart-Farming](public/images/project3.png) |

### Selected activities and competitions

- The 27th National Software Contest (NSC 2025), with 2,000 baht in development funding from the presentation round
- Website design competition, PSU Open House 2024
- Programming problem-solving competition, PSU Open House 2025
- Professional Developer Project 2024 and CS Camp 16, Computer Science, KMITL

The full list is in the Experience section of the site.

### What's on the page

- **Hero:** a 3D room you can rotate and zoom, with a bloom effect on the monitors
- **Work:** three projects that animate in as you scroll
- **Experience:** an activity timeline whose cards have a glowing border that follows the mouse
- **Skills:** 3D icons for React, Python, backend (Node.js), game development and Figma
- **Contact:** a form that sends email through EmailJS, with no server needed

### Tech stack

| Area | Tools |
| --- | --- |
| UI | React 19, Tailwind CSS 4 |
| 3D | Three.js, React Three Fiber, Drei, Postprocessing |
| Animation | GSAP with ScrollTrigger, React CountUp |
| Email | EmailJS |
| Build and linting | Vite 7, ESLint 9 |

### Getting started

You need [Node.js](https://nodejs.org/) 20.19 or later, or 22.12 or later.

```bash
git clone https://github.com/Dorn2550/Portfolio-Dorn.git
cd Portfolio-Dorn
npm ci
npm run dev
```

Then open <http://localhost:5173>. You need an internet connection, because the font and some files for the 3D scenes load from a CDN.

### Setting up the contact form

Create an [EmailJS](https://www.emailjs.com/) account and put your own values in a `.env` file in the project root:

```env
VITE_APP_EMAILJS_SERVICE_ID=your_service_id
VITE_APP_EMAILJS_TEMPLATE_ID=your_template_id
VITE_APP_EMAILJS_PUBLIC_KEY=your_public_key
```

Use the variables `{{name}}`, `{{email}}` and `{{message}}` in your EmailJS template, and restart the dev server whenever you change `.env`.

### Scripts

| Command | What it does |
| --- | --- |
| `npm run dev` | Starts the development server |
| `npm run build` | Builds the production files into `dist` |
| `npm run preview` | Serves the production build locally |
| `npm run lint` | Checks the code with ESLint |

### Project structure

```text
public/
├── images/          Project, activity and logo images
└── models/          3D models (.glb)
src/
├── components/      Reusable pieces and 3D scenes
├── constants/       Menu, activity, skill and social link data
├── sections/        Each section of the page
├── App.jsx          The order the sections appear in
└── index.css        Styles and Tailwind theme
```

Activities, skills and links are in `src/constants/index.js`. Projects are in `src/sections/ShowcaseSection.jsx`.

### Contact

[LinkedIn](https://www.linkedin.com/in/dorn-rakkha-942b1138b/) · [Instagram](https://www.instagram.com/d._.dorn/) · [Facebook](https://www.facebook.com/drn.rakkha/) · [X](https://x.com/Kaimair81424764)

### Credits

The design and starter code come from the 3D Developer Portfolio tutorial by [JavaScript Mastery](https://www.youtube.com/@javascriptmastery), adapted with my own content and projects.

<p align="right"><a href="#dorn--3d-portfolio">Back to top ↑</a></p>
