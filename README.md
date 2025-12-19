# JURIS A.I - Legal Intelligence Platform

**JURIS A.I** is an advanced AI-powered legal assistant designed to simplify Indian Law for citizens, students, and legal professionals. It leverages a mock legal database and intelligent analysis algorithms to provide instant guidance on legal sections, punishments, and case scenarios.

![Project Status](https://img.shields.io/badge/Status-Development-green) ![Tech Stack](https://img.shields.io/badge/Stack-React%20%7C%20Vite%20%7C%20Tailwind-blue)

## 🚀 Key Features

*   **🤖 AI Legal Chatbot**: 
    *   Natural language understanding for complex legal queries.
    *   Provides specific sections from IPC, CrPC, IT Act, and BNS.
    *   **Scenario Analysis**: Specialized handling for scenarios like "Student AI Plagiarism", "Women's Safety", and "Cyber Crimes".
    *   **Document Analysis**: Upload text files (case briefs) for instant legal breakdown.

*   **📚 Dynamic Legal Database**: 
    *   Comprehensive mocking of major Indian Legal Acts.
    *   Instant search by keywords (e.g., "theft", "murder", "hacking").
    *   Explanations of legal terms in simple English.

*   **📊 Admin Dashboard**: 
    *   Manage legal documents and view system analytics.
    *   Track recent chat sessions and confidence scores.

*   **🎨 Modern UI/UX**: 
    *   Built with a "Glassmorphism" aesthetic using Shadcn UI.
    *   Fully responsive dark-themed interface.
    *   Smooth animations and transitions.

## 🛠️ Tech Stack

*   **Frontend Framework**: React 18 + Vite
*   **Styling**: Tailwind CSS + Vanilla CSS (custom animations)
*   **UI Components**: Shadcn UI (Radix Primitives)
*   **Icons**: Lucide React
*   **State Management**: React Hooks
*   **Routing**: React Router DOM

## 📂 Project Structure

```
project/
├── src/
│   ├── components/         # React Components (Chat, Dashboard, Navbar)
│   ├── lib/
│   │   ├── mockLegalDatabase.ts  # The "Brain" containing legal sections
│   │   └── localStorage.ts       # Simulated backend storage
│   ├── pages/              # Main Page Views
│   └── App.tsx             # Main Application Entry
├── Sample_Legal_Case_Burglary.txt   # Demo File 1 (Theft)
├── Sample_Legal_Case_CyberCrime.txt # Demo File 2 (IT Act)
└── package.json
```

## ⚡ Getting Started

### Prerequisites
*   Node.js (v18 or higher recommended)
*   npm or bun

### Installation

1.  Clone the repository or download source.
2.  Install dependencies:
    ```bash
    npm install
    # or
    bun install
    ```

3.  Run the development server:
    ```bash
    npm run dev
    ```

4.  Open your browser at `http://localhost:8080`.

## 🧪 How to Test

### 1. Legal Chat Analysis
*   **Try asking**: "What is the punishment for theft?"
*   **Try asking**: "Explain rights of an arrested person"
*   **Try asking**: "Is using ChatGPT for homework a crime?" (Special Student Scenario)

### 2. File Upload Analysis
1.  Click the **Upload Icon** in the chat bar.
2.  Select `Sample_Legal_Case_Burglary.txt` from the project folder.
3.  Click **Send**.
4.  See the AI analyze the case for **House-breaking** and **Theft** sections.

### 3. Check Admin Panel
*   Navigate to the Dashboard via the top navigation bar.
*   View the analytics of your chat sessions.

## ⚠️ Disclaimer
This is a **Project-Based Learning (PBL)** demonstration. The legal advice provided by the AI is based on a static database and should not be used as a substitute for professional legal counsel.

---
*Built by Team JURIS*# JURIS_A.I
