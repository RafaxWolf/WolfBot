const { SlashCommandBuilder, MessageFlags } = require("discord.js")
const { normalEmbedBuilder } = require("../functions/embedBuilder")
const { connectTo, healthCheck, pingCurrent, getCurrentDB, getCurrentLabel, getDatabase, getStatus } = require("../functions/databaseManager")

const AUTHOR_ID = "594359919004614670" //* ID del creador del bot

module.exports = {
    data: new SlashCommandBuilder()
        .setName("database")
        .setDescription("Gestionar la base de datos activa de WolfBot")
        .addSubcommand(sub =>
            sub
                .setName("status")
                .setDescription("Ver a qué base de datos está conectado el bot y revisar su estado"))
        .addSubcommand(sub =>
            sub
                .setName("switch")
                .setDescription("Cambiar la base de datos activa (Atlas / Local)")
                .addStringOption(option =>
                    option
                        .setName("base")
                        .setDescription("Base de datos a la que deseas cambiar")
                        .setRequired(true)
                        .setChoices(
                            { name: "MongoDB Atlas", value: "atlas" },
                            { name: "MongoDB local", value: "local" }
                        ))),

    async run(client, interaction) {
        const subcommand = interaction.options.getSubcommand()

        interaction.deferReply({ ephemeral: true }) //? Se defiere la respuesta para dar tiempo a procesar la información

        //* Subcomando: /database status
        if (subcommand === "status") {
            const status = getStatus()
            const [atlasCheck, localCheck, activePing] = await Promise.all([
                healthCheck("atlas"),
                healthCheck("local"),
                status.readyState === 1 ? pingCurrent() : Promise.resolve({ ok: false, latency: null })
            ])

            const active = status.readyState === 1
                ? `**${status.label}**\nBase de Datos: \`${status.dbName}\`\nHost: \`${status.hosts.join(", ")}\`\nPing: **${activePing.ok ? activePing.latency + "ms" : "—"}**`
                : "⚠️ Sin conexión activa"

            const embed = normalEmbedBuilder(client, interaction, {
                color: "Blue",
                title: "Estado de las Bases de Datos",
                description: "Resultado del HealthCheck de las bases de datos configuradas.",
                fields: [
                    { name: "Conexión activa", value: active },
                    { name: "MongoDB Atlas", value: formatHealth(atlasCheck), inline: true },
                    { name: "MongoDB local", value: formatHealth(localCheck), inline: true }
                ],
                timestamp: true
            })
            return interaction.editReply({ embeds: [embed], flags: MessageFlags.Ephemeral })
        }

        //* Subcomando: /database switch
        if (subcommand === "switch") {
            if (interaction.user.id !== AUTHOR_ID) {
                return interaction.editReply({ content: "❌ | No tienes permisos para usar este comando.", flags: MessageFlags.Ephemeral })
            }

            const target = interaction.options.getString("base")
            const targetDB = getDatabase(target)
            const current = getCurrentDB()

            //? Si el bot ya usa la base de datos solicitada, no hace falta cambiar nada
            if (current === target) {
                const embed = normalEmbedBuilder(client, interaction, {
                    color: "Yellow",
                    title: "Sin cambios",
                    description: `El bot ya está conectado a **${targetDB.label}**.`,
                    timestamp: true
                })

                return interaction.editReply({ embeds: [embed], flags: MessageFlags.Ephemeral })
            }

            //? HealthCheck de la base de datos de destino antes de cambiar
            const check = await healthCheck(target)
            if (!check.ok) {
                const embed = normalEmbedBuilder(client, interaction, {
                    color: "Red",
                    title: "Base de datos no disponible",
                    description: `No se pudo cambiar a **${targetDB.label}**.\n\`${check.error}\``,
                    timestamp: true
                })

                return interaction.editReply({ embeds: [embed], flags: MessageFlags.Ephemeral })
            }

            const previous = current

            try {
                await connectTo(target)
            } catch (err) {
                //? Si falla el cambio, se intenta restaurar la conexión anterior
                let revertText = ""
                if (previous) {
                    try {
                        await connectTo(previous)
                        revertText = `\nSe restauró la conexión anterior (**${getCurrentLabel()}**).`
                    } catch (re) {
                        revertText = `\n**ADVERTENCIA:** No se pudo restaurar la conexión anterior. Reinicia el bot.`
                    }
                }
                const embed = normalEmbedBuilder(client, interaction, {
                    color: "Red",
                    title: "Error al cambiar de base de datos",
                    description: `\`${err.message}\`${revertText}`
                }).setTimestamp()
                return interaction.editReply({ embeds: [embed], flags: MessageFlags.Ephemeral })
            }

            const ping = await pingCurrent()

            const embed = normalEmbedBuilder(client, interaction, {
                color: "Green",
                title: "Base de datos cambiada",
                description: `El bot ahora está usando **${targetDB.label}**.\nBase de Datos: \`${getStatus().dbName}\`\nPing: **${ping.ok ? ping.latency + "ms" : "—"}**`
            }).setTimestamp()

            return interaction.editReply({ embeds: [embed], flags: MessageFlags.Ephemeral })
        }
    }
}

//? Formatea el resultado del HealthCheck para mostrarlo en los fields del embed
function formatHealth(check) {
    if (!check.ok) return "❌ No responde / No disponible"
    return `✅ Ping: **${check.latency}ms**\nBase de Datos: \`${check.dbName}\``
}