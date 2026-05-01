Setup Instructions
1. Database (MySQL)

Open MySQL Workbench and run the script in /database/init_db.sql.

Critical: Your local MySQL must be running on port 3333.

2. Backend (.NET)

Navigate to the /backend folder.

Open appsettings.json and put your MySQL password in the connection string.

Run dotnet run. It listens on port 5282.

3. Frontend (React/Vite)

Navigate to the /frontend folder (this is the one with the active code).

Run npm install then npm run dev.

Note: All the UI logic we fixed is in frontend/src/app/components. Ignore the other src folders in the root.
