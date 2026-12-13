# ReviewDesk AI | Code review for interview practice

Use Node.js 24 LTS, npm and an internet connection for the first install. Extract the entire ZIP before starting. The React build is included. Run only one mode at a time. This is a local learning project for 127.0.0.1.

## First look (demo.bat)
Open http://127.0.0.1:5050 after the terminal prints Open. Register using a test email like learner@example.org and a disposable password of 8+ characters. Choose Show demo review, bookmark the feedback, visit Dashboard and reopen the review. Try deleting it. This mode uses a fixed example and temporary in-memory SQLite. It makes no AI calls. All demo data disappears when you stop the server with Ctrl+C.

## Live setup (run.bat)
1. Start MySQL Server 8. Workbench is a client. You need a user allowed to create reviewdesk_ai and its tables and read, insert and delete rows. Existing reviewdesk data from the old app remains untouched.
2. Get a Groq API key at https://console.groq.com/keys. Review pricing and quotas. Start run.bat. It copies backend/.env.example to backend/.env on the first run. Enter DB_USER, DB_PASSWORD (keep the quotes), DB_PORT and GROQ_API_KEY. Save, return to the console and press a key. Never share or commit .env.
3. Open http://127.0.0.1:5050 and refresh if coming from demo. Register again. Choose Java, click Review code and check whether the model catches the negative input bug. Code and generated feedback are stored in MySQL. The model receives the snippet and language. Only submit public code. Never include credentials. Generated advice may be wrong. The app does not execute uploaded code.
4. Bookmark a review. Sign out and back in. Confirm history persists. Test a second account and check that the history is separate. In Workbench run SELECT id,user_id,language,created_at FROM reviewdesk_ai.reviews;
5. A server restart invalidates JWT sessions. Sign in again. Users and reviews persist in live mode.
6. ECONNREFUSED means check the MySQL server and port. ER_ACCESS_DENIED_ERROR means check credentials. For a Groq error verify access to the model in backend/.env and quota. Restart after editing. On port conflict stop the other server.

## Developer notes
Backend: cd backend, npm ci, npm test, npm start (live) or node server.js --demo. Tests use the demo adapter. To edit the UI run npm ci and npm run build inside frontend, then refresh. No Vite server needed. Rebuild before running if you change JSX.
Read frontend/src/App.jsx then backend/src/app.js (registration, bcryptjs and JWT), routes/ai.routes.js (ownership), controllers/ai.controllers.js (validation and storage), services/ai.services.js (prompt), db.js and backend/schema.sql. Dashboard counts come from your own review list. A bookmark points to one owned review and is removed by the database when that review is deleted. Local app only, no public hosting or production hardening.
Try your own contribution: add a language filter to Dashboard. Check that empty results, clear filter and the total counts remain correct.
## Credits
Adapted with AI assistance from https://github.com/vi1ka2/genai_mern_project commit 4828ff581064f09428d6e69053a95307e785e297. See NOTICE.txt and UPSTREAM.md for original attribution. The upstream README declares MIT and the backend manifest specifies ISC. No standalone upstream license file was present. The original editor, Markdown feedback and Groq service structure were adapted. Authentication, MySQL tables, private history, bookmarks, dashboard, prompts, UI and demo support were added or reworked. Describe your own changes accurately.
