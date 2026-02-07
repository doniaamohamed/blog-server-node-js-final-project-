const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const helmet = require('helmet');
const hpp = require('hpp');
require('dotenv').config();

const rateLimiter = require('./middlewares/rateLimiter');
const errorHandler = require('./middlewares/errorHandler');


const userRoutes = require('./routers/users');
const postRoutes = require('./routers/posts');
const commentRoutes = require('./routers/comments');
const likeRoutes = require('./routers/likes');
const donationRoutes = require('./routers/donation');

const app = express();


app.set('trust proxy', 1);


app.use(cors());

app.use(express.json());


app.use(helmet());
app.use(hpp());
app.use(rateLimiter);



app.use('/users', userRoutes);
app.use('/posts', postRoutes);
app.use('/comments', commentRoutes);
app.use('/likes', likeRoutes);
app.use('/donations', donationRoutes);


app.use(errorHandler);

const PORT = Number(process.env.PORT) || 5000;

app.listen(PORT, () => {
  mongoose
    .connect(`${process.env.MONGO_URI}/${process.env.DB_NAME}`)
    .then(() => {
      console.log('✅ Connected to MongoDB');
    })
    .catch((err) => {
      console.error('❌ MongoDB connection error:', err);
    });

  console.log(`🚀 Server running on port ${PORT}`);
});
