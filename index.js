const { Client, GatewayIntentBits, EmbedBuilder, SlashCommandBuilder, REST, Routes, PermissionFlagsBits, ActionRowBuilder, ButtonBuilder, ButtonStyle, ModalBuilder, TextInputBuilder, TextInputStyle } = require('discord.js');
const axios = require('axios');
const fs = require('fs');
const express = require('express');
require('dotenv').config();

const client = new Client({ intents: [GatewayIntentBits.Guilds, GatewayIntentBits.GuildMessages, GatewayIntentBits.MessageContent, GatewayIntentBits.GuildMembers] });

const PREFIX = '!';
const VOUCH_CHANNEL_ID = '1574971863287992350';
const CLOSED_TICKETS_LOG_CHANNEL = '1575184096882073600';
const COMPRAS_FILE = './compras.json';
const PEDIDOS_FILE = './pedidos.json';

const sesiones = new Map();

const ROLES_COMPRADORES = [
  { id: '1477849576160493609', min: 2000, nombre: 'Clientes Adinerados 2000$+' },
  { id: '1477849302452666419', min: 500, nombre: 'Clientes Elites 500$+' },
  { id: '1477848925183676487', min: 101, nombre: 'Clientes Exclusivos 101$+' },
  { id: '1477848696614817905', min: 0, nombre: 'Clientes Regulares <100$' }
];

const EMOJI_VERI = '<a:EMOJIVERI:1574998893689577523>';
const EMOJI_RED = '<a:EMOJIALERTRED:1574998814769680475>';
const EMOJI_ORANGE = '<a:EMOJIALERTORANGE:1574998744510767144>';
const EMOJI_ROBLOX = '<:Roblox:1518984627593805986>';
const EMOJI_ROBUX = '<:robux:1476751095991632017>';
const EMOJI_STAR = '<:star:1477863237252022493>';
const EMOJI_FELIZ = '<a:feliz:1502438386286329886>';
const EMOJI_MONEY = '💸';
const EMOJI_BAGS = '🛍️';
const EMOJI_FIRE = '<a:bluefire:1472319351335030998>';

const HEADER = '✵•.¸,✵°✵.｡.✰ ℍ𝕒𝕚𝕕𝕖𝕟 𝕊𝕥𝕠𝕣𝕖 🌙 ✰.｡.✵°✵,¸.•✵´';
const FOOTER = 'ʜᴀɪᴅᴇɴ ꜱᴛᴏʀᴇ 🌙';

const GROUPS = [
  { id: 35619576, name: "ANIME UGC'S CREATOR", requiredDays: 15, url: "https://www.roblox.com/groups/35619576" },
  { id: 34564860, name: "Comunidad Celestial RBLX", requiredDays: 15, url: "https://www.roblox.com/groups/34564860" },
  { id: 13080841, name: "Gorra Shop", requiredDays: 15, url: "https://www.roblox.com/groups/13080841" },
  { id: 15119364, name: "ＢＬＡＣＫ ＣＡＴ＄ ＵＧC", requiredDays: 15, url: "https://www.roblox.com/groups/15119364" },
  { id: 33422152, name: "nxtrnd", requiredDays: 15, url: "https://www.roblox.com/groups/33422152" },
  { id: 33332820, name: "Random Island", requiredDays: 15, url: "https://www.roblox.com/groups/33332820" },
  { id: 35816914, name: "One Ugc man", requiredDays: 15, url: "https://www.roblox.com/groups/35816914" },
  { id: 35826008, name: "Really", requiredDays: 15, url: "https://www.roblox.com/groups/35826008" },
  { id: 578297005, name: "Anime ugccs", requiredDays: 15, url: "https://www.roblox.com/groups/578297005" },
  { id: 33707960, name: "SeIfMade Ent", requiredDays: 15, url: "https://www.roblox.com/groups/33707960" },
  { id: 35399081, name: "drowsing", requiredDays: 15, url: "https://www.roblox.com/groups/35399081" },
  { id: 809551446, name: "AnimeFACTORY1", requiredDays: 15, url: "https://www.roblox.com/groups/809551446" },
  { id: 567256399, name: "UGC Bundle Shop", requiredDays: 15, url: "https://www.roblox.com/groups/567256399" },
  { id: 608833450, name: "tactical cool", requiredDays: 15, url: "https://www.roblox.com/groups/608833450" },
  { id: 902301418, name: "Spring days", requiredDays: 15, url: "https://www.roblox.com/groups/902301418" }
];

const PAISES = {
  global:          { nombre: 'Global',              flag: '🌐', moneda: 'USD',  fiat: null, datos: 'Global / PayPal, Remitly, Revolut, AstroPay y Global66' },
  ltc:             { nombre: 'LTC',                 flag: '🪙', moneda: 'LTC',  fiat: null, datos: 'LTC' },
  usdt_binance:    { nombre: 'USDT (Binance ID)',   flag: '💵', moneda: 'USDT', fiat: null, datos: 'Binance ID' },
  usdt_bep20:      { nombre: 'USDT (BEP-20)',       flag: '💵', moneda: 'USDT', fiat: null, datos: 'BEP-20' },
  colombia:        { nombre: 'Colombia',            flag: '🇨🇴', moneda: 'COP',  fiat: 'COP', datos: 'Nequi / Bancolombia' },
  mexico:          { nombre: 'México',              flag: '🇲🇽', moneda: 'MXN',  fiat: 'MXN', datos: 'Transferencia / Oxxo' },
  peru:            { nombre: 'Perú',                flag: '🇵🇪', moneda: 'PEN',  fiat: 'PEN', datos: 'Yape / Plin / BCP' },
  argentina:       { nombre: 'Argentina',           flag: '🇦🇷', moneda: 'ARS',  fiat: 'ARS', datos: 'Mercado Pago / Transferencia' },
  chile:           { nombre: 'Chile',               flag: '🇨🇱', moneda: 'CLP',  fiat: 'CLP', datos: 'Banco Estado / Santander' },
  ecuador:         { nombre: 'Ecuador',             flag: '🇪🇨', moneda: 'USD',  fiat: null, datos: 'Banco Guayaquil' },
  uruguay:         { nombre: 'Uruguay',             flag: '🇺🇾', moneda: 'UYU',  fiat: null, datos: 'Prex' },
  europa:          { nombre: 'Europa',              flag: '🇪🇺', moneda: 'EUR',  fiat: null, datos: 'Bizum / Transferencia' },
  panama:          { nombre: 'Panamá',              flag: '🇵🇦', moneda: 'USD',  fiat: null, datos: 'Yappy' },
  eeuu:            { nombre: 'United States',       flag: '🇺🇸', moneda: 'USD',  fiat: null, datos: 'Zelle / CashApp / Chime / Venmo / Bank Transfer' },
  nicaragua:       { nombre: 'Nicaragua',           flag: '🇳🇮', moneda: 'NIO',  fiat: null, datos: 'Banco LAFISE' },
  venezuela:       { nombre: 'Venezuela',           flag: '🇻🇪', moneda: 'VES',  fiat: 'VES', datos: 'Pago Móvil' }
};

const PRODUCTOS = {
  grupo:    { nombre: 'Robux via Grupo',    tipo: 'robux' },
  gamepass: { nombre: 'Robux via Gamepass', tipo: 'robux' },
  plus:     { nombre: 'Robux via Plus',     tipo: 'robux' },
  regalo:   { nombre: 'Robux via Regalo',   tipo: 'robux' },
  pavos:    { nombre: 'Fortnite Pavos',     tipo: 'pavos' },
  limiteds: { nombre: 'Limiteds',           tipo: 'manual' },
  otro:     { nombre: 'Otro',               tipo: 'manual' }
};

