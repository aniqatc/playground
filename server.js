require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const useragent = require('express-useragent');
const app = express();
const port = process.env.PORT || 3000;
const db = process.env.DB_URI.replace('<PASSWORD>', process.env.DB_PW);

// connect widget db
mongoose
  .connect(db)
  .then(() => console.log('Connected to MongoDB Database:', mongoose.connection.db.databaseName));

// middleware
process.env.NODE_ENV === 'production'
  ? app.use(cors({ origin: process.env.FRONTEND_HOSTED }))
  : app.use(cors({ origin: process.env.FRONTEND_LOCAL }));
app.use(express.json());
app.use(useragent.express());

// routers & handlers
const userRouter = require('./server/main/routers/userRouter');
const likeRouter = require('./server/main/routers/likeRouter');
const ipHandler = require('./server/widgets/03/ipHandler');
const toDoRouter = require('./server/widgets/04/toDoRouter');
const marketRouter = require('./server/widgets/05/market/marketRouter');
const currencyRouter = require('./server/widgets/05/currency/currencyRouter');
const lotteryRouter = require('./server/widgets/06/lotteryRouter');
const megaMillionRouter = require('./server/widgets/06/megamillions/megaMillionRouter');
const powerballRouter = require('./server/widgets/06/powerball/powerballRouter');
const ghRouter = require('./server/widgets/07/ghRouter');
const bookmarkRouter = require('./server/widgets/08/bookmarkRouter');

app.use('/users/', userRouter);
app.use('/likes/', likeRouter);
app.get('/widget/user-ip-data/', ipHandler.collectUserData, ipHandler.getUserInfo);
app.use('/widget/todos/', toDoRouter);
app.use('/widget/markets/', marketRouter);
app.use('/widget/currencies/', currencyRouter);
app.use('/widget/lottery/', lotteryRouter);
app.use('/widget/lottery/megamillion/', megaMillionRouter);
app.use('/widget/lottery/powerball/', powerballRouter);
app.use('/widget/gh/', ghRouter);
app.use('/widget/bookmark/', bookmarkRouter);

// scheduled data refresh
// Vercel Cron calls these routes (see vercel.json) instead of node-cron,
// because a serverless function isn't running between requests
const scheduledJobsRouter = require('./server/main/routers/scheduledJobsRouter');
app.use('/jobs/', scheduledJobsRouter);

// redirect backend host to frontend
app.use((req, res, next) => {
  if (req.hostname === 'data.playground.aniqa.dev') {
    return res.redirect(process.env.FRONTEND_HOSTED);
  }
  next();
});

// server
// On Vercel the exported app is the function, so only listen when run locally
if (!process.env.VERCEL) {
  app.listen(port, () => {
    console.log(`App running on port: ${port}...`);
    console.log(`Environment: ${process.env.NODE_ENV}`);
  });
}

module.exports = app;
