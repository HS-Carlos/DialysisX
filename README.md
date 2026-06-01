# DialysisX - Virtual Ride (Group 18)

DialysisX is a distributed software system designed to encourage physical activity during hospital dialysis treatments through interactive video routes developed by Hugo Soler, David Mateos-Cañero, Matús Ilavský, Manuel Magaña, Amin Ben Moussa and Carlos Herrero. 

**How to run the project:**

**Method 1: Hosted version**
1. Open the hosted web app and backend at https://dialysisx-web.fly.dev/.
2. Use this option if you want to run the project without setting up Docker or local services. The phone app has to be 
run as in the steps 6 and 7 of the second method.

**Method 2: Local version**
1. Install Docker Desktop, .NET 9 SDK, Node.js, and Expo Go or an Android/iOS emulator.
2. Make sure the backend '.env' file is present in 'backend/DialysisX-backend' and contains a valid 'JWT_SECRET' value.
3. From the repository root, run 'docker compose up --build' to start PostgreSQL, the game engine backend, the API Gateway, and the web app.
4. Open the web app in your browser at 'http://localhost:5173'.
5. If you need direct access to the backend services, use 'http://localhost:7000' for the game engine and 'http://localhost:8080' for the API Gateway.
6. To run the mobile app, go to 'DialysisX-mobileApp-ts', run 'npm install', and then run 'npm run start'.
7. Use Expo Go or an emulator to open the mobile app after the Expo server starts.
