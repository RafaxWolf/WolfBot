//* Gestor de conexiones a MongoDB: permite conmutar y verificar las bases de datos activas.
//? Bases disponibles: 'atlas' (MongoDB Atlas) y 'local' (MongoDB local / Docker Compose).
const mongoose = require("mongoose")
const chalk = require("chalk")
const { setServers } = require("dns/promises")
const { MONGODB_USER, MONGODB_PASSWD } = require("../config")

//? Configuración de las bases de datos disponibles
const DATABASES = {
    atlas: {
        label: "MongoDB Atlas",
        uri: `mongodb+srv://${MONGODB_USER}:${MONGODB_PASSWD}@cluster0.vrs4i.mongodb.net/Database?retryWrites=true&w=majority`,
        dns: ["1.1.1.1", "8.8.8.8"]
    },
    local: {
        label: "MongoDB local",
        uri: "mongodb://mongo_db:27017/Database",
        dns: null
    }
}

let currentDB = null //? Nombre de la base de datos actualmente en uso ('atlas' | 'local')

//* Obtiene la configuración de una base de datos.
function getDatabase(name) {
    return DATABASES[name]
}

//* Devuelve el nombre de la base de datos activa según la conexión real de Mongoose.
function getCurrentDB() {
    if (mongoose.connection.readyState !== 1) return null
    if (currentDB) return currentDB

    const host = mongoose.connection.host
    const hosts = (Array.isArray(host) ? host : [host]).join(",")
    return hosts.includes("mongodb.net") ? "atlas" : "local"
}

//* Devuelve el nombre «amigable» de la base de datos activa.
function getCurrentLabel() {
    const name = getCurrentDB()
    return name ? DATABASES[name].label : "Sin conexión"
}

//* Devuelve un resumen del estado actual de la conexión.
function getStatus() {
    const readyState = mongoose.connection.readyState
    const readyTexts = { 0: "Desconectado", 1: "Conectado", 2: "Conectando", 3: "Desconectando" }
    const connected = readyState === 1
    const hosts = connected
        ? (Array.isArray(mongoose.connection.host) ? mongoose.connection.host : [mongoose.connection.host])
        : []

    return {
        name: getCurrentDB(),
        label: getCurrentLabel(),
        readyState,
        readyText: readyTexts[readyState] || "Desconocido",
        dbName: connected ? mongoose.connection.name : null,
        hosts
    }
}

//* HealthCheck (ping) de una base de datos mediante una conexión temporal, sin alterar la conexión activa.
async function healthCheck(name) {
    const db = DATABASES[name]
    if (!db) return { ok: false, error: `La base de datos '${name}' no está configurada.` }

    if (db.dns) setServers(db.dns)

    let temp = null
    try {
        temp = await mongoose.createConnection(db.uri, { serverSelectionTimeoutMS: 10000 }).asPromise()
        const start = Date.now()
        const res = await temp.db.admin().command({ ping: 1 })
        return { ok: res && res.ok === 1, dbName: temp.name, latency: Date.now() - start }
    } catch (err) {
        return { ok: false, error: (err && err.message) ? err.message : String(err) }
    } finally {
        if (temp) temp.close().catch(() => {})
    }
}

//* HealthCheck (ping) de la conexión activa actual.
async function pingCurrent() {
    if (mongoose.connection.readyState !== 1) return { ok: false, latency: null }
    const start = Date.now()
    const res = await mongoose.connection.db.admin().command({ ping: 1 })
    return { ok: res && res.ok === 1, latency: Date.now() - start }
}

//* Desconecta la conexión actual y conecta la principal de Mongoose a la base de datos indicada.
async function connectTo(name) {
    const db = DATABASES[name]
    if (!db) throw new Error(`La base de datos '${name}' no está configurada.`)

    if (getCurrentDB() === name) return { switched: false }

    if (mongoose.connection.readyState !== 0) {
        currentDB = null
        await mongoose.disconnect()
    }

    currentDB = null
    if (db.dns) setServers(db.dns)

    try {
        await mongoose.connect(db.uri, { serverSelectionTimeoutMS: 10000 })
        currentDB = name
        console.log("Conectado a " + chalk.greenBright(`${db.label}`))
        console.log("Base de Datos: " + chalk.greenBright(`${mongoose.connection.name}`))
        return { switched: true }
    } catch (err) {
        currentDB = null
        throw err
    }
}

module.exports = {
    DATABASES,
    getDatabase,
    getCurrentDB,
    getCurrentLabel,
    getStatus,
    healthCheck,
    pingCurrent,
    connectTo
}