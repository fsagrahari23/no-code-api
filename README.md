# 🚀 No-Code API Orchestrator

[![Status](https://img.shields.io/badge/Status-In--Development-yellow.svg)](https://github.com/no-code-api)
[![Tech Stack](https://img.shields.io/badge/Stack-Node--React--Redis--PostgreSQL-blue.svg)](https://github.com/no-code-api)
[![License](https://img.shields.io/badge/License-MIT-green.svg)](LICENSE)
[![Collaboration](https://img.shields.io/badge/Collaboration-Yjs--Socket.IO-orange.svg)](docs/collaboration)

## 🏛️ Executive Abstract

The **No-Code API Orchestrator** is a cutting-edge, enterprise-grade distributed platform designed to revolutionize the API lifecycle through high-fidelity visual composition and real-time collaborative engineering. By leveraging conflict-free replicated data types (CRDTs) and a sandboxed V8 execution runtime, the system democratizes backend development, enabling cross-functional teams to architect, deploy, and scale complex API logic without writing a single line of boilerplate code.

Our paradigm shifts focus from syntax to **systemic orchestration**, providing a seamless bridge between visual flow-based logic and high-performance, multitenant microservices.

---

## 💎 Core Strategic Pillars

### 1. Synchronous Collaborative Engineering
Harnessing the power of **Yjs** and **Socket.IO**, the platform provides a low-latency, multi-cursor environment where developers can architect shared flows simultaneously. Conflict resolution is handled deterministically via state-of-the-art CRDT algorithms.

### 2. High-Fidelity Runtime Orchestration
The **FlowExecutor** engine delivers unparalleled execution reliability. Built on a modular traversal architecture, it supports:
- **V8 Sandbox Isolation**: Securely executing user-defined transformations and expressions.
- **Just-In-Time Decryption**: AES-256-GCM secured credential management.
- **Dynamic Resource Life-cycling**: Optimized MongoDB connection pooling and smart resource disposal.

### 3. Integrated API Lifecycle
Beyond execution, the platform manages the entire lifecycle:
- **Swagger Documentation**: Automated OpenAPI 3.0 generation from flow graphs.
- **Testing Playground**: High-speed, real-time API testing with native API key support and rate-limit visualization.
- **Visual State Management**: Enterprise-grade Undo/Redo logic and drag-and-drop orchestration.

### 3. Polymorphic Data Persistence
A transparent abstraction layer across PostgreSQL (Metadata) and MongoDB (User Data), ensuring that flows remain database-agnostic while retaining the full power of native query performance.

---

## 🛠️ Technical Ecosystem

- **Frontend**: React 18, React Flow, Redux Toolkit, Tailwind CSS, Lucide Icons.
- **Backend**: Node.js (V3.5+), Express, Socket.IO, Yjs, Bull (Queueing).
- **Storage**: NeonDB (PostgreSQL), MongoDB Atlas, Redis (Persistence/Caching).
- **Security**: AES-256-GCM Encryption, JWT Authorization, RBAC (Role-Based Access Control).

---

## 🚀 Getting Started

### 1. Prerequisites
- Node.js v20+
- PostgreSQL & MongoDB Access
- Redis Instance

### 2. Installation
```bash
# Clone the repository
git clone https://github.com/fsagrahari23/no-code-api.git
cd no-code-api

# Strategic Installation
npm run install:all
```

### 3. Environment Configuration
Populate `.env` files in both `/backend` and `/frontend` directories using the provided `.env.example` templates. Ensure your `ENCRYPTION_KEY` is a 64-character hex string.

### 4. Spawning the Environment
```bash
# Start concurrently
npm run dev:backend
npm run dev:frontend
```

---

## 📖 In-Depth Technical Deep-Dives

For architects and developers seeking systemic clarity, the following dedicated guides are available:

- [x] **[Collaboration System Architecture](collaboration_documentation.md)**: Deep-dive into Yjs sync and presence.
- [x] **[Runtime Engine & FlowExecutor](runtime_doc.md)**: Detailed orchestration mechanics.
- [x] **[FlowExecutor Service Deep-Dive](flow_executor_deep_dive.md)**: Security, decryption, and DB lifecycle.
- [x] **[Runtime Algorithm Analytics](runtime_deep_dive_logic.md)**: Internal logic, traversal, and expression resolution.
- [x] **[Advanced Features & Testing](advanced_features_guide.md)**: React Flow orchestration, Swagger generation, and testing platform.

---

## 🛡️ Security & Integrity

Our commitment to security is foundational. Every execution path involves rigorous validation of JWT signatures, RBAC permissions, and collection-name sanitization to prevent injection and cross-tenant data leakage.

---

## 📜 License

Distributed under the MIT License. See `LICENSE` for more information.
