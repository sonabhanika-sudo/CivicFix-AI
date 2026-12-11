# 🏙️ CivicFix AI
### AI-Powered Smart City Complaint Management System

**Making cities smarter, safer, and more responsive through intelligent complaint management.**

CivicFix AI is a smart city complaint management platform that helps citizens report civic issues and enables authorities to manage, prioritize, track, and resolve complaints efficiently.

The platform uses intelligent complaint categorization, priority detection, location-based mapping, heatmap visualization, and analytics to improve urban issue management.

---

## 🌐 Project Links

- **GitHub Repository:** [CivicFix AI](https://github.com/sonabhanika-sudo/CivicFix-AI)
- **Live Demo:** [Open CivicFix AI](https://civic-fix-ai-3r8e.vercel.app)

---

## 🚨 Problem Statement

Citizens often face difficulties reporting and tracking everyday civic problems such as:

- Damaged roads and potholes
- Water supply issues
- Electricity failures
- Garbage accumulation
- Drainage and sanitation problems
- Other public infrastructure issues

Traditional complaint systems can make it difficult to track complaints, identify repeated issues, prioritize emergencies, and monitor resolution progress.

## 💡 Our Solution

CivicFix AI provides a centralized digital platform where citizens can report civic issues and administrators can manage them through an organized dashboard.

It helps transform unstructured citizen complaints into categorized, prioritized, and location-based information.

---

## ✨ Key Features

### 1. Intelligent Complaint Categorization
- Automatically identifies complaint categories.
- Uses Hindi and Hinglish keywords to recognize common civic issues.
- Maps complaints to the relevant departments.

### 2. Smart Priority Detection
- Classifies complaints into four priority levels:
  - Emergency
  - High
  - Medium
  - Low
- Provides a priority reason to explain the classification.

### 3. Duplicate Complaint Detection
- Identifies potentially duplicate complaints based on location, category, and text similarity.
- Helps administrators recognize repeated reports of the same issue.

### 4. Interactive Complaint Map
- Displays complaint locations using Leaflet.
- Provides a geographical view of reported civic problems.

### 5. Complaint Heatmap
- Visualizes areas with a high concentration of complaints.
- Helps identify civic problem hotspots.

### 6. Analytics Dashboard
- Displays monthly complaint trends.
- Provides ward-wise and category-wise hotspot insights using Recharts.

### 7. Complaint Status Tracking
Citizens and administrators can track complaint progress through statuses such as:

- Submitted
- Assigned
- In Progress
- Pending Verification
- Resolved
- Reopened

### 8. Admin Dashboard
- Manage citizen complaints.
- Monitor complaint priorities and statuses.
- Track issue resolution and escalation information.

### 9. Notifications
- Keeps users informed about complaint-related updates.

### 10. Photo Upload
- Allows complaint-related photos to be uploaded for better issue reporting.

---

## 🔄 How It Works

1. **Report:** A citizen submits a civic complaint.
2. **Categorize:** The system identifies the complaint category using keywords.
3. **Assign:** The complaint is mapped to the relevant department.
4. **Prioritize:** The system determines its priority level.
5. **Locate:** The complaint appears on the interactive map.
6. **Manage:** Administrators review and update the complaint.
7. **Track:** Citizens can monitor the complaint status.
8. **Analyze:** Heatmaps and analytics help identify recurring civic issues.

---

## 🛠️ Technology Stack

| Technology | Purpose |
|---|---|
| React 19 | Frontend development |
| Vite 8 | Development server and build tool |
| Supabase | Database and authentication |
| Leaflet | Interactive maps |
| React-Leaflet | React map integration |
| Leaflet.heat | Complaint heatmaps |
| Recharts | Analytics and charts |
| JavaScript | Application logic |
| CSS | UI styling |

---

## 📂 Project Structure

```text
CivicFix-AI/
│
├── public/
│
├── src/
│   ├── App.jsx
│   ├── App.css
│   └── assets/
│
├── index.html
├── package.json
├── package-lock.json
├── vite.config.js
└── README.md
```

*Update this structure if your actual folders contain additional files.*

---

## ⚙️ Installation & Setup

### Prerequisites

Make sure you have installed:

- Node.js
- npm
- Git

### Step 1: Clone the Repository

```bash
git clone https://github.com/sonabhanika-sudo/CivicFix-AI.git
```

### Step 2: Navigate to the Project

```bash
cd CivicFix-AI
```

### Step 3: Install Dependencies

```bash
npm install
```

### Step 4: Configure Supabase

Create a Supabase project and configure the required project URL and public key using the environment variable names expected by your application.

Do not upload private keys, passwords, or `.env` files to GitHub.

### Step 5: Start the Development Server

```bash
npm run dev
```

### Step 6: Build for Production

```bash
npm run build
```

---

## 🌍 Impact

CivicFix AI aims to:

- Improve communication between citizens and authorities.
- Make civic complaint reporting more accessible.
- Help identify high-problem areas.
- Support faster and more organized complaint management.
- Improve transparency in complaint tracking.
- Support data-driven smart city planning.

---

## 🚀 Future Enhancements

- AI-powered image-based complaint classification.
- Multilingual voice-based complaint registration.
- Advanced predictive analytics.
- Mobile application integration.
- More advanced civic issue trend analysis.

---

## 👥 Team

**Team Name:** MH Coders

**Institution:** JECRC Foundation, Jaipur

**Team Members:**
- Himanshi Bhanika
- Manas Kumar

---

## ❤️ Acknowledgement

CivicFix AI is developed as a technology-driven initiative to address real-world urban civic challenges and contribute towards smarter, more responsive cities.

**Building better cities, one complaint at a time.**



## 📸 Application Screenshots

### Login Page
![Login](screenshots/login.jpg)

### Complaint Registration
![Complaint Form](screenshots/complaint-form.jpg)

### Admin Dashboard
![Admin Dashboard](screenshots/admin-dashboard.jpg)

### Complaint Heatmap
![Complaint Map](screenshots/complaint-map.jpg)

### Monthly Analytics
![Analytics](screenshots/analytics.jpg)

