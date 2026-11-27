import express from "express"
import cors from "cors"
import dotenv from "dotenv"
import { conectarBase } from "./config/db.js"
import usuariosRouter from "./routes/usuarios.routes.js"
import loginRouter from "./routes/login.routes.js"
import guardadasRouter from "./routes/guardadas.routes.js"
import recetasRouter from "./routes/recetas.routes.js"
import reviewsRouter from "./routes/reviews.routes.js"

dotenv.config()                 // 1) leer el .env
await conectarBase()            // 2) primero la base...

const app = express()
const PORT = process.env.PORT || 3000   // 3) el puerto sale del .env

app.use(cors())
app.use(express.json())

// El "anotador": escribe en la terminal cada pedido que llega
app.use((req, res, next) => {
    console.log(req.method + " " + req.url)
    next()
})

app.get("/", (req, res) => {
    res.send("API de FridgeFinder")
})

app.use("/usuarios", usuariosRouter)
app.use("/login", loginRouter)
app.use("/guardadas", guardadasRouter)
app.use("/recetas", recetasRouter)
app.use("/reviews", reviewsRouter)

// El 404 general: va después de todas las rutas
app.use((req, res) => {
    res.status(404).json({ mensaje: "Esa ruta no existe en FridgeFinder" })
})

// El middleware de errores: va al final de todo (recibe CUATRO parámetros)
app.use((err, req, res, next) => {
    console.error(err)
    const codigo = err.status || 500
    res.status(codigo).json({ mensaje: "Algo salió mal en el servidor (error " + codigo + ")" })
})

app.listen(PORT, () => {
    console.log("FridgeFinder abierto en http://localhost:" + PORT)
})