const METODOS_ROBUX = {
  grupo:   { nombre: 'Grupo',   normal: 6.5, descuento: 6 },
  gamepass:{ nombre: 'Gamepass', precio: 7 },
  plus:    { nombre: 'Plus',     precio: 8 },
  regalo:  { nombre: 'Regalo',   precio: 5.5 },
  pavos:   { nombre: 'Pavos',    precio: 5.82 }
};

function loadCompras() {
  if (!fs.existsSync(COMPRAS_FILE)) return {};
  try { return JSON.parse(fs.readFileSync(COMPRAS_FILE, 'utf8')); } catch { return {}; }
}
function saveCompras() { fs.writeFileSync(COMPRAS_FILE, JSON.stringify(compradores, null, 2)); }
let compradores = loadCompras();

function loadPedidos() {
  if (!fs.existsSync(PEDIDOS_FILE)) return {};
  try { return JSON.parse(fs.readFileSync(PEDIDOS_FILE, 'utf8')); } catch { return {}; }
}
function savePedidos() { fs.writeFileSync(PEDIDOS_FILE, JSON.stringify(pedidosPendientes, null, 2)); }
let pedidosPendientes = loadPedidos();

function getNextRole(total) {
  if (total >= 2000) return null;
  if (total >= 500) return { min: 2000, needed: 2000 - total };
  if (total >= 101) return { min: 500, needed: 500 - total };
  return { min: 101, needed: 101 - total };
}

function createProgressBar(current, nextMin, length = 10) {
  if (!nextMin) return '▰'.repeat(length);
  const progress = Math.min(current / nextMin, 1);
  const filled = Math.round(progress * length);
  return '▰'.repeat(filled) + '▱'.repeat(length - filled);
}

async function asignarRolComprador(guild, userId, totalDinero) {
  try {
    const member = await guild.members.fetch(userId).catch(() => null);
    if (!member) return;

    const rolBase = '1477848696614817905';
    if (!member.roles.cache.has(rolBase)) {
      await member.roles.add(rolBase).catch(() => {});
    }

    let rolObjetivo = null;
    if (totalDinero >= 2000) rolObjetivo = '1477849576160493609';
    else if (totalDinero >= 500) rolObjetivo = '1477849302452666419';
    else if (totalDinero >= 101) rolObjetivo = '1477848925183676487';

    if (rolObjetivo && !member.roles.cache.has(rolObjetivo)) {
      await member.roles.add(rolObjetivo).catch(() => {});
    }

    const rolesAQuitar = ['1477848696614817905', '1477848925183676487', '1477849302452666419', '1477849576160493609']
      .filter(id => id !== rolObjetivo && member.roles.cache.has(id) && (rolObjetivo ? true : false));

    for (const id of rolesAQuitar) {
      if (id !== rolBase || rolObjetivo) {
        await member.roles.remove(id).catch(() => {});
      }
    }
  } catch (e) {
    console.log('Error asignando rol:', e.message);
  }
}

function getRolActual(totalDinero) {
  return ROLES_COMPRADORES.find(r => totalDinero >= r.min) || ROLES_COMPRADORES[ROLES_COMPRADORES.length - 1];
}

async function getRobloxUserId(username) {
  try {
    const res = await axios.post('https://users.roblox.com/v1/usernames/users', { usernames: [username], excludeBannedUsers: true });
    return res.data.data[0]?.id || null;
  } catch { return null; }
}

async function getRobloxUserData(username) {
  try {
    const res = await axios.post('https://users.roblox.com/v1/usernames/users', { usernames: [username], excludeBannedUsers: true });
    const user = res.data.data[0];
    if (!user) return null;
    const full = await axios.get(`https://users.roblox.com/v1/users/${user.id}`);
    return { id: user.id, username: user.name, displayName: full.data.displayName };
  } catch { return null; }
}

async function getRobloxAvatar(userId) {
  try {
    const res = await axios.get(`https://thumbnails.roblox.com/v1/users/avatar-headshot?userIds=${userId}&size=420x420&format=Png&isCircular=false`);
    return res.data.data[0]?.imageUrl || null;
  } catch { return null; }
}

async function getMembership(groupId, userId) {
  try {
    const res = await axios.get(`https://apis.roblox.com/cloud/v2/groups/${groupId}/memberships`, {
      headers: { 'x-api-key': process.env.ROBLOX_API_KEY },
      params: { filter: `user == 'users/${userId}'`, maxPageSize: 10 }
    });
    const m = res.data.groupMemberships?.[0];
    if (!m) return null;
    return { days: Math.floor((Date.now() - new Date(m.createTime)) / 86400000) };
  } catch { return null; }
}

async function getBinanceP2PPrice(fiat) {
  try {
    const res = await axios.get('https://www.binance.com/bapi/c2c/v1/public/c2c/agent/quote-price', {
      params: { fiat, asset: 'USDT', tradeType: 'BUY' }, timeout: 8000
    });
    const price = parseFloat(res.data?.data?.price || 0);
    return price ? price * 1.016 : null;
  } catch { return null; }
}

async function getLTCPrice() {
  try {
    const res = await axios.get('https://api.binance.com/api/v3/ticker/price?symbol=LTCUSDT');
    return parseFloat(res.data.price);
  } catch { return 43; }
}

function getPrecioBase(producto, cantidad) {
  if (producto === 'pavos') return 5.82;
  const m = METODOS_ROBUX[producto];
  if (!m) return null;
  if (producto === 'grupo') return cantidad >= 30000 ? m.descuento : m.normal;
  return m.precio;
}

async function calcularPrecio(paisKey, cantidad, producto, tipo = 'producto_a_dinero') {
  const pais = PAISES[paisKey];
  if (!pais) return null;
  const precioBase = getPrecioBase(producto, tipo === 'producto_a_dinero' ? cantidad : 1000);
  if (!precioBase) return null;

  let totalUSDT = 0;
  let precioLocal = 0;
  let moneda = pais.moneda;
  let productoCantidad = cantidad;

  if (tipo === 'producto_a_dinero') {
    totalUSDT = (cantidad / 1000) * precioBase;

    if (paisKey === 'panama' || paisKey === 'ecuador') {
      totalUSDT *= 1.08;
    } else if (paisKey === 'venezuela') {
      totalUSDT *= 1.13;
    } else if (paisKey === 'argentina') {
      totalUSDT *= 1.035;
    } else if (paisKey === 'ltc') {
      totalUSDT *= 1.035;
    } else if (pais.moneda === 'USD' && paisKey !== 'global') {
      totalUSDT *= 1.05;
    } else if (pais.moneda === 'EUR') {
      totalUSDT *= 1.126;
    } else if (pais.moneda !== 'USDT' && paisKey !== 'global') {
      totalUSDT *= 1.02;
    }

    precioLocal = totalUSDT;
    if (paisKey === 'ltc') {
      const ltcPrice = await getLTCPrice();
      precioLocal = totalUSDT / ltcPrice;
      moneda = 'LTC';
    } else if (pais.fiat) {
      const tasa = await getBinanceP2PPrice(pais.fiat);
      if (tasa) precioLocal = totalUSDT * tasa;
    } else if (pais.moneda === 'EUR') {
      precioLocal = totalUSDT * 0.93;
    }
  } else {
    let dineroUSDT = cantidad;
    if (pais.fiat) {
      const tasa = await getBinanceP2PPrice(pais.fiat);
      if (tasa) dineroUSDT = cantidad / tasa;
    } else if (pais.moneda === 'EUR') {
      dineroUSDT = cantidad / 0.93;
    }

    if (paisKey === 'panama' || paisKey === 'ecuador') {
      dineroUSDT /= 1.08;
    } else if (paisKey === 'venezuela') {
      dineroUSDT /= 1.13;
    } else if (paisKey === 'argentina') {
      dineroUSDT /= 1.035;
    } else if (paisKey === 'ltc') {
      dineroUSDT /= 1.035;
    } else if (pais.moneda === 'USD' && paisKey !== 'global') {
      dineroUSDT /= 1.05;
    } else if (pais.moneda === 'EUR') {
      dineroUSDT /= 1.126;
    } else if (pais.moneda !== 'USDT' && paisKey !== 'global') {
      dineroUSDT /= 1.02;
    }

    productoCantidad = Math.floor((dineroUSDT / precioBase) * 1000);
    totalUSDT = dineroUSDT;
    precioLocal = cantidad;
  }

  if (paisKey === 'global' || paisKey === 'ecuador' || paisKey === 'panama') {
    moneda = 'USD';
  }

  return { precioLocal, moneda, precioUSDT: totalUSDT, productoCantidad };
}

