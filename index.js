require('dotenv').config()

const express = require('express')
const cors = require('cors')
const mongoose = require('mongoose')
const swaggerUi = require('swagger-ui-express')

const productController = require('./controllers/api_v1/products.js')
const employeeController = require('./controllers/api_v1/employees.js')

const app = express()

const db_username = process.env.DB_USERNAME
const db_password = process.env.DB_PASSWORD
const db_name = process.env.DB_NAME
const port = process.env.PORT

// const dbConnectionString = `mongodb+srv://${db_username}:${db_password}@cluster0.ge7znsu.mongodb.net/?appName=Cluster0`
const dbConnectionString = `mongodb://${db_username}:${db_password}@127.0.0.1:27017/${db_name}?authSource=admin`
// localhost : ipv6
// 127.0.0.1 : ipv4

app.use(express.json())

const options = {
    origin: "*",
    methods: "GET, HEAD, POST, PUT, PATCH, DELETE",
    optionsSuccessStatus: 200,
    allowedHeaders: 'Content-Type,Authorization',
    credentials: true
}

app.use(cors(options))

/**
 * OpenAPI/Swagger API documentation
 * 
 */

const swaggerFile = require('./swagger.json')
app.use('/swagger/v1', swaggerUi.serve, swaggerUi.setup(swaggerFile))


const dbConnection = mongoose.connection

dbConnection.on("error", (err) => {
    console.log("DB error: " + err)
})

mongoose
    .connect(dbConnectionString)
    .then(() => {
        console.log("DB connected successfully!")
        app.use('/api/v1', productController);
        app.use('/api/v1', employeeController);
    })
    .catch((err) => {
        console.error("Database connection error: " + err)
        process.exit(1)
    })

app.get('/', (req, res) => {
    /*
    Swagger/OpenAPI Documentation 

    #swagger.ignore = true
  
  */
  res.send('This is an API for testing MongoDB connectivity. You should use /api/v1/')
})

// routerApi(app)

app.listen(port, () => {
  console.log(`App listening on port ${port}`);
});
