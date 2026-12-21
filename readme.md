# Company Project

A full-stack web application with a React frontend and a Spring Boot backend.

## Prerequisites

Make sure you have the following installed:

- Node.js and npm
- Java JDK
- Apache Maven
- Git

## Getting Started

### 1. Clone the Repository

```bash
git clone https://github.com/kovidArora/company-project-api.git
cd company-project-api
```

### 2. Run the Frontend

Open the project in VS Code and open a terminal.

Navigate to the frontend directory:

```bash
cd frontend
```

Install dependencies:

```bash
npm install
```

Start the frontend:

```bash
npm run dev
```

The frontend will be available at the local URL displayed in the terminal.

### 3. Run the Backend

Open a **second terminal** in VS Code.

Navigate to the backend directory:

```bash
cd backend
```

Run the Spring Boot application using Maven:

```bash
mvn spring-boot:run
```

The backend will start on its configured local port.

## Running the Application

Keep both terminals running simultaneously:

- **Terminal 1:** React frontend (`npm run dev`)
- **Terminal 2:** Spring Boot backend (`mvn spring-boot:run`)

Once both are running, open the frontend's local URL in your browser.

## Stopping the Application

Press `Ctrl + C` in each terminal to stop the frontend and backend servers.