function crearBotonesPaises() {
  const rows = [];
  let row = new ActionRowBuilder();
  let count = 0;
  for (const [key, p] of Object.entries(PAISES)) {
    if (count === 5) { rows.push(row); row = new ActionRowBuilder(); count = 0; }
    row.addComponents(new ButtonBuilder().setCustomId(`pais_${key}`).setLabel(p.nombre).setEmoji(p.flag).setStyle(ButtonStyle.Secondary));
    count++;
  }
  if (count > 0) rows.push(row);
  return rows;
}


function crearBotonesUsuarios() {
  return [
    new ActionRowBuilder().addComponents(
      new ButtonBuilder().setCustomId('user_add').setLabel('+').setStyle(ButtonStyle.Success),
      new ButtonBuilder().setCustomId('user_add_multi').setLabel('×').setStyle(ButtonStyle.Primary),
      new ButtonBuilder().setCustomId('user_remove').setLabel('-').setStyle(ButtonStyle.Danger)
    )
  ];
}

function crearBotonesProductos() {
  return [
    new ActionRowBuilder().addComponents(
      new ButtonBuilder().setCustomId('prod_grupo').setLabel('Robux via Grupo').setStyle(ButtonStyle.Primary),
      new ButtonBuilder().setCustomId('prod_gamepass').setLabel('Robux via Gamepass').setStyle(ButtonStyle.Primary),
      new ButtonBuilder().setCustomId('prod_plus').setLabel('Robux via Plus').setStyle(ButtonStyle.Primary),
      new ButtonBuilder().setCustomId('prod_regalo').setLabel('Robux via Regalo').setStyle(ButtonStyle.Primary)
    ),
    new ActionRowBuilder().addComponents(
      new ButtonBuilder().setCustomId('prod_pavos').setLabel('Fortnite Pavos').setStyle(ButtonStyle.Secondary),
      new ButtonBuilder().setCustomId('prod_limiteds').setLabel('Limiteds').setStyle(ButtonStyle.Secondary),
      new ButtonBuilder().setCustomId('prod_otro').setLabel('Otro').setStyle(ButtonStyle.Secondary)
    )
  ];
}

async function finalizarCompra(channel, userId, sesion) {
  const precio = await calcularPrecio(sesion.pais, sesion.cantidad, sesion.producto);
  const pais = PAISES[sesion.pais];
  const producto = PRODUCTOS[sesion.producto];

  const precioTexto = precio ? `${precio.precioLocal.toLocaleString(undefined, { maximumFractionDigits: 2 })} ${precio.moneda}` : 'No calculado';
  const dinero = precio ? precio.precioUSDT : 0;

  if (!sesion.usuarios) sesion.usuarios = [];
  if (sesion.usuario && !sesion.usuarios.includes(sesion.usuario)) sesion.usuarios.push(sesion.usuario);

  pedidosPendientes[channel.name] = {
    userId,
    producto: producto.nombre,
    precio: precioTexto,
    precioUSDT: dinero,
    cantidad: sesion.cantidad,
    dinero,
    usuarios: sesion.usuarios || []
  };
  savePedidos();

  let descripcionPago = '';

  if (sesion.pais === 'usdt_bep20') {
    descripcionPago =
      `# Esperamos tu comprobante ${EMOJI_FIRE}\n` +
      `Datos de pago:\n` +
      `USDT (BEP20)\n\n` +
      `Datos:\n\n` +
      `Red:\n` +
      `BSC - BNB Smart Chain (BEP20)\n\n` +
      `Dirección:\n` +
      `0xfa94bc5afb39223339fe204b7834eb56be243312\n\n` +
      `Monto a transferir: ${precio ? precio.precioLocal.toLocaleString(undefined, { maximumFractionDigits: 2 }) : '---'} ${precio?.moneda || ''}`;
  } else {
    let datosPagoExtra = '';
    if (sesion.pais === 'ltc') {
      datosPagoExtra = `\n\n**Dirección LTC:**\n\`Lbrg2r37UhWHX326m3nSRHKLCXfwk7pNHf\``;
    } else if (sesion.pais === 'usdt_binance') {
      datosPagoExtra = `\n\n**ID Binance:** 1241500134\n**Alias:** Niel_`;
    }

    descripcionPago =
      `# Esperamos tu comprobante ${EMOJI_FIRE}\n\n` +
      `**Datos de pago:**\n${pais.datos}${datosPagoExtra}\n\n` +
      `**Monto a transferir:**\n# \`${precio ? precio.precioLocal.toLocaleString(undefined, { maximumFractionDigits: 2 }) : '---'} ${precio?.moneda || ''}\``;
  }

  const resumen = 
    `**📋 RESUMEN DE COMPRA**\n` +
    `Cliente: <@${userId}>\n` +
    (sesion.usuarios?.length ? `Usuarios Roblox: ${sesion.usuarios.join(', ')}\n` : '') +
    `Producto: ${producto.nombre}\n` +
    `Cantidad: ${sesion.cantidad.toLocaleString()} ${sesion.producto === 'pavos' ? 'Pavos' : 'Robux'}\n` +
    (sesion.juego ? `Juego: ${sesion.juego}\n` : '') +
    `País: ${pais.nombre}\n` +
    `Precio: ${precioTexto}\n` +
    `Referencia: ${channel.name}`;

  const embed = new EmbedBuilder()
    .setColor(0x00ff88)
    .setAuthor({ name: HEADER })
    .setTitle(`${EMOJI_FELIZ} Pedido listo para pagar`)
    .setDescription(
      descripcionPago +
      `\n\n━━━━━━━━━━━━━━━━━━━━\n\n` +
      resumen
    )
    .setFooter({ text: FOOTER });

  await channel.send({ embeds: [embed] });
  sesiones.delete(userId);
}

