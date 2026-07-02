const express = require('express')
require('dotenv').config()
const app = express()
const port = process.env.PORT
const connectDb = require('./db');
const cors = require('cors')

app.use(cors({
  origin:["http://localhost:5173",
    "https://blitzcube.vercel.app/",
    "https://blitzcube.vercel.app"
  ]


}))
connectDb();
app.use(express.json())
app.get('/', (req, res) => {
  res.send('Hello World!')
})

//middleware for profile


app.use('/', require('./routes/solves'));
app.use('/auth', require('./routes/authRoute'))
app.use('/stats', require('./utils/stats'))

app.listen(port, () => {
  console.log(`Example app listening on port ${port}`)
})
