# 🚀 Simple Blog Manager

A modern, full-stack Web Application built with **Node.js**, **Express.js**, and **Vanilla HTML5/CSS3/JavaScript**. Simple Blog Manager allows users to create, read, edit, delete, search, and filter blog posts with a glassmorphism UI design, real-time validation, dynamic API integration, and toast notifications.

---

## ✨ Features

- 📝 **Create Blog Posts**: Interactive creation form with real-time field validation, error feedback, and instant API publishing.
- 📖 **Read & Article Modal**: Full-featured article reader modal displaying formatted blog content, author metadata, and action buttons.
- ✏️ **Edit Blog Posts**: Full update capabilities via either an inline modal editor or a dedicated standalone edit page (`edit-blog.html?id=...`).
- 🗑️ **Delete Blog Posts**: Safe post deletion with custom confirmation modal dialogs, API integration (`DELETE /api/blogs/:id`), and dynamic category/count updates.
- 🔍 **Live Search**: Client-side instant search filtering articles by title, author name, category, or content body text.
- 🏷️ **Dynamic Category Filtering**: Automated category pill generator displaying category post counts and instant grid filtering.
- 🎨 **Modern Glassmorphic UI**: High-end visual aesthetics featuring HSL gradients, glassmorphism cards, animated background orbs, skeleton loaders, and non-intrusive toast notifications.
- ⚡ **RESTful Express API**: Clean JSON REST API backend with modular middleware, robust validation, error handling, CORS support, and health checks.

---

## 🛠️ Technology Stack

- **Backend**: Node.js, Express.js, CORS middleware
- **Frontend**: HTML5, Vanilla CSS3 (Custom Glassmorphism Design System, CSS Variables, Flexbox/Grid), JavaScript (ES6+, Fetch API)
- **Typography**: Google Fonts (*Outfit*)
- **Testing**: Built-in HTTP integration test suite (`test_routes.js`)

---

## 📁 Project Structure

```
Simple-Blog-Manager/
├── index.html          # Main Home page (Article Grid, Search, Category Filters, Modals)
├── add-blog.html        # Create Blog Post Page
├── edit-blog.html       # Standalone Edit Blog Post Page
├── script.js            # Frontend JavaScript (Fetch API integration, DOM manipulation, state)
├── styles.css           # Modern Glassmorphism CSS Design System & Responsive layout
├── server.js            # Express.js REST API Server (CRUD routes, validation, static host)
├── test_routes.js       # Automated HTTP integration test runner
├── package.json         # Project metadata and start/dev/test scripts
└── README.md            # Complete project documentation
```

---

## 🔌 API Endpoints Reference

| Method | Endpoint | Description | Status Code |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/health` | API Health Check status | `200 OK` |
| `GET` | `/api/blogs` | Fetch list of all blog posts | `200 OK` |
| `GET` | `/api/blogs/:id` | Fetch a single blog post by ID | `200 OK` / `404 Not Found` |
| `POST` | `/api/blogs` | Create a new blog post | `201 Created` / `400 Bad Request` |
| `PUT` | `/api/blogs/:id` | Update an existing blog post by ID | `200 OK` / `400 Bad Request` / `404` |
| `DELETE` | `/api/blogs/:id` | Delete a blog post by ID | `200 OK` / `404 Not Found` |

### Sample Post Request Payload (`POST /api/blogs`)
```json
{
  "title": "Mastering Modern CSS Grid",
  "category": "Design",
  "author": "Jane Developer",
  "content": "CSS Grid layout provides a two-dimensional grid-based layout system that revolutionizes modern layout design."
}
```

---

## 🚀 Getting Started

### Prerequisites

- **Node.js** (v18.0.0 or higher recommended)
- **npm** (Node Package Manager)

### Installation & Setup

1. **Clone the Repository**
   ```bash
   git clone https://github.com/thatikondaeaswarachary/Simple-Blog-Manager.git
   cd Simple-Blog-Manager
   ```

2. **Install Dependencies**
   ```bash
   npm install
   ```

3. **Start the Express Server**
   ```bash
   npm start
   ```
   The application will be running at **`http://localhost:3000`**.

4. **Run Automated Test Suite**
   ```bash
   node test_routes.js
   ```

---

## 🧪 Verification & Testing

The project includes an automated test runner (`test_routes.js`) verifying all 13 backend test cases:
- ✅ Health Check (`GET /api/health`)
- ✅ Get All Blogs (`GET /api/blogs`)
- ✅ Get Blog By ID (`GET /api/blogs/:id`)
- ✅ Create Blog Post with Validation (`POST /api/blogs`)
- ✅ Edit Blog Post with Validation (`PUT /api/blogs/:id`)
- ✅ Delete Blog Post (`DELETE /api/blogs/:id`)
- ✅ 400 Bad Request & 404 Not Found Error Handling

---

## 📄 License

This project is open source and available under the [ISC License](LICENSE).