client.once('ready', async () => {
  console.log(`Bot listo como ${client.user.tag}`);
  const paisChoices = Object.entries(PAISES).map(([key, p]) => ({ name: `${p.flag} ${p.nombre}`, value: key }));
  const metodoChoices = Object.entries(METODOS_ROBUX).map(([key, m]) => ({ name: m.nombre, value: key }));

  const commands = [
    new SlashCommandBuilder().setName('verificar').setDescription('Verifica días en grupos').addStringOption(o => o.setName('usuario').setDescription('Username de Roblox').setRequired(true)),
    new SlashCommandBuilder()
      .setName('vouch')
      .setDescription('Publica un vouch manual')
      .setDefaultMemberPermissions(PermissionFlagsBits.ManageMessages)
      .addUserOption(o => o.setName('discord').setDescription('Usuario de Discord del cliente').setRequired(true))
      .addStringOption(o => o.setName('compra').setDescription('Producto comprado').setRequired(true))
      .addStringOption(o => o.setName('precio').setDescription('Precio pagado').setRequired(true))
      .addStringOption(o => o.setName('referencia').setDescription('Referencia o ticket').setRequired(false)),
    new SlashCommandBuilder().setName('top').setDescription('Top compradores'),
    new SlashCommandBuilder().setName('perfil').setDescription('Tu perfil de comprador').addUserOption(o => o.setName('usuario').setDescription('Usuario').setRequired(false)),
    new SlashCommandBuilder().setName('precio').setDescription('Calculadora de precios')
      .addStringOption(o => o.setName('tipo').setDescription('Tipo de cálculo').setRequired(true).addChoices(
        { name: 'Producto a Dinero', value: 'producto_a_dinero' },
        { name: 'Dinero a Producto', value: 'dinero_a_producto' }
      ))
      .addStringOption(o => o.setName('metodo').setDescription('Método').setRequired(true).addChoices(...metodoChoices))
      .addNumberOption(o => o.setName('cantidad').setDescription('Cantidad').setRequired(true))
      .addStringOption(o => o.setName('pais').setDescription('País').setRequired(true).addChoices(...paisChoices))
  ].map(c => c.toJSON());

  const rest = new REST({ version: '10' }).setToken(process.env.DISCORD_TOKEN);
  try {
    await rest.put(Routes.applicationCommands(client.user.id), { body: commands });
    console.log('Comandos registrados');
  } catch (e) { console.log('Error registrando comandos:', e); }
});

