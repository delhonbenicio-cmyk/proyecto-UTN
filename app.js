import http from 'node:http';
import bcrypt from 'bcryptjs';
import crypto from 'node:crypto';

const users = []

const PORT = 3001

const app = http.createServer((req, res) => {
  const { url, method } = req

  res.setHeader("Access-Control-Allow-Origin", "*")
  res.setHeader("Access-Control-Allow-Methods", "GET, POST, PUT, DELETE, OPTIONS")
  res.setHeader("Access-Control-Allow-Headers", "Content-Type, Authorization")

  if (method === "OPTIONS") {
    res.writeHead(204)
    return res.end()
  }

  switch (url) {
    case "/":
      res.writeHead(201, { "content-type": "application/json" })
      return res.end(JSON.stringify({ status: 1 }))

    case "/users":
      if (method === "GET") {
        res.writeHead(200, { "content-type": "application/json" })
        return res.end(JSON.stringify(users))
      }
    case "/auth/register":

      if (method === "POST") {

        // !!!!!!
        let body = ""

        req.on("data", (chunk) => {
          body += chunk
        })



        req.on("end", async () => {
          // generar el objeto de un usuario
          // JSON.parse(body)


          const parseBody = JSON.parse(body)

          const { username, email, password } = parseBody

          if (!username || !email || !password) {
            res.writeHead(400, { "content-type": "application/json" })
            return res.end(JSON.stringify({ status: "invalid data" }))
          }

          const foundUser = users.find(user => user.email === email)

          if (foundUser) {
            res.writeHead(409, { "content-type": "application/json" })
            return res.end(JSON.stringify({ status: "Conflict, username already exist." }))
          }

          // encriptar la contraseña

          const hashedPassword = await bcrypt.hash(password, 10)

          const newUser = {
            id: crypto.randomUUID(),
            username,
            email,
            password: hashedPassword
          }

          users.push(newUser)

          const newUserWithoutPassword = {
            id: newUser.id,
            username: newUser.username,
            email: newUser.email
          }

          res.writeHead(201, { "content-type": "application/json" })
          return res.end(JSON.stringify(newUserWithoutPassword))
        })
        break
      }

      break

    case "/auth/login":
      if (method === "POST") {
        let body = ""

        req.on("data", (chunk) => {
          body += chunk
        })
        
        
        req.on("end", async () => {
          const parsedBody = JSON.parse(body)

          const { email, password } = parsedBody

          if (!email || !password) {
            res.writeHead(400, { "content-type": "application/json" })
            return res.end(JSON.stringify({ status: "invalid data" }))
          }

          // Validacion de la data ZOD
          const foundUsers = users.find(user => user.email === email)

          if(!foundUsers){
            res.writeHead(401, {"content-type": "application/json"})
            return res.end(JSON.stringify({error: "Invalid email"}))
          }

          // comparar la contrasena que me envio el cliente con la contrasena que esta en la db
          const isValid = await bcrypt.compare(password, foundUsers.password)

          res.writeHead(201, {"content-type": "application/json"})
          return res.end(JSON.stringify(parsedBody))
        })
        break
      }

    default:
      res.writeHead(404, { "content-type": "application/json" })
      return res.end(JSON.stringify({ status: 0 }))
  }
})


app.listen(PORT, () => {
  console.log(`servidor en escucha por el puerto http://localhost:${PORT}`)
})