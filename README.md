# Open the updated website

Extract the entire ZIP and open `index.html` inside `azza-jewels-updated-v7`.

The original collection photographs are restored. The homepage Production Facility section includes the supplied daytime and nighttime photographs.

To publish these source changes, replace the contents of the existing hosting folder with this folder's contents. Keep `index.html` at the deployed root.

---

# Azza Jewels — Official Website

<p align="center">
  <img src="images/logo.png" width="160" alt="Azza Jewels Logo">
</p>

<p align="center">
  <strong>The Sparkle of Oman</strong><br>
  Luxury Jewelry Manufacturing · Omani Craftsmanship · Global Elegance
</p>

<p align="center">
  🌐 <a href="https://azzajewels.com/">Visit Live Website</a>
</p>

---

## About The Project

This repository contains the source code for the **official website of Azza Jewels**, a luxury jewelry manufacturer proudly based in Oman.

The website was designed to reflect the brand’s commitment to **heritage craftsmanship, premium quality, and refined aesthetics**. Through elegant design and carefully curated visuals, the platform showcases Azza Jewels’ collections, manufacturing capabilities, and brand story.

Every element of the site—from typography to animations—was crafted to convey the **luxury identity of the brand** while ensuring a seamless and responsive user experience across all devices.

---

## Brand Philosophy

Azza Jewels embodies the fusion of **traditional Omani artistry and modern jewelry innovation**.

Operating from a **16,000 sq ft production facility in Oman**, the brand specializes in crafting fine gold jewelry in **18K, 21K, and 22K carats**, combining advanced manufacturing technology with the expertise of master artisans.

The company is proudly recognized with the **Made in Oman certification**, affirming its commitment to authentic local manufacturing and excellence.

---

## Website Features

- Elegant luxury-inspired design
- Fully responsive layout
- Interactive hero image slider
- Smooth animations and transitions
- Mobile navigation support
- Social media integration
- Optimized visual presentation for jewelry products

---

## Technologies Used

The website is built using modern front-end technologies:

- **HTML5**
- **CSS3**
- **JavaScript**
- **Swiper.js** (hero slider)
- **Google Fonts**

---
## Intellectual Property Notice

This website, including its design, layout, branding, images, text, and code, is the exclusive intellectual property of **Azza Jewels**.

Unauthorized copying, reproduction, redistribution, modification, or use of any part of this project without explicit written permission is strictly prohibited.

---

## License

**All Rights Reserved © 2025 Azza Jewels**

This repository and its contents are protected by copyright law.

You may **not**:

- Copy or reproduce the website design
- Redistribute the source code
- Create derivative works
- Use branding, imagery, or assets

Without prior written permission from **Azza Jewels**.

For licensing or usage inquiries, please contact:

info@azzajewels.com

---

<p align="center">
Crafted with precision and pride in Oman
</p>

## Upload collection photos

After this version is published in the existing GitHub Pages repository, open
`/admin/` on the Azza Jewels website. The uploader uses GitHub permissions.
Give the editor write access to the existing repository. On the upload page,
enter the repository URL and a fine-grained GitHub token for that repository
with **Contents: Read and write**. GitHub requires a classic token for outside
or repository collaborators. Use `public_repo` for public repositories or `repo`
for private repositories if the repository permits classic tokens. If the site publishes from a branch other
than the default branch, enter the publishing branch under **First-time setup**.

Choose a collection, select up to 15 finished product photos, and click
**Publish photos**. The uploader saves the photos and gallery index in one
commit. GitHub Pages then deploys that commit using the site's current setup.
The selected branch needs to allow editor commits. Preview the site through
HTTP when working locally, since the gallery reads its photo index over HTTP.