client.on('messageCreate', async (message) => {
  // --- NUEVOS COMANDOS ADMIN / PÚBLICOS ---
  if (message.content.startsWith('!vouchmanual')) {
    if (!message.member?.permissions.has(PermissionFlagsBits.Administrator)) {
      return message.reply('❌ Solo administradores pueden usar este comando.');
    }
    const parts = message.content.slice(13).trim().split('|').map(p => p.trim());
    if (parts.length < 3) {
      return message.reply('Uso: `!vouchmanual @usuario | producto | precio | cantidad(opcional)`');
    }
    const mention = parts[0];
    const producto = parts[1];
    const precio = parts[2];
    const cantidad = parts[3] || 'N/A';
    const userIdMatch = mention.match(/\d+/);
    const userId = userIdMatch ? userIdMatch[0] : mention.replace(/[<@!>]/g, '');

    const vouchEmbed = new EmbedBuilder()
      .setColor(0x00ff88)
      .setAuthor({ name: HEADER })
      .setTitle('🛒 ¡Nueva compra registrada! (Manual)')
      .setDescription(`**<@${userId}>** ha realizado una compra en **Haiden Store**.`)
      .addFields(
        { name: '👤 Cliente', value: `<@${userId}>`, inline: true },
        { name: '📦 Compra', value: producto, inline: true },
        { name: '💎 Cantidad', value: cantidad, inline: true },
        { name: '💵 Precio', value: precio, inline: true },
        { name: '🏆 Tipo', value: 'Manual', inline: true }
      )
      .setFooter({ text: FOOTER })
      .setTimestamp();

    const vouchChannel = client.channels.cache.get(VOUCH_CHANNEL_ID);
    if (vouchChannel) {
      await vouchChannel.send({ embeds: [vouchEmbed] });
      await message.reply('✅ Vouch manual publicado.');
    } else {
      await message.reply('❌ Canal de vouchs no encontrado.');
    }
    return;
  }

  if (message.content === '!juegos') {
    const embed = new EmbedBuilder()
      .setColor(0x5865F2)
      .setAuthor({ name: HEADER })
      .setTitle('🎮 Juegos Compatibles para Ingame / Regalo')
      .setDescription(
        '**🟢 Globales y muy populares**\n' +
        '1. Blox Fruits — Entrega global\n' +
        '2. Adopt Me! — Entrega global\n' +
        '3. Pet Simulator 99 — Entrega global\n' +
        '4. Brookhaven — Entrega global\n' +
        '5. Tower of Hell — Entrega global\n\n' +
        '**🟡 No globales pero populares**\n' +
        '6. Murder Mystery 2 — Debe estar en el juego\n' +
        '7. Jailbreak — Debe estar en el juego\n' +
        '8. Arsenal — Debe estar en el juego\n' +
        '9. BedWars — Debe estar en el juego\n' +
        '10. Doors — Debe estar en el juego\n\n' +
        '**🔵 Globales menos populares**\n' +
        '11. Pls Donate — Entrega global\n' +
        '12. Da Hood — Entrega global\n' +
        '13. Royale High — Entrega global\n' +
        '14. Theme Park Tycoon 2 — Entrega global\n' +
        '15. Welcome to Bloxburg — Entrega global\n' +
        '16. Piggy — Entrega global\n\n' +
        '_🟢 = Entrega global (aunque esté desconectado)_\n' +
        '_🟡 = Debe estar dentro del juego_'
      )
      .setFooter({ text: FOOTER });
    await message.reply({ embeds: [embed] });
    return;
  }

  if (message.content.startsWith('!decir') && message.member?.permissions.has(PermissionFlagsBits.Administrator)) {
    const texto = message.content.slice(6).trim();
    if (!texto) return message.reply('Uso: `!decir texto que quieras que diga el bot`');

    const embed = new EmbedBuilder()
      .setColor(0xFF69B4)
      .setDescription(texto)
      .setFooter({ text: 'Haiden Store' });

    await message.channel.send({ embeds: [embed] });
    await message.delete().catch(() => {});
    return;
  }

  if (message.content === '!enviar-metodos' && message.member?.permissions.has(PermissionFlagsBits.Administrator)) {
    const canal = client.channels.cache.get('1470984276362395658');
    if (!canal) return message.reply('Canal no encontrado');

    const banner = 'https://cdn.discordapp.com/attachments/1345534046364500131/1477817786464997477/standard_14.gif';
    const pinkarrow = '<:pinkarrow:1576296614811799564>';

    const texto = `ミ★ 𝘏𝘢𝘪𝘥𝘦𝘯 𝘔𝘦𝘵𝘰𝘥𝘰𝘴 𝘥𝘦 𝘱𝘢𝘨𝘰 ★彡

# ⤷ 𝐌𝐄𝐓𝐎𝐃𝐎𝐒 𝐃𝐄 𝐏𝐀𝐆𝐎 𝐏𝐀𝐑𝐀

${pinkarrow} 🌎 **Global**
Crypto (USDT, LTC, USDC), Binance, PayPal, Remitly, Revolut, Astropay y Global66

${pinkarrow} 🇨🇴 **Colombia**
Nequi, DaviPlata y Bancolombia

${pinkarrow} 🇲🇽 **México**
Transferencia Bancaria y Depósito Oxxo

${pinkarrow} 🇵🇪 **Perú**
Yape, BCP, Prexpe y Plin

${pinkarrow} 🇦🇷 **Argentina**
Cualquier tipo de transferencia CVU/Alias, Mercado Pago, Uala, Cuenta DNI, Prex, Naranja X, Astro Pay, Lemon Cash, Belo, etc

${pinkarrow} 🇨🇱 **Chile**
Banco Estado, Banco Santander, Tenpo, Prex y Banco Falabella

${pinkarrow} 🇺🇾 **Uruguay**
Prex

${pinkarrow} 🇪🇨 **Ecuador**
Banco Pichincha, Banco Guayaquil, Banco del Pacífico, Produbanco, Banco Internacional y Banco Bolivariano

${pinkarrow} 🇺🇸 **United States**
Zelle, CashApp, Chime, Venmo, Bank Transfer

${pinkarrow} 🇵🇦 **Panamá**
Yappy y Banco General

${pinkarrow} 🇳🇮 **Nicaragua**
Banco LAFISE

${pinkarrow} 🇪🇺 **Europa**
Bizum, Transferencia IBAN

${pinkarrow} 🇻🇪 **Venezuela**
Pago Móvil

ıllıllı H͙A͙I͙D͙E͙N͙ S͙T͙O͙R͙E͙ ıllıllı`;

    await canal.send({ content: banner });

    const embed = new EmbedBuilder()
      .setColor(0xFF69B4)
      .setDescription(texto)
      .setFooter({ text: 'Haiden Store' });

    await canal.send({ embeds: [embed] });

    await message.reply('✅ Mensaje de métodos de pago enviado correctamente');
    return;
  }

  if (message.content === '!enviar-grupos' && message.member?.permissions.has(PermissionFlagsBits.Administrator)) {
    const canal = client.channels.cache.get('1470957026606846013');
    if (!canal) return message.reply('Canal no encontrado');

    const banner = 'https://cdn.discordapp.com/attachments/1471302813031071784/1484331238125867099/standard_12.gif?ex=6b1150f0&is=6b0fff70&hm=ecf2ffcd079f642b9ffa92fcc62de1a81ed804c46b84f7aa3b521816bbdd0430';

    const texto = `_ _   ✦     .     　⁺ 　 .     ✧     .     　⁺ 　 .     ⊹       .     　⁺ 　 .     ✦     .
⤷                              ★   ¡GRUPOS / GROUPS!

:pinkarrow:  **Grupos disponibles:**

**➜ [ＢＬＡ𝐂Ｋ ＣＡＴ＄ ＵＧC](https://www.roblox.com/communities/15119364/C#!/about)
➜ [ANIME UGC’S CREATOR](https://www.roblox.com/communities/35619576/ANIME-UGC-S-CREATOR#!/about)
➜ [Comunidad Celestial RBLX](https://www.roblox.com/communities/34564860/Comunidad-Celestial-RBLX#!/about)
➜ [Gorra Shop](https://www.roblox.com/communities/13080841/Gorra-Shop#!/about)
➜ [nxtrnd](https://www.roblox.com/communities/33422152/nxtrnd#!/about)
➜ [Random Island](https://www.roblox.com/communities/33332820/Random-Island#!/about)
➜ [One Ugc man](https://www.roblox.com/communities/35816914/One-Ugc-man#!/about)
➜ [Really..?!](https://www.roblox.com/communities/35826008/Really#!/about)
➜ [Anime ugccs](https://www.roblox.com/communities/578297005/Anime-ugccs#!/about)
➜ [#SeIfMade Ent](https://www.roblox.com/communities/33707960/SeIfMade-Ent#!/about)
➜ [drowsing](https://www.roblox.com/communities/35399081/drowsing#!/about)
➜ [AnimeFACTORY1](https://www.roblox.com/communities/809551446/AnimeFACTORY1#!/about)
➜ [UGC Bundle Shop](https://www.roblox.com/communities/567256399/UGC-Bundle-Shop#!/about)**
**➜ [Tactical-cool](https://www.roblox.com/communities/608833450/tactical-cool#!/about)**
**➜ [Spring days](https://www.roblox.com/communities/902301418/Spring-days#!/about)**

_ _   ✦     .     　⁺ 　 .     ✧     .     　⁺ 　 .     ⊹       .     　⁺ 　 .     ✦     
👉 Hacer click para que te lleve a los grupos`;

    await canal.send({ content: banner });

    const embed = new EmbedBuilder()
      .setColor(0xFF69B4)
      .setDescription(texto)
      .setFooter({ text: 'Haiden Store' });

    await canal.send({ embeds: [embed] });

    await message.reply('✅ Mensaje de grupos enviado correctamente');
    return;
  }

  if (message.channel.id === CLOSED_TICKETS_LOG_CHANNEL && message.author.bot && message.embeds.length) {
    const embed = message.embeds[0];
    if (embed.title && embed.title.toLowerCase().includes('ticket closed')) {
      let userId = null;
      const authorField = embed.fields?.find(f => f.name === 'Ticket Author');
      if (authorField) {
        const match = authorField.value.match(/<@!?(\d+)>/);
        if (match) userId = match[1];
      }
      if (!userId) return;

      const ticketName = embed.fields?.find(f => f.name === 'Ticket Name')?.value || 'ticket';

      const pedido = pedidosPendientes[ticketName] || {};
      const producto = pedido.producto || 'No especificado';
      const precio = pedido.precio || 'No especificado';
      const precioUSDT = pedido.precioUSDT || pedido.dinero || 0;
      const dinero = precioUSDT;
      const cantidad = pedido.cantidad || 0;

      if (!compradores[userId]) compradores[userId] = { robux: 0, dinero: 0, compras: 0 };
      compradores[userId].compras += 1;
      compradores[userId].dinero += dinero;
      if (producto.toLowerCase().includes('robux') || producto.toLowerCase().includes('pavos')) {
        compradores[userId].robux += cantidad;
      }
      saveCompras();

      await asignarRolComprador(message.guild, userId, compradores[userId].dinero);

      const data = compradores[userId];
      const next = getNextRole(data.dinero);
      const progressBar = createProgressBar(data.dinero, next?.min || 2000);
      const faltante = next ? `Faltan **${next.needed.toFixed(2)} USDT**` : 'Máximo rango alcanzado';

      const vouchChannel = client.channels.cache.get(VOUCH_CHANNEL_ID);
      if (vouchChannel) {
        const rol = getRolActual(data.dinero);
        const cantidadTexto = cantidad ? `${cantidad.toLocaleString()} ${producto.toLowerCase().includes('pavos') ? 'Pavos' : 'Robux'}` : 'N/A';

        const vouchEmbed = new EmbedBuilder()
          .setColor(0x00ff88)
          .setAuthor({ name: HEADER })
          .setTitle('🛒 ¡Nueva compra registrada!')
          .setDescription(`**<@${userId}>** ha realizado una compra en **Haiden Store**.`)
          .addFields(
            { name: '👤 Cliente', value: `<@${userId}>`, inline: true },
            { name: '🔖 Referencia', value: `\`${ticketName}\``, inline: true },
            { name: '📦 Compra', value: producto, inline: true },
            { name: '💎 Cantidad', value: cantidadTexto, inline: true },
            { name: '💵 Precio', value: `${precio}\n(${precioUSDT.toFixed(2)} USDT)`, inline: true },
            { name: '🏆 Rango', value: rol.nombre, inline: true },
            { name: '📊 Progreso', value: `${progressBar}\n${faltante}` }
          )
          .setFooter({ text: FOOTER })
          .setTimestamp();
        await vouchChannel.send({ embeds: [vouchEmbed] });
      }

      try {
        const user = await client.users.fetch(userId);
        await user.send({
          content: `✅ **Tu ticket ha sido cerrado**\n\nHola <@${userId}>, tu ticket en **Haiden Store** ha sido procesado.\n\n🔖 **Referencia:** \`${ticketName}\`\n📦 **Producto:** ${producto}\n💎 **Cantidad:** ${cantidad ? cantidad.toLocaleString() : 'N/A'}\n💵 **Precio:** ${precio} (${precioUSDT.toFixed(2)} USDT)\n📅 **Fecha de cierre:** ${new Date().toLocaleString('es-AR')}\n\nGracias por tu compra ❤️`
        });
      } catch (e) {}

      delete pedidosPendientes[ticketName];
      savePedidos();
    }
    return;
  }

  if (message.author.bot || !message.content.startsWith(PREFIX)) return;
  if (!message.channel.name.startsWith('ticket-')) return;

  const args = message.content.slice(PREFIX.length).trim().split(/ +/);
  const command = args.shift().toLowerCase();
  const userId = message.author.id;

  if (command === 'pagocon') {
    sesiones.set(userId, { paso: 'pais', usuarios: [] });
    const embed = new EmbedBuilder()
      .setColor(0x5865F2)
      .setAuthor({ name: HEADER })
      .setTitle(`${EMOJI_FELIZ} Selecciona tu país / método de pago`)
      .setDescription('Tocá el botón de tu país para continuar.')
      .setFooter({ text: FOOTER });
    await message.reply({ embeds: [embed], components: crearBotonesPaises() });
    return;
  }

  const sesion = sesiones.get(userId);
  if (!sesion) return;

  if (command === 'cantidad' && sesion.paso === 'cantidad') {
    const cant = parseInt(args[0]);
    if (!cant || cant < 1) return message.reply(`${EMOJI_RED} Escribí una cantidad válida.\nEjemplo: \`!cantidad (número)\``);
    sesion.cantidad = cant;

    if (sesion.producto === 'pavos') {
      await finalizarCompra(message.channel, userId, sesion);
      return;
    }

    if (sesion.producto === 'regalo') {
      sesion.paso = 'juego';
      await message.reply(`${EMOJI_VERI} Cantidad guardada.\n\nAhora escribí el nombre del juego:\n\`!juego (Nombre del juego)\``);
    } else {
      sesion.paso = 'usuario';
      await message.reply(`${EMOJI_VERI} Cantidad guardada.\n\nAhora escribí tu usuario de Roblox:\n\`!usuario (TuUsuario)\``);
    }
  }

  if (command === 'juego' && sesion.paso === 'juego') {
    const juego = args.join(' ');
    if (!juego) return message.reply(`${EMOJI_RED} Escribí el nombre del juego.\nEjemplo: \`!juego (Nombre del juego)\``);
    sesion.juego = juego;
    sesion.paso = 'usuario';
    await message.reply(`${EMOJI_VERI} Juego guardado.\n\nAhora escribí tu usuario de Roblox:\n\`!usuario (TuUsuario)\``);
  }

  if (command === 'usuario' && (sesion.paso === 'usuario' || sesion.paso === 'confirmar')) {
    const usuario = args[0];
    if (!usuario) return message.reply(`${EMOJI_RED} Escribí tu usuario.\nEjemplo: \`!usuario (TuUsuario)\``);

    const robloxData = await getRobloxUserData(usuario);
    if (!robloxData) return message.reply(`${EMOJI_RED} Usuario de Roblox no encontrado.`);

    if (!sesion.usuarios) sesion.usuarios = [];
    if (!sesion.usuarios.includes(robloxData.username)) sesion.usuarios.push(robloxData.username);

    const avatar = await getRobloxAvatar(robloxData.id);

    const embed = new EmbedBuilder()
      .setColor(0x00ff88)
      .setAuthor({ name: HEADER })
      .setThumbnail(avatar)
      .setDescription(
        `${EMOJI_VERI} **Usuario agregado**\n\n` +
        `**Username:** ${robloxData.username}\n` +
        `**Display Name:** ${robloxData.displayName}\n\n` +
        `**Usuarios en la lista:** ${sesion.usuarios.join(', ')}\n\n` +
        `Podés agregar más usuarios con \`!usuario (OtroUsuario)\`\n\n` +
        `Cuando termines, escribí:\n\`!precio automatico\``
      )
      .setFooter({ text: FOOTER });

    await message.reply({ embeds: [embed], components: crearBotonesUsuarios() });
    sesion.paso = 'confirmar';
    sesion.usuario = robloxData.username;
  }

  if ((command === 'precio' && args[0] === 'automatico') || command === 'precioautomatico') {
    if (sesion.paso === 'confirmar') {
      await finalizarCompra(message.channel, userId, sesion);
    }
  }
});

