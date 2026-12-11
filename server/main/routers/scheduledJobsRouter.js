const express = require('express');
const router = express.Router();
const marketData = require('../../widgets/05/market/marketData');
const currencyData = require('../../widgets/05/currency/currencyData');
const lotteryData = require('../../widgets/06/lotteryData');

// ---------------------------------------------------------------------------
// Cron authorization
// Vercel sends "Authorization: Bearer <CRON_SECRET>" with every cron request.
// Anything without the secret is rejected so the public can't trigger refreshes.
// ---------------------------------------------------------------------------
function requireCronSecret(req, res, next) {
  const expectedHeader = `Bearer ${process.env.CRON_SECRET}`;
  if (!process.env.CRON_SECRET || req.headers.authorization !== expectedHeader) {
    return res.status(401).json({ error: 'Unauthorized' });
  }
  next();
}

router.use(requireCronSecret);

// ---------------------------------------------------------------------------
// Weekday market refresh (widget 05): featured stocks and exchange rates
// ---------------------------------------------------------------------------
router.get('/refresh-markets', async (req, res) => {
  try {
    await marketData.getFeaturedStocks();
    await currencyData.fetchExchangeRate();
    res.json({ refreshed: 'markets' });
  } catch (error) {
    console.error('Market refresh failed:', error);
    res.status(500).json({ error: 'Market refresh failed' });
  }
});

// ---------------------------------------------------------------------------
// Monthly lottery refresh (widget 06): Powerball and Mega Millions history
// ---------------------------------------------------------------------------
router.get('/refresh-lottery', async (req, res) => {
  try {
    await lotteryData.updateLotteryData();
    res.json({ refreshed: 'lottery' });
  } catch (error) {
    console.error('Lottery refresh failed:', error);
    res.status(500).json({ error: 'Lottery refresh failed' });
  }
});

module.exports = router;
