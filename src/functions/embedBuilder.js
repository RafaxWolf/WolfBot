const { EmbedBuilder } = require("discord.js")

/**
 * Crea el Embed que se utilizara de forma normal en los comandos.
 * @param {any | null} client Cliente del bot | null.
 * @param {*} message Mensaje donde se enviará el embed.
 * @param {string} color Color del embed.
 * @param {string} title Titulo del embed.
 * @param {string} description Contenido/Descripción del embed.
 * @param {boolean} showFooter Crear/Mostar un Footer en el Embed
 * @param {Array|null} fields Fields a agregar al embed (opcional).
 * @returns Envia el embed al canal donde esta el mensaje.
 */
function normalEmbedBuilder(client, message, {
    color = "White",
    title = "Example",
    description = "No desc Provided",
    showFooter = false,
    fields = null,
    timestamp = false
}) {
    const embed = new EmbedBuilder()
    .setColor(color)
    .setTitle(title)
    .setDescription(description)

    if(fields && Array.isArray(fields) && fields.length > 0) {
        embed.addFields(fields)
    }

    if(showFooter) {
        embed.setFooter({ text: `${message.author.username}`, iconURL: message.author.displayAvatarURL() })
    }

    if(timestamp) {
        embed.setTimestamp()
    }

    return embed;
}

/**
 * Creador de los Embeds para el sistema de Musica
 * @param {any | null} client Cliente del bot.
 * @param {*} queue Cola de reproducción actual.
 * @param {*} song Cancion actual / por reproducir.
 * @param {object} param3 Opciones personalizadas.
 * @returns Embed personalizado para los eventos de musica (play, add, etc).
 */
function musicEmbedBuilder(client, queue, song, {
    color = "White",
    text = "Title",
    showProgress = false
} ) {
    
    const status = (queue) => 
        `Volumen: \`${queue.volume}%\` | Loop: \`${(queue.repeatMode === 1 ? 'Activado' : 'Desactivado')}\` | Autoplay: \`${queue.autoplay ? 'Activado' : 'Desactivado'}\``
    
    const requester = song.user
    
    const embed = new EmbedBuilder()
    .setColor(color)
    .setAuthor({ name: text, iconURL: `https://upload.wikimedia.org/wikipedia/commons/d/d8/YouTubeMusic_Logo.png` })
    .setThumbnail(song.thumbnail)
    .setTitle(song.name)
    .setURL(song.url)
    .setFooter({ text: `Solicitada por: ${requester.username}`, iconURL: requester.displayAvatarURL()})
    if(showProgress){
        embed.setDescription(`*\`[${queue.formattedCurrentTime}]\`* / *\`[${song.formattedDuration}]\`* | **\`${song.uploader.name}\`**\n${status(queue)}`)
    } else {
        embed.setDescription(`Duración: **\`${song.formattedDuration}\`**\nAutor: **\`${song.uploader.name}\`**`)
    }

    return embed;
}

/**
 * Creador del Embed de Verificacion
 * @param {*} client Cliente de lBot
 * @param {*} termsChannel Canal de los Terminos / Reglas
 * @param {object} param2 Opciones personalizadas
 * @returns Embed de Verificacion
 */
function verificationEmbedBuilder(client, termsChannel, {
    authorText = "The Hidden Wolfs",
    authorIcon = "https://i.imgur.com/xTNwaQR.png",
}) {
    const embed = new EmbedBuilder() //* Embed de verificación
    .setAuthor({ name: authorText, iconURL: authorIcon })
    .setTitle("Verificación")
    .setDescription(`Para verificarte debes pulsar el botón de abajo.\nRecuerda leer las <#${termsChannel}> del servidor.`)
    .setColor("Grey")
    .setFooter({ text: "(Si no puedes verificarte abre un ticket con moderación para poder verificarte)", iconURL: client.user.displayAvatarURL() })

    return embed;
}

module.exports = { normalEmbedBuilder, musicEmbedBuilder, verificationEmbedBuilder }