client.on('interactionCreate', async interaction => {
  if (interaction.isButton()) {
    const sesion = sesiones.get(interaction.user.id);
    if (!sesion) return interaction.reply({ content: 'Usá `!pagocon` primero.', ephemeral: true });

    try {
      if (interaction.customId.startsWith('pais_')) {
        const pais = interaction.customId.replace('pais_', '');
        sesion.pais = pais;
        sesion.paso = 'producto';
        await interaction.update({
          content: `${EMOJI_VERI} País seleccionado: **${PAISES[pais].nombre}**\n\n**Ahora elegí el producto:**`,
          components: crearBotonesProductos(),
          embeds: []
        });
      }

      if (interaction.customId.startsWith('prod_')) {
        const prod = interaction.customId.replace('prod_', '');
        sesion.producto = prod;
        const producto = PRODUCTOS[prod];

        if (producto.tipo === 'manual') {
          await interaction.update({
            content: `${EMOJI_VERI} Producto: **${producto.nombre}**\n\nGracias por la información. A continuación diganos:\n+ Nombre del ${prod === 'limiteds' ? 'Limited' : 'producto'}\n\nEl staff usará \`/vouch\` para registrar la compra.`,
            components: []
          });
          sesiones.delete(interaction.user.id);
          return;
        }

        sesion.paso = 'cantidad';
        const cantidadBtn = new ActionRowBuilder().addComponents(
          new ButtonBuilder().setCustomId('open_cantidad_modal').setLabel('Escribir cantidad').setStyle(ButtonStyle.Primary).setEmoji('✏️')
        );
        await interaction.update({
          content: `${EMOJI_VERI} Producto: **${producto.nombre}**\n\nTocá el botón para escribir la cantidad o usá \`!cantidad (número)\``,
          components: [cantidadBtn]
        });
      }
    } catch (e) {
      console.log('Error en botón:', e);
    }
    return;
  }

  if (!interaction.isChatInputCommand()) return;

  
  // --- Manejo de botones de usuarios y Modal ---
  
  if (interaction.isButton() && interaction.customId === 'open_cantidad_modal') {
    const sesion = sesiones.get(interaction.user.id);
    if (!sesion || sesion.paso !== 'cantidad') {
      return interaction.reply({ content: 'Primero elegí un producto.', ephemeral: true });
    }
    const modal = new ModalBuilder()
      .setCustomId('modal_cantidad')
      .setTitle('Cantidad de Robux / Pavos');

    const input = new TextInputBuilder()
      .setCustomId('cantidad_input')
      .setLabel('Cantidad')
      .setStyle(TextInputStyle.Short)
      .setPlaceholder('1000')
      .setRequired(true);

    modal.addComponents(new ActionRowBuilder().addComponents(input));
    await interaction.showModal(modal);
    return;
  }

  if (interaction.isButton() && interaction.customId.startsWith('user_')) {
    const sesion = sesiones.get(interaction.user.id);
    if (!sesion) return interaction.reply({ content: 'Usá `!pagocon` primero.', ephemeral: true });

    // Responder inmediatamente para evitar timeout
    try { await interaction.deferUpdate(); } catch {}

    if (interaction.customId === 'user_add') {
      const modal = new ModalBuilder()
        .setCustomId('modal_add_user')
        .setTitle('Elija el user que desea en su pedido');

      const input = new TextInputBuilder()
        .setCustomId('username_input')
        .setLabel('Usuario de Roblox')
        .setStyle(TextInputStyle.Short)
        .setPlaceholder('pepeelpollo')
        .setRequired(true);

      modal.addComponents(new ActionRowBuilder().addComponents(input));
      await interaction.showModal(modal);
      return;
    }

    if (interaction.customId === 'user_add_multi') {
      const modal = new ModalBuilder()
        .setCustomId('modal_add_multi')
        .setTitle('Agregar varios usuarios');

      const input = new TextInputBuilder()
        .setCustomId('usernames_input')
        .setLabel('Usuarios separados por espacio o coma')
        .setStyle(TextInputStyle.Paragraph)
        .setPlaceholder('usuario1 usuario2 usuario3')
        .setRequired(true);

      modal.addComponents(new ActionRowBuilder().addComponents(input));
      await interaction.showModal(modal);
      return;
    }

    if (interaction.customId === 'user_remove') {
      if (!sesion.usuarios || sesion.usuarios.length === 0) {
        return interaction.reply({ content: 'No hay usuarios para quitar.', ephemeral: true });
      }
      const removed = sesion.usuarios.pop();
      await interaction.reply({ content: `✅ Se eliminó el último usuario: **${removed}**\nLista actual: ${sesion.usuarios.join(', ') || 'vacía'}`, ephemeral: true });
      return;
    }
  }

  if (interaction.isModalSubmit()) {
    const sesion = sesiones.get(interaction.user.id);
    if (!sesion) return interaction.reply({ content: 'Sesión no encontrada.', ephemeral: true });

    if (interaction.customId === 'modal_cantidad') {
      const cant = parseInt(interaction.fields.getTextInputValue('cantidad_input').trim());
      if (!cant || cant < 1) {
        return interaction.reply({ content: '❌ Cantidad inválida.', ephemeral: true });
      }
      sesion.cantidad = cant;
      if (sesion.producto === 'pavos') {
        await finalizarCompra(interaction.channel, interaction.user.id, sesion);
        await interaction.reply({ content: '✅ Cantidad guardada. Finalizando compra...', ephemeral: true });
        return;
      }
      if (sesion.producto === 'regalo') {
        sesion.paso = 'juego';
        await interaction.reply({ content: `✅ Cantidad: **${cant}**\n\nAhora escribí el juego:\n\`!juego (NombreDelJuego)\``, ephemeral: true });
        return;
      }
      sesion.paso = 'usuario';
      await interaction.reply({ content: `✅ Cantidad: **${cant}**\n\nAhora escribí tu usuario de Roblox:\n\`!usuario (TuUsuario)\``, ephemeral: true });
      return;
    }

    if (interaction.customId === 'modal_add_user') {
      const username = interaction.fields.getTextInputValue('username_input').trim();
      const robloxData = await getRobloxUserData(username);
      if (!robloxData) return interaction.reply({ content: '❌ Usuario de Roblox no encontrado.', ephemeral: true });

      if (!sesion.usuarios) sesion.usuarios = [];
      if (!sesion.usuarios.includes(robloxData.username)) sesion.usuarios.push(robloxData.username);

      await interaction.reply({ content: `✅ Usuario agregado: **${robloxData.username}**\nLista: ${sesion.usuarios.join(', ')}`, ephemeral: true });
      return;
    }

    if (interaction.customId === 'modal_add_multi') {
      const text = interaction.fields.getTextInputValue('usernames_input');
      const usernames = text.split(/[\s,]+/).filter(Boolean);
      if (!sesion.usuarios) sesion.usuarios = [];
      let added = [];
      for (const u of usernames) {
        const data = await getRobloxUserData(u);
        if (data && !sesion.usuarios.includes(data.username)) {
          sesion.usuarios.push(data.username);
          added.push(data.username);
        }
      }
      await interaction.reply({ content: `✅ Agregados: ${added.join(', ') || 'ninguno'}\nLista actual: ${sesion.usuarios.join(', ')}`, ephemeral: true });
      return;
    }
  }

  if (interaction.commandName === 'verificar') {
    await interaction.deferReply();
    const username = interaction.options.getString('usuario');
    const userId = await getRobloxUserId(username);
    if (!userId) return interaction.editReply('❌ Usuario no encontrado.');
    const avatar = await getRobloxAvatar(userId);

    let elegibles = 0, espera = 0, noUnido = 0;
    let txtE = '', txtEs = '', txtN = '';

    for (const g of GROUPS) {
      const m = await getMembership(g.id, userId);
      if (!m) {
        noUnido++;
        txtN += `${EMOJI_RED} ${EMOJI_ROBLOX} [${g.name}](${g.url})\n└ No pertenece al grupo\n\n`;
      } else if (m.days >= g.requiredDays) {
        elegibles++;
        txtE += `${EMOJI_VERI} ${EMOJI_ROBLOX} [${g.name}](${g.url})\n└ Cumple ${m.days}/15 días\n\n`;
      } else {
        espera++;
        txtEs += `${EMOJI_ORANGE} ${EMOJI_ROBLOX} [${g.name}](${g.url})\n└ Lleva ${m.days}/15 días\n\n`;
      }
    }

    let desc = `# ${EMOJI_FELIZ} Verificación de ${username}\n`;
    desc += `**RESUMEN DE VERIFICACIÓN**\n`;
    desc += `${EMOJI_VERI} ${elegibles} elegibles  ${EMOJI_ORANGE} ${espera} en espera  ${EMOJI_RED} ${noUnido} sin unirse\n`;
    desc += `${GROUPS.length} grupos configurados\n\n`;

    if (elegibles) desc += `**GRUPOS ELEGIBLES (${elegibles})**\n${txtE}`;
    if (espera) desc += `**EN ESPERA (${espera})**\n${txtEs}`;
    if (noUnido) desc += `**SIN UNIRSE (${noUnido})**\n${txtN}`;

    const embed = new EmbedBuilder()
      .setColor(0x5865F2)
      .setAuthor({ name: HEADER })
      .setThumbnail(avatar)
      .setDescription(desc.slice(0, 4096))
      .setFooter({ text: FOOTER });

    await interaction.editReply({ embeds: [embed] });
  }

  if (interaction.commandName === 'vouch') {
    await interaction.deferReply({ ephemeral: true });

    const discordUser = interaction.options.getUser('discord');
    const compra = interaction.options.getString('compra');
    const precio = interaction.options.getString('precio');
    const referencia = interaction.options.getString('referencia') || 'Manual';

    const userId = discordUser.id;
    let precioUSDT = parseFloat(precio.replace(/[^\d.]/g, '')) || 0;

    if (!compradores[userId]) compradores[userId] = { robux: 0, dinero: 0, compras: 0 };
    compradores[userId].dinero += precioUSDT;
    compradores[userId].compras += 1;
    saveCompras();
    await asignarRolComprador(interaction.guild, userId, compradores[userId].dinero);

    const data = compradores[userId];
    const next = getNextRole(data.dinero);
    const progressBar = createProgressBar(data.dinero, next?.min || 2000);
    const faltante = next ? `Faltan **${next.needed.toFixed(2)} USDT**` : 'Máximo rango';

    const ch = client.channels.cache.get(VOUCH_CHANNEL_ID);
    if (ch) {
      const embed = new EmbedBuilder()
        .setColor(0x00ff88)
        .setAuthor({ name: HEADER })
        .setTitle('🛒 ¡Nueva compra registrada!')
        .setDescription(`**<@${userId}>** ha realizado una compra en **Haiden Store**.`)
        .addFields(
          { name: '👤 Cliente', value: `<@${userId}>`, inline: true },
          { name: '🔖 Referencia', value: `\`${referencia}\``, inline: true },
          { name: '📦 Compra', value: compra, inline: true },
          { name: '💵 Precio', value: `${precio}\n(${precioUSDT.toFixed(2)} USDT)`, inline: true },
          { name: '📊 Progreso', value: `${progressBar}\n${faltante}` }
        )
        .setFooter({ text: FOOTER })
        .setTimestamp();
      await ch.send({ embeds: [embed] });
    }

    try {
      await discordUser.send({
        content: `✅ **Compra registrada**\n\nHola <@${userId}>, se ha registrado tu compra en **Haiden Store**.\n\n📦 **Producto:** ${compra}\n💵 **Precio:** ${precio} (${precioUSDT.toFixed(2)} USDT)\n🔖 **Referencia:** \`${referencia}\`\n\nGracias por tu compra ❤️`
      });
    } catch (e) {}

    await interaction.editReply('✅ Vouch publicado correctamente');
  }

  if (interaction.commandName === 'top') {
    const sorted = Object.entries(compradores).sort((a, b) => b[1].robux - a[1].robux).slice(0, 10);
    if (!sorted.length) return interaction.reply('No hay datos.');
    let desc = '# 🏆 Los compradores más destacados\n\n';
    sorted.forEach(([id, d], i) => {
      const rol = getRolActual(d.dinero);
      desc += `**#${i + 1}** <@${id}>\n${EMOJI_ROBUX} ${d.robux.toLocaleString()} Robux • $${d.dinero.toFixed(2)} USD  ${d.compras} compra(s)\n🏆 ${rol.nombre}\n━━━━━━━━━━━━━━━━━━━━\n`;
    });
    const embed = new EmbedBuilder().setColor(0xFFD700).setAuthor({ name: HEADER }).setDescription(desc).setFooter({ text: FOOTER });
    await interaction.reply({ embeds: [embed] });
  }

  if (interaction.commandName === 'perfil') {
    const user = interaction.options.getUser('usuario') || interaction.user;
    const data = compradores[user.id] || { robux: 0, dinero: 0, compras: 0 };
    const rol = getRolActual(data.dinero);
    const next = getNextRole(data.dinero);
    const progressBar = createProgressBar(data.dinero, next?.min || 2000);
    const faltante = next ? `Faltan **${next.needed.toFixed(2)} USDT**` : 'Máximo rango';

    let rolActual = rol.nombre;
    try {
      const member = await interaction.guild.members.fetch(user.id);
      const role = interaction.guild.roles.cache.get(rol.id);
      if (role) rolActual = role.name;
    } catch (e) {}

    const embed = new EmbedBuilder()
      .setColor(0x5865F2)
      .setAuthor({ name: HEADER })
      .setThumbnail(user.displayAvatarURL({ size: 256 }))
      .setDescription(
        `# ${EMOJI_FELIZ} 𝐏𝐞𝐫𝐟𝐢𝐥 𝐝𝐞: ${user.username}\n\n` +
        `${EMOJI_STAR} **𝐑𝐀𝐍𝐆𝐎**\n${rolActual}\n\n` +
        `${EMOJI_ROBUX} **𝐑𝐎𝐁𝐔𝐗 𝐂𝐎𝐌𝐏𝐑𝐀𝐃𝐎𝐒**\n${data.robux.toLocaleString()}\n\n` +
        `${EMOJI_MONEY} **𝐃𝐈𝐍𝐄𝐑𝐎 𝐆𝐀𝐒𝐓𝐀𝐃𝐎**\n$${data.dinero.toFixed(2)}\n\n` +
        `${EMOJI_BAGS} **𝐂𝐎𝐌𝐏𝐑𝐀𝐒**\n${data.compras}\n\n` +
        `📊 **Progreso:**\n${progressBar}\n${faltante}`
      )
      .setFooter({ text: FOOTER });

    await interaction.reply({ embeds: [embed] });
  }

  if (interaction.commandName === 'precio') {
    await interaction.deferReply();
    const tipo = interaction.options.getString('tipo');
    const metodo = interaction.options.getString('metodo');
    const cantidad = interaction.options.getNumber('cantidad');
    const pais = interaction.options.getString('pais');
    const result = await calcularPrecio(pais, cantidad, metodo, tipo);
    if (!result) return interaction.editReply('❌ Error al calcular.');

    const p = PAISES[pais];
    const m = METODOS_ROBUX[metodo];

    let desc = `### ${p.flag} ${p.nombre}\n\n`;

    if (tipo === 'producto_a_dinero') {
      desc += `${EMOJI_ROBUX} **Cantidad:**\n\`${cantidad.toLocaleString()} ${metodo === 'pavos' ? 'Pavos' : 'Robux'}\`\n\n`;
      desc += `**Método:** ${m.nombre}\n\n`;
      desc += `💰 **Precio total:**\n# \`${result.precioLocal.toLocaleString(undefined, { maximumFractionDigits: 2 })} ${result.moneda}\`\n`;
      desc += `Equivalente: \`${result.precioUSDT.toFixed(2)} USDT\`\n\n`;
    } else {
      desc += `💰 **Dinero:**\n\`${cantidad.toLocaleString(undefined, { maximumFractionDigits: 2 })} ${result.moneda}\`\n\n`;
      desc += `**Método:** ${m.nombre}\n\n`;
      desc += `${EMOJI_ROBUX} **Podés comprar:**\n# \`${result.productoCantidad.toLocaleString()} ${metodo === 'pavos' ? 'Pavos' : 'Robux'}\`\n\n`;
    }

    desc += `━━━━━━━━━━━━━━━━━━━━\n\n🛍️ **Haiden Store**\n_Cotización automática_`;

    const embed = new EmbedBuilder()
      .setColor(0x00ff88)
      .setAuthor({ name: HEADER })
      .setDescription(desc)
      .setFooter({ text: FOOTER });

    await interaction.editReply({ embeds: [embed] });
  }
});

const app = express();
const PORT = process.env.PORT || 3000;
app.get('/', (req, res) => res.send('Bot online'));
app.listen(PORT, () => console.log(`Web server on port ${PORT}`));

client.login(process.env.DISCORD_TOKEN);
