# Campus Safety Project

A comprehensive system for student safety and incident reporting.

## Project Structure

- **frontend/**: React application for the user interface.
- **backend/**: Node.js/Express server with Socket.io for real-time communication.

## Getting Started

### Prerequisites

- Node.js (v14 or higher)
- npm or yarn

### Installation

1. Clone the repository:
   ```bash
   git clone <repository-url>
   ```

2. Install dependencies for the backend:
   ```bash
   cd backend
   npm install
   ```

3. Install dependencies for the frontend:
   ```bash
   cd ../frontend
   npm install
   ```

### Configuration

1. Create a `.env` file in the `backend/` directory based on `.env.example`:
   ```bash
   cp backend/.env.example backend/.env
   ```
2. Update the `JWT_SECRET` and `PORT` if necessary.

### Running the Application

1. Start the backend:
   ```bash
   cd backend
   npm start
   ```

2. Start the frontend:
   ```bash
   cd frontend
   npm start
   ```

## Security Note

- Never commit the `.env` file or `database.json` to the repository.
- Use a strong `JWT_SECRET` in production.
