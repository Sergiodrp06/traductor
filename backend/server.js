require('dotenv').config();
const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const { sequelize } = require('./models');
const wordsRouter = require('./routes/words');

const app = express();
app.use(cors());
app.use(bodyParser.json());

app.use('/api/words', wordsRouter);

const PORT = process.env.PORT || 3001;

sequelize.authenticate()
  .then(() => sequelize.sync())
  .then(() => {
    app.listen(PORT, () => console.log(`Server listening on ${PORT}`));
  })
  .catch(err => {
    console.error('Unable to connect to DB:', err);
  });