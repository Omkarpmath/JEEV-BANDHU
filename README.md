# 🐾 JeevBandhu: AI-Powered Livestock Health & Bio-Safe Marketplace Platform

<div align="center">

![Node.js](https://img.shields.io/badge/Node.js-v16+-68a063?style=for-the-badge&logo=node.js&logoColor=white)
![Express.js](https://img.shields.io/badge/Express.js-4.x-000000?style=for-the-badge&logo=express&logoColor=white)
![MongoDB](https://img.shields.io/badge/MongoDB-Atlas-47A248?style=for-the-badge&logo=mongodb&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-3.4-38B2AC?style=for-the-badge&logo=tailwind-css&logoColor=white)
![Hugging Face](https://img.shields.io/badge/Hugging_Face-AI_&_RAG-FFD21E?style=for-the-badge&logo=huggingface&logoColor=black)
![License](https://img.shields.io/badge/License-ISC-blue?style=for-the-badge)

**A next-generation livestock management, biosecurity compliance, and trust-verified marketplace ecosystem powered by RAG-based AI veterinary diagnostics.**

[Key Features](#-key-features) • [System Architecture](#-system-architecture) • [Tech Stack](#-tech-stack) • [Installation & Setup](#-installation--setup) • [Environment Variables](#-environment-variables) • [API & Route Map](#-api--route-map) • [Deployment](#-deployment-guide)

</div>

---

- **Frontend**: EJS templates, Tailwind CSS, Chart.js
- **Backend**: Node.js, Express.js
- **Database**: MongoDB (Native Driver)
- **Session Management**: express-session with MongoDB store
- **AI**: Google Gemini for diagnosis, RAG responses, and retrieval embeddings

---

## 📖 Overview

**JeevBandhu** is a full-stack platform built to modernize livestock farming, guarantee biosecurity, and build transparency between farmers and consumers.

Traditional livestock markets suffer from information asymmetry regarding animal health, antibiotic usage, and medication withdrawal periods. JeevBandhu solves this by introducing:
1. **Cryptographically transparent Digital Health Passports** for individual animals.
2. **An Automated Bio-Safety Engine** that calculates and locks product listings during drug withdrawal periods.
3. **A Bio-Link Verified Marketplace** where buyers can inspect an animal's entire verified health and medical history before purchasing.
4. **An AI Veterinary Copilot** powered by Retrieval-Augmented Generation (RAG) and Hugging Face inference models for real-time document search, disease diagnosis, and dosage calculations.

---

## 🌟 Key Features

### 1. 📋 Digital Health Passport & Herd Management
- **Individual Tag Tracking**: Unique Tag IDs for cattle, sheep, goats, poultry, and pigs with lineage, breed, and birth records.
- **Dynamic Health Scoring**: Real-time health score calculation algorithm based on medical interventions, recovery timelines, and biosecurity scores.
- **Growth & Nutrition Logs**: Track animal weight trajectories over time and log daily feed consumption.
- **Interactive Dashboards**: Unified analytics on herd health status, active withdrawal locks, and quarantine states.

### 2. 🛡️ Bio-Safety Engine & Drug Withdrawal Enforcement
- **Automated Withdrawal Period Calculations**: Integrates comprehensive veterinary medicine profiles (antibiotics, antiparasitics, anti-inflammatories) to determine residue withdrawal windows.
- **Automated Lockouts (`WITHDRAWAL_LOCK`)**: Animals receiving treatments are locked automatically; products cannot be listed until the safe date passes.
- **Auto-Unlock Middleware**: Automated background status recovery when the withdrawal period expires.
- **Quarantine Management**: Isolate vulnerable or infected animals to prevent cross-contamination.

### 3. 🛒 Trust-Verified Marketplace & Bio-Link Traceability
- **Bio-Safety Gate**: Strict server-side middleware prevents non-healthy or locked animals from being listed.
- **Public Bio-Link**: Each marketplace product contains a clickable transparency link revealing the source animal's full medical logs, vaccination history, and health score.
- **Order & Inventory Lifecycle**: Quantity-based inventory system (liters, kg, units) with minimum order quantity (MOQ) validation and automated stock deduction.

### 4. 🤖 AI Veterinary Assistant & RAG Knowledge Base
- **RAG-Powered Q&A**: Upload veterinary manuals, research papers, or farm guidelines (PDF format) and ask questions with citations.
- **Semantic Vector Search**: Uses `sentence-transformers/all-MiniLM-L6-v2` embeddings with cosine similarity matching.
- **LLM Reasoning**: Powered by `Mistral-7B-Instruct-v0.2` via Hugging Face Inference API for actionable veterinary insights.
- **Symptom-Based Disease Diagnostics**: Select observable symptoms to receive an instant diagnostic hypothesis and recommended actions.
- **Pre-Seeded Knowledge Base**: Automatically pre-loaded with curated livestock healthcare documentation.

### 5. 💊 Interactive Medicine & Dosage Guide
- **Species-Specific Catalog**: Search veterinary medications tailored to cattle, sheep, goats, swine, and poultry.
- **Dynamic Dosage Calculator**: Computes exact dosage quantities and withdrawal requirements based on the animal's weight.

### 6. 📜 Biosecurity Compliance Tracker
- **Daily Operational Checklists**: Farm biosecurity audit protocols (sanitation, footbaths, water testing, quarantine zones).
- **Compliance Scoring**: 7-day rolling biosecurity compliance average directly integrated into the farmer's dashboard.

### 7. 👥 Farmer Community Forum
- **Peer Knowledge Hub**: Category-based discussion forum (General, Disease Management, Feeding, Breeding, Market).
- **Interactive Discussions**: Threaded replies, upvotes/likes, and post management.

### 8. 📦 Order Management & Sales Tracking
- **Farmer Sales Portal**: Live order fulfillment dashboard with status progression (`pending` ➔ `confirmed` ➔ `delivered` ➔ `cancelled`).
- **Buyer Orders Dashboard**: Track delivery progress, order totals, and access historical bio-link verification data.

---

## 🏗️ System Architecture

```mermaid
graph TD
    User([User: Farmer / Buyer]) -->|HTTPS Requests| ReverseProxy[Reverse Proxy / Express Server]
    
    subgraph Core Backend
        ReverseProxy --> AuthMW[Auth & RBAC Middleware]
        ReverseProxy --> BioSafetyMW[Bio-Safety & Auto-Unlock Engine]
        
        AuthMW --> RouteHandler[Express Route Handlers]
        BioSafetyMW --> RouteHandler
        
        RouteHandler --> Models[MongoDB Data Models]
    end
    
    subgraph AI & RAG Subsystem
        RouteHandler --> PDFProc[PDF Processor & Chunker]
        PDFProc --> EmbService[Embedding Service\nall-MiniLM-L6-v2]
        RouteHandler --> RAGService[RAG Engine\nMistral-7B-Instruct]
        EmbService --> HF[(Hugging Face Inference API)]
        RAGService --> HF
    end
    
    subgraph Database Layer
        Models --> MongoDB[(MongoDB Atlas)]
        RouteHandler --> SessionStore[(Connect-MongoDB-Session)]
    end
    
    subgraph Frontend Layer
        RouteHandler --> EJSViews[EJS Dynamic Templates]
        EJSViews --> Tailwind[Tailwind CSS & Chart.js]
    end
```

---

## 💻 Tech Stack

| Layer | Technology | Description |
|---|---|---|
| **Backend** | [Node.js](https://nodejs.org/) & [Express.js](https://expressjs.com/) | RESTful API server, MVC structure, session-based authentication |
| **Database** | [MongoDB Native Driver](https://www.mongodb.com/) | High-performance document storage with custom indexes |
| **Sessions** | [connect-mongodb-session](https://www.npmjs.com/package/connect-mongodb-session) | Persistent session storage across server restarts |
| **AI / NLP** | [@huggingface/inference](https://huggingface.co/docs/huggingface.js/inference/README) | `Mistral-7B-Instruct-v0.2` & `all-MiniLM-L6-v2` embeddings |
| **Document AI**| [pdf-parse](https://www.npmjs.com/package/pdf-parse) & [multer](https://www.npmjs.com/package/multer) | PDF text extraction and semantic chunking |
| **Frontend** | [EJS](https://ejs.co/) | Server-side template rendering |
| **Styling** | [Tailwind CSS](https://tailwindcss.com/) | Responsive, modern user interface design |
| **Charts** | [Chart.js](https://www.chartjs.org/) | Data visualization for health and sales analytics |
| **Security** | [bcrypt](https://www.npmjs.com/package/bcrypt) | Password hashing and secure credential management |

---

## 📁 Directory Structure

```
JEEVBANDHU/
├── backend/
│   ├── config/
│   │   └── database.js          # MongoDB connection pool & indexing
│   ├── middleware/
│   │   ├── auth.js              # Authentication & role-based access control (RBAC)
│   │   └── bioSafety.js         # Bio-safety validation & auto-unlock lifecycle
│   ├── models/
│   │   ├── Animal.js            # Animal records & status updates
│   │   ├── Chunk.js             # Vector chunks & embeddings storage
│   │   ├── Community.js         # Forum posts, likes & replies
│   │   ├── Compliance.js        # Farm biosecurity audit checklists
│   │   ├── Document.js          # Knowledge base document metadata
│   │   ├── FeedRecord.js        # Daily feed & nutrition logs
│   │   ├── MedicalLog.js        # Treatment records & withdrawal periods
│   │   ├── Order.js             # Order placement & fulfillment tracking
│   │   ├── Product.js           # Marketplace product listings
│   │   ├── User.js              # User profiles & authentication
│   │   └── WeightRecord.js      # Weight trajectory records
│   ├── routes/
│   │   ├── ai.js                # AI RAG Q&A, PDF ingestion & symptom diagnosis
│   │   ├── animals.js           # Herd management, weight/feed logs & dashboard
│   │   ├── auth.js              # User login, registration & session destruction
│   │   ├── community.js         # Peer discussion forum & comment endpoints
│   │   ├── compliance.js        # Biosecurity checklist toggles & scoring
│   │   ├── guide.js             # Veterinary medicine guide & dosage calculator
│   │   ├── marketplace.js       # Product listings, bio-link & catalog view
│   │   ├── medical.js           # Medical log entries & withdrawal period lock
│   │   └── orders.js            # Buyer checkout & farmer sales management
│   ├── utils/
│   │   ├── embeddingService.js  # Vector generation & cosine similarity calculations
│   │   ├── healthScore.js       # Dynamic animal health scoring algorithm
│   │   ├── medicines.js         # Medicine repository with withdrawal periods
│   │   ├── pdfProcessor.js      # PDF extraction, cleaning & chunking
│   │   ├── ragService.js        # RAG prompt construction & LLM inference
│   │   ├── seedKnowledgeBase.js # Seed default livestock veterinary documentation
│   │   └── veterinaryGuide.js   # Species medications database & dosage logic
│   ├── server.js                # Express app initialization & middleware configuration
│   └── package.json             # Backend dependencies & run scripts
├── frontend/
│   ├── public/                  # Static assets (compiled CSS, JS, images)
│   ├── src/                     # Source styles (Tailwind input CSS)
│   ├── views/
│   │   ├── auth/                # Login & registration views
│   │   ├── farmer/              # Farmer dashboard, AI assistant, herd & sales views
│   │   ├── marketplace/         # Marketplace catalog, bio-link & order views
│   │   ├── index.ejs            # Landing page
│   │   ├── layout.ejs           # Main navigation & shell wrapper
│   │   └── error.ejs            # Error page template
│   ├── tailwind.config.js       # Tailwind CSS configuration
│   └── package.json             # Frontend build scripts
├── BUG_REPORT.md                # Bug tracking & resolution documentation
├── SETUP.md                     # Quick start setup instructions
├── package.json                 # Monorepo root postinstall & start scripts
└── README.md                    # Project documentation
```

---

## 🚀 Installation & Setup

### Prerequisites
- **Node.js**: v16.x or higher
- **MongoDB**: Local MongoDB instance or free [MongoDB Atlas Cluster](https://www.mongodb.com/cloud/atlas)
- **Hugging Face Account**: Free API token from [Hugging Face](https://huggingface.co/settings/tokens)

---

### Step 1: Clone the Repository
```bash
git clone https://github.com/Omkarpmath/JEEV-BANDHU.git
cd JEEV-BANDHU
```

---

### Step 2: Configure Environment Variables
Create a `.env` file in the `backend/` directory:

```bash
cp backend/.env.example backend/.env
```

Edit `backend/.env` with your credentials:

```env
# Google Gemini API Configuration (Required for AI & RAG)
GEMINI_API_KEY=your_gemini_api_key_here
GEMINI_MODEL=gemini-3.5-flash-lite
GEMINI_EMBEDDING_MODEL=gemini-embedding-001

# Database Configuration
MONGODB_URI=mongodb+srv://<username>:<password>@<cluster>.mongodb.net/jeevbandhu?retryWrites=true&w=majority

# Session Configuration
SESSION_SECRET=your_super_secret_random_session_key_here

# Server Configuration
PORT=3000
NODE_ENV=development
```

---

### Step 3: Install Dependencies & Build Frontend
From the root directory:

```bash
# Automated install for both backend and frontend + Tailwind build
npm run postinstall
```

*Or install manually:*
```bash
# Install backend
cd backend && npm install

# Install frontend & build Tailwind CSS
cd ../frontend && npm install && npm run build
```

---

### Step 4: Run the Application

#### Development Mode (with hot-reload):
```bash
cd backend
npm run dev
```

#### Production Mode:
```bash
npm start
```

Visit the application at: **`http://localhost:3000`**

---

## 🔑 Environment Variables Reference

| Variable | Required | Description | Example |
|---|---|---|---|
| `HUGGINGFACE_API_KEY` | **Yes** | Hugging Face Access Token for AI inference | `hf_AbCdEf123456...` |
| `MONGODB_URI` | **Yes** | MongoDB connection string (Local or Atlas) | `mongodb+srv://user:pass@cluster.mongodb.net/jeevbandhu` |
| `SESSION_SECRET` | **Yes** | Secret key used for signing session cookies | `random_32_char_hex_string` |
| `PORT` | No | Port on which the backend server listens (default: `3000`) | `3000` |
| `NODE_ENV` | No | Application environment (`development` / `production`) | `development` |

---

## 📡 API & Route Map

### 🔐 Authentication & Session
| Method | Endpoint | Access | Description |
|---|---|---|---|
| `GET` | `/login` | Public | Render login page |
| `POST` | `/login` | Public | Authenticate user & start session |
| `GET` | `/register` | Public | Render registration page |
| `POST` | `/register` | Public | Register new farmer or buyer |
| `GET` | `/logout` | Authenticated | Destroy session and log out |

### 🐄 Herd & Animal Management (Farmer)
| Method | Endpoint | Access | Description |
|---|---|---|---|
| `GET` | `/dashboard` | Farmer | View herd statistics, biosecurity score & animal list |
| `GET` | `/animals/add` | Farmer | Render animal creation form |
| `POST` | `/animals` | Farmer | Add a new animal with Tag ID, species & lineage |
| `GET` | `/animals/:id` | Farmer | View animal health passport & medical history |
| `POST` | `/animals/:id/delete` | Farmer | Delete an animal record |
| `POST` | `/api/animals/weight` | Farmer | Record animal weight log |
| `POST` | `/api/animals/feed` | Farmer | Record animal feed & nutrition log |

### 💉 Medical Treatments & Bio-Safety (Farmer)
| Method | Endpoint | Access | Description |
|---|---|---|---|
| `GET` | `/animals/:id/add-medicine` | Farmer | Medicine administration form |
| `POST` | `/animals/:id/add-medicine` | Farmer | Log treatment, compute withdrawal date & apply lock |

### 🛍️ Marketplace & Orders
| Method | Endpoint | Access | Description |
|---|---|---|---|
| `GET` | `/marketplace` | Authenticated | Browse verified bio-safe product catalog |
| `GET` | `/marketplace/bio-link/:productId` | Public / Auth | Inspect animal medical history & bio-safety passport |
| `GET` | `/list-product` | Farmer | Render product listing form (healthy animals only) |
| `POST` | `/list-product` | Farmer | List product with bio-safety validation |
| `GET` | `/my-products` | Farmer | View and manage farmer's active listings |
| `DELETE`| `/products/:id` | Farmer | Remove a product listing |
| `POST` | `/orders/create` | Buyer | Place an order for a marketplace product |
| `GET` | `/orders/my-orders` | Buyer | View buyer purchase history & delivery statuses |
| `GET` | `/orders/sales` | Farmer | View sales dashboard & revenue analytics |
| `POST` | `/orders/:id/status` | Farmer | Update order fulfillment status |

### 🤖 AI Assistant & Veterinary Tools
| Method | Endpoint | Access | Description |
|---|---|---|---|
| `GET` | `/ai-assistant` | Farmer | AI assistant workspace and document manager |
| `POST` | `/api/ai/upload-pdf` | Farmer | Upload and vectorize PDF document for RAG |
| `POST` | `/api/ai/ask` | Farmer | Query AI using RAG document search |
| `POST` | `/api/ai/diagnose` | Farmer | Diagnose disease based on observable symptoms |
| `GET` | `/api/ai/documents` | Farmer | List uploaded knowledge base documents |
| `DELETE`| `/api/ai/documents/:id` | Farmer | Delete document and corresponding vector chunks |
| `GET` | `/guide/medicine-guide` | Farmer | Searchable species veterinary medicine guide |
| `POST` | `/guide/medicine/calculate-dosage`| Farmer | Calculate precise dosage by animal weight |

### 🛡️ Biosecurity & Community
| Method | Endpoint | Access | Description |
|---|---|---|---|
| `GET` | `/compliance` | Farmer | Biosecurity checklist & daily score tracker |
| `POST` | `/api/compliance/toggle` | Farmer | Toggle checklist item completion status |
| `GET` | `/community` | Farmer | View community forum discussions |
| `POST` | `/api/community/post` | Farmer | Create a new community post |
| `POST` | `/api/community/post/:id/like` | Farmer | Upvote / like a community post |
| `POST` | `/api/community/post/:id/reply`| Farmer | Add reply to a community discussion |

---

## 🌐 Deployment Guide

### Deploying to Render

1. **Create a Web Service**: Connect your GitHub repository to [Render](https://render.com/).
2. **Environment**: `Node`
3. **Build Command**:
   ```bash
   npm run postinstall
   ```
4. **Start Command**:
   ```bash
   npm start
   ```
5. **Add Environment Variables in Render Dashboard**:
   - `MONGODB_URI`
   - `HUGGINGFACE_API_KEY`
   - `SESSION_SECRET`
   - `NODE_ENV` = `production`
6. *(Optional)* **Keep Server Alive**: Add your public Render URL (e.g., `https://jeevbandhu.onrender.com`) to [UptimeRobot](https://uptimerobot.com/) with a 5-minute HTTP check interval to prevent free-tier instances from idling.

---

## 🔒 Security & Best Practices

- **Role-Based Access Control (RBAC)**: Strict segregation between `farmer` and `buyer` capabilities.
- **Trust Proxy**: Configured `app.set('trust proxy', 1)` to handle secure HTTPS cookies behind reverse proxies (Render, Nginx).
- **Sanitized Uploads**: PDF file type validation and automatic cleanup of temporary files after embedding vector generation.
- **Database Safety**: MongoDB connection lifecycle handlers with graceful shutdown on `SIGINT`.

---

## 📄 License

This project is licensed under the **ISC License**.
