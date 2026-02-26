# SeekerAdventure v1.3 (Self-hosted, No Emergent)

## Backend (Render Web Service)
- Root Directory: `backend`
- Build Command: `pip install -r requirements.render.txt`
- Start Command: `uvicorn server:app --host 0.0.0.0 --port 10000`

### Environment Variables (Render)
- `MONGO_URL` = your MongoDB Atlas connection string
  - Example: `mongodb+srv://USER:PASSWORD@cluster0.xxxxx.mongodb.net/seekeradventure?retryWrites=true&w=majority`
- `DB_NAME` = `seekeradventure`
- `CORS_ORIGINS` = `https://seekeradventure.com,https://www.seekeradventure.com`

## Notes
- Google login (Emergent session_id flow) is disabled in this build.
- Stripe is disabled (use Billplz or bank transfer).
