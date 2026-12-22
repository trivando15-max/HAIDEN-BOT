const { Client, GatewayIntentBits, EmbedBuilder, SlashCommandBuilder, REST, Routes, PermissionFlagsBits, ActionRowBuilder, ButtonBuilder, ButtonStyle, ModalBuilder, TextInputBuilder, TextInputStyle } = require('discord.js');
const axios = require('axios');
const { createClient } = require('@supabase/supabase-js');
const ws = require('ws');
const fs = require('fs');
const express = require('express');
require('dotenv').config();

const supabase = createClient(
  'https://suefsfkhqjimxfbasbco.supabase.co',
  'sb_publishable_pWaGMj8yUrYWsM9ZAp0HIA_WwYlw7Aq'
, { realtime: { transport: ws } });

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
const EMOJI_ORANGE = '<:reloj:1583487400070619156>';
const EMOJI_ROBLOX = '<:Roblox:1518984627593805986>';
const EMOJI_ROBUX = '<:robux:1476751095991632017>';
const EMOJI_STAR = '<:star:1477863237252022493>';
const EMOJI_FELIZ = '<a:feliz:1502438386286329886>';
const EMOJI_MONEY = '💸';
const EMOJI_BAGS = '🛍️';
const EMOJI_FIRE = '<a:bluefire:1472319351335030998>';

const HEADER = '✵•.¸,✵°✵.｡.✰ ℍ𝕒𝕚𝕕𝕖𝕟 𝕊𝕥𝕠𝕣𝕖 🌙 ✰.｡.✵°✵,¸.•✵´';
const FOOTER = 'ʜᴀɪᴅᴇɴ ꜱᴛᴏʀᴇ 🌙';


const PAY_METHODS = {
  colombia: ['Nequi'],
  peru: ['Yape', 'BCP', 'Plin'],
  argentina: null, // all
  venezuela: ['PagoMovil'],
  nicaragua: ['BancoLAFISE'],
  panama: ['Yappy'],
  ecuador: ['BancoGuayaquil'],
  chile: ['BancoFalabella', 'BancoEstado'],
  uruguay: ['Prex']
};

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
  uruguay:         { nombre: 'Uruguay',             flag: '🇺🇾', moneda: 'UYU',  fiat: 'UYU', datos: 'Prex' },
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

async function loadCompras() {
  const { data, error } = await supabase.from('compradores').select('*');
  if (error) console.error('Supabase load error:', error);
  const obj = {};
  (data || []).forEach(row => { obj[row.discord_id] = { robux: row.robux || 0, dinero: row.dinero || 0, compras: row.compras || 0 }; });

  if (Object.keys(obj).length === 0 && fs.existsSync(COMPRAS_FILE)) {
    try {
      const local = JSON.parse(fs.readFileSync(COMPRAS_FILE, 'utf8'));
      if (Object.keys(local).length > 0) {
        console.log('Migrando compras.json a Supabase...');
        const rows = Object.entries(local).map(([id, d]) => ({
          discord_id: id, robux: d.robux || 0, dinero: d.dinero || 0, compras: d.compras || 0
        }));
        const { error: upErr } = await supabase.from('compradores').upsert(rows, { onConflict: 'discord_id' });
        if (!upErr) {
          console.log('Migración OK, ' + rows.length + ' registros.');
          return local;
        } else console.error('Migration upsert error:', upErr);
      }
    } catch (e) { console.error('Migration error:', e); }
  }
  return obj;
}

async function saveCompraLog(clienteId, compra, cantidad, precio, referencia, usdt) {
  const { error } = await supabase.from('compras_log').insert({
    discord_id: clienteId,
    compra: compra,
    cantidad: cantidad,
    precio_original: precio,
    precio_usdt: usdt || 0,
    referencia: referencia,
    created_at: new Date().toISOString()
  });
  if (error) console.error('Log save error:', error);
}
async function saveCompras() {
  const rows = Object.entries(compradores).map(([id, d]) => ({ discord_id: id, robux: d.robux, dinero: d.dinero, compras: d.compras }));
  const { error } = await supabase.from('compradores').upsert(rows, { onConflict: 'discord_id' });
  if (error) console.error('Supabase save error:', error);
}
let compradores = {};
(async () => { compradores = await loadCompras(); })();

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

async function getBinanceP2PPrice(fiat, payTypes = null) {
  try {
    const body = {
      fiat,
      page: 1,
      rows: 20,
      tradeType: 'BUY',
      asset: 'USDT',
      payTypes: payTypes || [],
      publisherType: null
    };
    const res = await axios.post('https://p2p.binance.com/bapi/c2c/v2/friendly/c2c/adv/search', body, {
      headers: { 'Content-Type': 'application/json' },
      timeout: 10000
    });
    const ads = res.data?.data || [];
    // Filter out ads that require verification
    const valid = ads.filter(ad => {
      const adv = ad.adv || {};
      const advr = ad.advertiser || {};
      // Skip if verification required or user is not verified merchant when we want no verification
      if (advr.userType === 'user' && advr.monthOrderCount < 5) return false;
      return true;
    });
    if (!valid.length) return null;
    // Take middle of the list (not cheapest, not most expensive)
    const mid = Math.floor(valid.length / 2);
    const price = parseFloat(valid[mid]?.adv?.price || 0);
    return price ? price * 1.016 : null;
  } catch (e) {
    console.log('Binance P2P error:', e.message);
    return null;
  }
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
  
  // For grupo, determine the correct rate based on quantity
  let precioBase;
  if (producto === 'grupo') {
    if (tipo === 'producto_a_dinero') {
      precioBase = cantidad >= 30000 ? 6 : 6.5;
    } else {
      // dinero_a_producto: estimate with 6.5, then adjust if resulting robux >= 30k
      let estimadoUSDT = cantidad;
      if (pais.fiat) {
        const tasaEst = await getBinanceP2PPrice(pais.fiat, PAY_METHODS[paisKey]).catch(() => null);
        if (tasaEst) estimadoUSDT = cantidad / tasaEst;
      } else if (pais.moneda === 'EUR') {
        estimadoUSDT = cantidad / 0.93;
      }
      const robuxEstimado = (estimadoUSDT / 6.5) * 1000;
      precioBase = robuxEstimado >= 30000 ? 6 : 6.5;
    }
  } else {
    precioBase = getPrecioBase(producto, cantidad);
  }
  if (!precioBase) return null;

  let totalUSDT = 0;
  let precioLocal = 0;
  let moneda = pais.moneda;
  let productoCantidad = cantidad;

  if (tipo === 'producto_a_dinero') {
    totalUSDT = (cantidad / 1000) * precioBase;

    if (paisKey === 'panama' || paisKey === 'ecuador' || paisKey === 'uruguay') {
      totalUSDT *= 1.08;
    } else if (paisKey === 'venezuela') {
      totalUSDT *= 1.08;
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
      const tasa = await getBinanceP2PPrice(pais.fiat, PAY_METHODS[paisKey]);
      if (tasa) precioLocal = totalUSDT * tasa;
    } else if (pais.moneda === 'EUR') {
      precioLocal = totalUSDT * 0.93;
    }
  } else {
    let dineroUSDT = cantidad;
    if (pais.fiat) {
      const tasa = await getBinanceP2PPrice(pais.fiat, PAY_METHODS[paisKey]);
      if (tasa) dineroUSDT = cantidad / tasa;
    } else if (pais.moneda === 'EUR') {
      dineroUSDT = cantidad / 0.93;
    }

    if (paisKey === 'panama' || paisKey === 'ecuador' || paisKey === 'uruguay') {
      dineroUSDT /= 1.08;
    } else if (paisKey === 'venezuela') {
      dineroUSDT /= 1.08;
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

  const total = tipo === 'producto_a_dinero' ? precioLocal : productoCantidad;
  // Tarifa siempre en moneda local por cada 1000 robux
  let tarifa;
  if (tipo === 'producto_a_dinero') {
    tarifa = cantidad > 0 ? (precioLocal / (cantidad / 1000)) : precioBase;
  } else {
    // dinero_a_producto: calcular tarifa local real
    if (productoCantidad > 0) {
      tarifa = (precioLocal / (productoCantidad / 1000));
    } else {
      tarifa = precioBase;
    }
  }
  return { precioLocal, moneda, precioUSDT: totalUSDT, productoCantidad, total, tarifa };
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
  // For Regalo, calculate total from user-product assignments
  if (sesion.producto === 'regalo') {
    let total = 0;
    if (sesion.userProducts) {
      for (const [user, prods] of Object.entries(sesion.userProducts)) {
        for (const p of prods) {
          const m = p.match(/\((\d+)\)/);
          if (m) total += parseInt(m[1]);
        }
      }
    }
    sesion.cantidad = total;
    if (!sesion.cantidad) sesion.cantidad = 0;
  }
  const precio = await calcularPrecio(sesion.pais, sesion.cantidad || 0, sesion.producto);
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
    (sesion.juegos?.length ? `Juegos:\n${sesion.juegos.map(j => `• ${j}`).join('\n')}\n` : '') +
    (sesion.productos?.length ? `Productos:\n${sesion.productos.map(p => `• ${p}`).join('\n')}\n` : '') +
    (sesion.usuarios?.length ? `${sesion.producto === 'pavos' ? 'Usuarios Fortnite' : 'Usuarios Roblox'}:\n${sesion.usuarios.map(u => {
      const prods = sesion.userProducts?.[u];
      const cant = sesion.cantidades?.[u];
      if (prods?.length) return `• ${u} (${prods.join(', ')})`;
      if (cant) return `• ${u} (${cant.toLocaleString()})`;
      return `• ${u}`;
    }).join('\n')}\n` : '') +
    `Producto: ${producto.nombre}\n` +
    `Cantidad: ${sesion.cantidad.toLocaleString()} ${sesion.producto === 'pavos' ? 'Pavos' : 'Robux'}\n` +
    `Precio base: ${getPrecioBase(sesion.producto, sesion.cantidad)} USDT / 1.000\n` +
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
      .setName('vouchauto')
      .setDescription('Crea vouch automático desde el resumen del ticket')
      .setDefaultMemberPermissions(PermissionFlagsBits.Administrator),
    new SlashCommandBuilder()
      .setName('vouchmanual')
      .setDescription('Publica un vouch manual')
      .setDefaultMemberPermissions(PermissionFlagsBits.Administrator)
      .addUserOption(o => o.setName('discord').setDescription('Usuario de Discord del cliente').setRequired(true))
      .addStringOption(o => o.setName('compra').setDescription('Producto comprado').setRequired(true))
      .addStringOption(o => o.setName('precio').setDescription('Precio pagado').setRequired(true))
      .addNumberOption(o => o.setName('cantidad').setDescription('Cantidad de Robux').setRequired(true))
      .addStringOption(o => o.setName('referencia').setDescription('Referencia o ticket').setRequired(false)),
    new SlashCommandBuilder().setName('top').setDescription('Top compradores'),
    new SlashCommandBuilder().setName('juegos').setDescription('Lista de juegos para regalo'),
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

  if (message.content === '!juegos' || message.content === '/juegos') {
    const embed = new EmbedBuilder()
      .setColor(0x5865F2)
      .setAuthor({ name: HEADER })
      .setTitle('🎮 Juegos populares para Regalo')
      .setDescription(
        
        'Ink Game — Mismo servidor\n' +
        'Blade Ball — Mismo servidor\n' +
        'Dress to Impress — Mismo servidor\n' +
        'Blox Fruits — Entrega global\n' +
        'Rivals — Mismo servidor\n' +
        'Baddies — Mismo servidor\n' +
        'Da Hood — Mismo servidor\n' +
        'Roba un Huevo — Mismo servidor\n' +
        'Steal a Brainrot — Mismo servidor\n' +
        '99 Nights in the Forest — Mismo servidor\n' +
        'Brookhaven — Entrega global\n' +
        'Adopt Me! — Mismo servidor\n' +
        'Pet Simulator 99 — Mismo servidor\n' +
        'Jailbreak — Mismo servidor\n' +
        'Arsenal — Mismo servidor\n' +
        'BedWars — Mismo servidor\n' +
        'Doors — Mismo servidor\n' +
        'Murder Mystery 2 — Mismo servidor\n' +
        'Piggy — Mismo servidor\n' +
        'Bee Swarm Simulator — Mismo servidor\n' +
        'King Legacy — Mismo servidor\n' +
        'Anime Adventures — Mismo servidor\n' +
        'All Star Tower Defense — Mismo servidor\n' +
        'Strongest Battlegrounds — Mismo servidor\n' +
        'Grow a Garden — Mismo servidor\n' +
        'Royale High — Mismo servidor\n' +
        'Welcome to Bloxburg — Mismo servidor\n' +
        'Pls Donate — Entrega global\n' +
        'Theme Park Tycoon 2 — Mismo servidor\n' +
        'Murder Mystery 2 — Mismo servidor'
      )
      .setFooter({ text: FOOTER });
    return message.reply({ embeds: [embed] });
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
    if (false && embed.title && embed.title.toLowerCase().includes('ticket closed')) {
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
      await saveCompras();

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
      sesion.paso = prod === 'regalo' ? 'juego' : 'usuario';
      await message.reply(`${EMOJI_VERI} Cantidad guardada.\n\nAhora escribí tu usuario de Roblox:\n\`!usuario (TuUsuario)\``);
    }
  }

  if (command === 'juego' && sesion.paso === 'juego') {
    const juego = args.join(' ');
    if (!juego) return message.reply(`${EMOJI_RED} Escribí el nombre del juego.\nEjemplo: \`!juego (Nombre del juego)\``);
    sesion.juego = juego;
    sesion.paso = prod === 'regalo' ? 'juego' : 'usuario';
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


async function crearEmbedPrecio(paisKey, cantidad, tipo, metodo = 'grupo') {
  const pais = PAISES[paisKey];
  if (!pais) return null;
  const dir = tipo === 'dinero_a_producto' ? 'dinero_a_producto' : 'producto_a_dinero';
  const resultado = await calcularPrecio(paisKey, cantidad, metodo, dir);
  if (!resultado) return null;
  const base = getPrecioBase(metodo, cantidad);
  const metodoNombre = METODOS_ROBUX[metodo]?.nombre || metodo;
  const unidad = metodo === 'pavos' ? 'Pavos' : 'Robux';
  const embed = new EmbedBuilder()
    .setColor(0x00ff88)
    .setAuthor({ name: HEADER })
    .setDescription(
      '# ' + pais.flag + ' ' + pais.nombre + '\n' +
      '**Método:** ' + metodoNombre + '\n' +
      '**Precio base:** `' + base + ' USDT / 1.000`\n\n' +
      (dir === 'producto_a_dinero' 
        ? '**Cantidad:**\n`' + cantidad.toLocaleString() + ' ' + unidad + '`\n\n**Precio total:**\n# `' + resultado.total.toFixed(2) + ' ' + pais.moneda + '`\n\n'
        : '**Dinero:**\n`' + cantidad.toLocaleString() + ' ' + pais.moneda + '`\n\n**' + unidad + ' que podés recibir:**\n# `' + resultado.productoCantidad.toLocaleString() + ' ' + unidad + '`\n\n'
      ) +
      '**Tarifa:** `' + resultado.tarifa.toFixed(2) + ' ' + pais.moneda + ' / 1.000 ' + unidad + '`\n\n' +
      '━━━━━━━━━━━━━━━━━━━━\n' +
      '**Haiden Store**\n_Cotización automática_'
    )
    .setFooter({ text: FOOTER });
  return embed;
}
client.on('interactionCreate', async interaction => {
  try {
    if (interaction.isButton()) {
      console.log('BUTTON CLICKED:', interaction.customId, 'by', interaction.user.id);
      const sesion = sesiones.get(interaction.user.id);

      
      if (interaction.customId === 'open_juego_modal') {
        const modal = new ModalBuilder()
          .setCustomId('modal_juego')
          .setTitle('Nombre del juego');
        const input = new TextInputBuilder()
          .setCustomId('juego_input')
          .setLabel('Juego de Roblox')
          .setStyle(TextInputStyle.Short)
          .setPlaceholder('Ej: Ink Game, Blox Fruits...')
          .setRequired(true);
        modal.addComponents(new ActionRowBuilder().addComponents(input));
        return await interaction.showModal(modal);
      }

      if (interaction.customId === 'open_gamepass_modal') {
        const sesion = sesiones.get(interaction.user.id);
        if (sesion?.producto === 'regalo') {
          const modal = new ModalBuilder().setCustomId('modal_regalo').setTitle('Producto + Juego');
          const prodInput = new TextInputBuilder()
            .setCustomId('producto_input')
            .setLabel('Producto con precio')
            .setStyle(TextInputStyle.Short)
            .setPlaceholder('Fruta Dragon (5000)')
            .setRequired(true);
          const gameInput = new TextInputBuilder()
            .setCustomId('juego_input')
            .setLabel('Juego de origen')
            .setStyle(TextInputStyle.Short)
            .setPlaceholder('Blox Fruits')
            .setRequired(true);
          modal.addComponents(new ActionRowBuilder().addComponents(prodInput));
          modal.addComponents(new ActionRowBuilder().addComponents(gameInput));
          return await interaction.showModal(modal);
        }
        const modal = new ModalBuilder().setCustomId('modal_gamepass').setTitle('Gamepass / Producto');
        const input = new TextInputBuilder()
          .setCustomId('gamepass_input')
          .setLabel('Nombre y precio (ej: VIP Pass - 400)')
          .setStyle(TextInputStyle.Short)
          .setRequired(true);
        modal.addComponents(new ActionRowBuilder().addComponents(input));
        return await interaction.showModal(modal);
      }

      if (interaction.customId === 'open_cantidad_modal') {
        const modal = new ModalBuilder()
          .setCustomId('modal_cantidad')
          .setTitle('Cantidad');
        const input = new TextInputBuilder()
          .setCustomId('cantidad_input')
          .setLabel('Cantidad de Robux / Pavos')
          .setStyle(TextInputStyle.Short)
          .setPlaceholder('1000')
          .setRequired(true);
        modal.addComponents(new ActionRowBuilder().addComponents(input));
        return await interaction.showModal(modal);
      }

      if (interaction.customId === 'continuar_pedido') {
        if (!sesion?.usuarios?.length) return interaction.reply({ content: 'Agregá un usuario primero.', ephemeral: true });
        try {
          await finalizarCompra(interaction.channel, interaction.user.id, sesion);
          return interaction.reply({ content: '✅ Pedido listo. Revisá el resumen en el canal.', ephemeral: true });
        } catch (err) {
          console.error('Error en continuar_pedido:', err);
          return interaction.reply({ content: 'Error al finalizar el pedido. Revisá que el producto tenga un número de Robux (ej: Fruta Dragon (400)).', ephemeral: true });
        }
      }

      if (interaction.customId === 'eliminar_juego') {
          console.log('eliminar_juego clicked');
          try {
            if (!sesion) return interaction.reply({ content: 'No hay sesión activa.', ephemeral: true });
            if (sesion.juegos && sesion.juegos.length) sesion.juegos.pop();
            const row = new ActionRowBuilder().addComponents(
              new ButtonBuilder().setCustomId('open_juego_modal').setLabel('Agregar otro juego').setStyle(ButtonStyle.Primary).setEmoji('🎮'),
              new ButtonBuilder().setCustomId('eliminar_juego').setLabel('Eliminar último').setStyle(ButtonStyle.Danger),
              new ButtonBuilder().setCustomId('open_gamepass_modal').setLabel('Continuar a productos').setStyle(ButtonStyle.Success).setEmoji('💎')
            );
            await interaction.reply({
              content: `Juegos actuales:\n${(sesion.juegos||[]).map(j => `• ${j}`).join('\n') || 'Ninguno'}`,
              components: [row],
              ephemeral: true
            });
          } catch (e) {
            console.error('eliminar_juego error:', e);
            if (!interaction.replied && !interaction.deferred) await interaction.reply({ content: 'Listo.', ephemeral: true }).catch(()=>{});
          }
          return;
        }

if (interaction.customId === 'eliminar_producto') {
          console.log('eliminar_producto clicked');
          try {
            if (!sesion) return interaction.reply({ content: 'No hay sesión activa.', ephemeral: true });
            if (sesion.productos && sesion.productos.length) sesion.productos.pop();
            const moreRow = new ActionRowBuilder().addComponents(
              new ButtonBuilder().setCustomId('open_gamepass_modal').setLabel('Agregar otro producto').setStyle(ButtonStyle.Primary).setEmoji('💎'),
              new ButtonBuilder().setCustomId('eliminar_producto').setLabel('Eliminar último').setStyle(ButtonStyle.Danger),
              new ButtonBuilder().setCustomId('continuar_a_usuarios').setLabel('Continuar a usuarios').setStyle(ButtonStyle.Success)
            );
            await interaction.reply({
              content: `Productos actuales:\n${(sesion.productos||[]).map(p => `• ${p}`).join('\n') || 'Ninguno'}`,
              components: [moreRow],
              ephemeral: true
            });
          } catch (e) {
            console.error('eliminar_producto error:', e);
            if (!interaction.replied && !interaction.deferred) await interaction.reply({ content: 'Listo.', ephemeral: true }).catch(()=>{});
          }
          return;
        }

        if (interaction.customId === 'continuar_a_usuarios') {
          try {
            const userRow = new ActionRowBuilder().addComponents(
              new ButtonBuilder().setCustomId('user_add').setLabel('Agregar usuario').setStyle(ButtonStyle.Success).setEmoji('👤'),
              new ButtonBuilder().setCustomId('user_add_multi').setLabel('Agregar varios').setStyle(ButtonStyle.Primary).setEmoji('👥')
            );
            await interaction.reply({
              content: `Ahora agregá los usuarios **uno debajo del otro**:\n**usuario (nombre del producto)**\n**usuario (nombre del producto)**`,
              components: [userRow],
              ephemeral: true
            });
          } catch (e) {
            console.error('continuar_a_usuarios error:', e);
            if (!interaction.replied && !interaction.deferred) {
              await interaction.reply({ content: '✅ Continuá agregando usuarios.', ephemeral: true }).catch(() => {});
            }
          }
          return;
        }

        if (interaction.customId.startsWith('user_')) {
        if (!sesion) return interaction.reply({ content: 'Usá !pagocon primero.', ephemeral: true });

        if (interaction.customId === 'user_add') {
          const isPavos = sesion.producto === 'pavos';
          const isRegalo = sesion.producto === 'regalo';
          const modalTitle = isPavos ? 'Usuario de Fortnite' : 'Usuario de Roblox';
          const modal = new ModalBuilder().setCustomId('modal_add_user').setTitle(modalTitle);

          if (isPavos) {
            // Two fields for Fortnite Pavos
            const userInput = new TextInputBuilder()
              .setCustomId('username_input')
              .setLabel('Usuario de Fortnite')
              .setStyle(TextInputStyle.Short)
              .setPlaceholder('Ejemplo: MiUsuarioFortnite')
              .setRequired(true);
            const cantInput = new TextInputBuilder()
              .setCustomId('cantidad_input')
              .setLabel('Cantidad de pavos')
              .setStyle(TextInputStyle.Short)
              .setPlaceholder('Ejemplo: 1000')
              .setRequired(true);
            modal.addComponents(
              new ActionRowBuilder().addComponents(userInput),
              new ActionRowBuilder().addComponents(cantInput)
            );
          } else if (isRegalo) {
            // Single field for regalo
            const input = new TextInputBuilder()
              .setCustomId('username_input')
              .setLabel('Usuario Roblox')
              .setStyle(TextInputStyle.Short)
              .setPlaceholder('usuario (Producto)')
              .setRequired(true);
            modal.addComponents(new ActionRowBuilder().addComponents(input));
          } else {
            // Two fields for grupo, gamepass, plus
            const userInput = new TextInputBuilder()
              .setCustomId('username_input')
              .setLabel('Usuario de Roblox')
              .setStyle(TextInputStyle.Short)
              .setPlaceholder('Ejemplo: pepeelpollo')
              .setRequired(true);
            const cantInput = new TextInputBuilder()
              .setCustomId('cantidad_input')
              .setLabel('Cantidad de Robux')
              .setStyle(TextInputStyle.Short)
              .setPlaceholder('Ejemplo: 1000')
              .setRequired(true);
            modal.addComponents(
              new ActionRowBuilder().addComponents(userInput),
              new ActionRowBuilder().addComponents(cantInput)
            );
          }
          return await interaction.showModal(modal);
        }
        if (interaction.customId === 'user_add_multi') {
          const multiTitle = sesion.producto === 'pavos' ? 'Varios usuarios Fortnite' : 'Varios usuarios';
          const multiLabel = sesion.producto === 'pavos' ? 'Usuarios Fortnite' : 'Usuarios';
          const modal = new ModalBuilder().setCustomId('modal_add_multi').setTitle(multiTitle);
          const input = new TextInputBuilder().setCustomId('usernames_input').setLabel(multiLabel).setStyle(TextInputStyle.Paragraph).setPlaceholder(sesion.producto === 'regalo' ? 'usuario (nombre del producto)\nusuario (nombre del producto)' : sesion.producto === 'pavos' ? 'usuario (Cantidad de pavos)\nusuario (Cantidad de pavos)' : 'usuario (cantidad)\nusuario (cantidad)\nusuario (cantidad)').setRequired(true);
          modal.addComponents(new ActionRowBuilder().addComponents(input));
          return await interaction.showModal(modal);
        }
        
        


        


        



        if (interaction.customId === 'user_remove') {
          if (!sesion.usuarios?.length) return interaction.reply({ content: 'No hay usuarios.', ephemeral: true });
          const removed = sesion.usuarios.pop();
          return interaction.reply({ content: 'Eliminado: ' + removed, ephemeral: true });
        }
      }

      if (!sesion) return interaction.reply({ content: 'Usá !pagocon primero.', ephemeral: true });

      if (interaction.customId.startsWith('pais_')) {
        const pais = interaction.customId.replace('pais_', '');
        sesion.pais = pais;
        sesion.paso = 'producto';
        return interaction.update({
          content: EMOJI_VERI + ' País: **' + PAISES[pais].nombre + '**\nElegí el producto:',
          components: crearBotonesProductos(),
          embeds: []
        });
      }

      if (interaction.customId.startsWith('prod_')) {
        const prod = interaction.customId.replace('prod_', '');
        sesion.producto = prod;
        const producto = PRODUCTOS[prod];
        if (producto.tipo === 'manual') {
          sesiones.delete(interaction.user.id);
          return interaction.update({ content: EMOJI_VERI + ' Producto: **' + producto.nombre + '**\nEl staff usará /vouch.', components: [] });
        }

        // Si eligió Regalo, mostrar la lista de juegos
        if (prod === 'regalo') {
          const juegosEmbed = new EmbedBuilder()
            .setColor(0x5865F2)
            .setAuthor({ name: HEADER })
            .setTitle('🎮 Juegos populares para Regalo')
            .setDescription(
              
              '🍎 Ink Game — Mismo servidor\n' +
              '⚔️ Blade Ball — Mismo servidor\n' +
              '👗 Dress to Impress — Mismo servidor\n' +
              '🍎 Blox Fruits — Entrega global\n' +
              '🎯 Rivals — Mismo servidor\n' +
              '💅 Baddies — Mismo servidor\n' +
              '🔫 Da Hood — Mismo servidor\n' +
              '🥚 Steal an Egg — Mismo servidor\n' +
              '🧠 Steal a Brainrot — Mismo servidor\n' +
              '🌲 99 Nights in the Forest — Mismo servidor\n' +
              '🏠 Brookhaven — Entrega global\n' +
              '🐶 Adopt Me! — Mismo servidor\n' +
              '🥚 Pet Simulator 99 — Mismo servidor\n' +
              '🔪 Jailbreak — Mismo servidor\n' +
              '🔫 Arsenal — Mismo servidor\n' +
              '🛏️ BedWars — Mismo servidor\n' +
              '🚪 Doors — Mismo servidor\n' +
              '🐷 Piggy — Mismo servidor\n' +
              '💪 Strongest Battlegrounds — Mismo servidor\n' +
              '🌱 Grow a Garden — Mismo servidor\n' +
              '🏡 Welcome to Bloxburg — Mismo servidor\n' +
              '💰 Pls Donate — Entrega global\n\n' +
              '📋 Otros juegos donde se pueda regalar pases del mismo juego...'
            )
            .setFooter({ text: FOOTER });
          await interaction.channel.send({ embeds: [juegosEmbed] });
        }

        sesion.paso = prod === 'regalo' ? 'juego' : 'usuario';
        const userRow = new ActionRowBuilder().addComponents(
          new ButtonBuilder().setCustomId('user_add').setLabel('Agregar usuario').setStyle(ButtonStyle.Success).setEmoji('👤'),
          new ButtonBuilder().setCustomId('user_add_multi').setLabel('Agregar varios').setStyle(ButtonStyle.Primary).setEmoji('👥'),
          new ButtonBuilder().setCustomId('user_remove').setLabel('Quitar último').setStyle(ButtonStyle.Danger).setEmoji('🗑️')
        );
        if (prod === 'regalo') {
          const row = new ActionRowBuilder().addComponents(
            new ButtonBuilder().setCustomId('open_regalo_form').setLabel('Agregar producto').setStyle(ButtonStyle.Primary).setEmoji('🎮')
          );
          const baseRegalo = getPrecioBase('regalo', 1000);
          return interaction.update({
            content: EMOJI_VERI + ' Producto: **' + producto.nombre + '**\n**Precio base:** `' + baseRegalo + ' USDT / 1.000 Robux`\n\nPrimero escribí el **Producto (Robux)** y su **juego de origen**:',
            components: [row]
          });
        }
        const base = getPrecioBase(prod, 1000);
        const unidad = prod === 'pavos' ? 'Pavos' : 'Robux';
        let instruccion = '';
        if (prod === 'pavos') {
          instruccion = 'Tocá **Agregar usuario** y completá los dos campos:\n• **Usuario de Fortnite**\n• **Cantidad de pavos**';
        } else if (prod === 'regalo') {
          instruccion = 'Agregá los usuarios en formato: **usuario (Producto)**\nEjemplo: usuario (Producto)';
        } else {
          instruccion = 'Tocá **Agregar usuario** y completá los dos campos:\n• **Usuario de Roblox**\n• **Cantidad de Robux**';
        }
        return interaction.update({
          content: EMOJI_VERI + ' Producto: **' + producto.nombre + '**\n**Precio base:** `' + base + ' USDT / 1.000 ' + unidad + '`\n\n' + instruccion,
          components: [userRow]
        });
      }
      if (interaction.customId === 'open_regalo_form') {
        const modal = new ModalBuilder().setCustomId('modal_regalo_completo').setTitle('Producto de Regalo');
        const gameInput = new TextInputBuilder().setCustomId('juego_input').setLabel('Juego de origen').setStyle(TextInputStyle.Short).setPlaceholder('Blox Fruits').setRequired(true);
        const prodInput = new TextInputBuilder().setCustomId('producto_input').setLabel('Producto/Pase con precio').setStyle(TextInputStyle.Short).setPlaceholder('Fruta Dragon (5000)').setRequired(true);
        const userInput = new TextInputBuilder().setCustomId('usuario_input').setLabel('Usuario de Roblox').setStyle(TextInputStyle.Short).setPlaceholder('SoyUnBotPor').setRequired(true);
        modal.addComponents(new ActionRowBuilder().addComponents(gameInput));
        modal.addComponents(new ActionRowBuilder().addComponents(prodInput));
        modal.addComponents(new ActionRowBuilder().addComponents(userInput));
        return await interaction.showModal(modal);
      }

      return;
    }

    


      if (interaction.customId === 'open_regalo_form') {
        const modal = new ModalBuilder().setCustomId('modal_regalo_completo').setTitle('Producto de Regalo');
        const gameInput = new TextInputBuilder().setCustomId('juego_input').setLabel('Juego de origen').setStyle(TextInputStyle.Short).setPlaceholder('Blox Fruits').setRequired(true);
        const prodInput = new TextInputBuilder().setCustomId('producto_input').setLabel('Producto/Pase con precio').setStyle(TextInputStyle.Short).setPlaceholder('Fruta Dragon (5000)').setRequired(true);
        const userInput = new TextInputBuilder().setCustomId('usuario_input').setLabel('Usuario de Roblox').setStyle(TextInputStyle.Short).setPlaceholder('SoyUnBotPor').setRequired(true);
        modal.addComponents(new ActionRowBuilder().addComponents(gameInput));
        modal.addComponents(new ActionRowBuilder().addComponents(prodInput));
        modal.addComponents(new ActionRowBuilder().addComponents(userInput));
        return await interaction.showModal(modal);
      }

    if (interaction.isModalSubmit()) {
      const sesion = sesiones.get(interaction.user.id);
      if (!sesion) return interaction.reply({ content: 'Sesión no encontrada.', ephemeral: true });

      
      if (interaction.customId === 'modal_juego') {
        const juego = interaction.fields.getTextInputValue('juego_input').trim();
        if (!juego) return interaction.reply({ content: 'Escribí el nombre del juego.', ephemeral: true });
        if (!sesion.juegos) sesion.juegos = [];
        sesion.juegos.push(juego);
        sesion.juego = juego;
        sesion.paso = 'gamepass';
        const row = new ActionRowBuilder().addComponents(
          new ButtonBuilder().setCustomId('open_juego_modal').setLabel('Agregar otro juego').setStyle(ButtonStyle.Primary).setEmoji('🎮'),
          new ButtonBuilder().setCustomId('eliminar_juego').setLabel('Eliminar último').setStyle(ButtonStyle.Danger),
          new ButtonBuilder().setCustomId('open_gamepass_modal').setLabel('Continuar a productos').setStyle(ButtonStyle.Success).setEmoji('💎')
        );
        return interaction.reply({
          content: `✅ Juego agregado: **${juego}**\n\nJuegos actuales:\n${(sesion.juegos||[]).map(j => `• ${j}`).join('\n')}\n\nPodés agregar más juegos o continuar a los productos.`,
          components: [row],
          ephemeral: true
        });
      }

      if (interaction.customId === 'modal_cantidad') {
        const cant = parseInt(interaction.fields.getTextInputValue('cantidad_input'));
        if (!cant || cant < 1) return interaction.reply({ content: 'Cantidad inválida.', ephemeral: true });
        sesion.cantidad = cant;
        if (sesion.producto === 'pavos') {
          await finalizarCompra(interaction.channel, interaction.user.id, sesion);
          return interaction.reply({ content: 'Finalizando...', ephemeral: true });
        }
        if (sesion.producto === 'regalo') {
          sesion.paso = 'juego';
          const row = new ActionRowBuilder().addComponents(
            new ButtonBuilder().setCustomId('open_juego_modal').setLabel('Escribir nombre del juego').setStyle(ButtonStyle.Primary).setEmoji('🎮')
          );
          return interaction.reply({
            content: `✅ Cantidad: **${cant}**\n\nTocá el botón para escribir el juego:`,
            components: [row],
            ephemeral: true
          });
        }
        sesion.paso = prod === 'regalo' ? 'juego' : 'usuario';
        const userRow = new ActionRowBuilder().addComponents(
          new ButtonBuilder().setCustomId('user_add').setLabel('Agregar usuario').setStyle(ButtonStyle.Success).setEmoji('👤'),
          new ButtonBuilder().setCustomId('user_add_multi').setLabel('Agregar varios').setStyle(ButtonStyle.Primary).setEmoji('👥'),
          new ButtonBuilder().setCustomId('user_remove').setLabel('Quitar último').setStyle(ButtonStyle.Danger).setEmoji('🗑️')
        );
        return interaction.reply({
          content: `✅ Cantidad: **${cant}**\n\nAhora agregá tu usuario de Roblox:`,
          components: [userRow],
          ephemeral: true
        });
      }

      
      if (interaction.customId === 'modal_gamepass') {
        const gamepass = interaction.fields.getTextInputValue('gamepass_input').trim();
        if (!gamepass) return interaction.reply({ content: 'Escribí el nombre del producto.', ephemeral: true });
        if (!sesion.productos) sesion.productos = [];
        sesion.productos.push(gamepass);
        const numMatch = gamepass.match(/\((\d+)\)/);
        if (numMatch) sesion.cantidad = (sesion.cantidad || 0) + parseInt(numMatch[1]);
        sesion.paso = 'usuario';
        const userRow = new ActionRowBuilder().addComponents(
          new ButtonBuilder().setCustomId('user_add').setLabel('Agregar usuario').setStyle(ButtonStyle.Success).setEmoji('👤'),
          new ButtonBuilder().setCustomId('user_add_multi').setLabel('Agregar varios').setStyle(ButtonStyle.Primary).setEmoji('👥'),
          new ButtonBuilder().setCustomId('user_remove').setLabel('Quitar último').setStyle(ButtonStyle.Danger).setEmoji('🗑️')
        );
        const moreRow = new ActionRowBuilder().addComponents(
          new ButtonBuilder().setCustomId('open_gamepass_modal').setLabel('Agregar otro producto').setStyle(ButtonStyle.Primary).setEmoji('💎'),
          new ButtonBuilder().setCustomId('eliminar_producto').setLabel('Eliminar último').setStyle(ButtonStyle.Danger),
          new ButtonBuilder().setCustomId('continuar_a_usuarios').setLabel('Continuar a usuarios').setStyle(ButtonStyle.Success)
        );
        return interaction.reply({
          content: `✅ Producto agregado: **${gamepass}**\n\nProductos actuales:\n${sesion.productos.map(p => `• ${p}`).join('\n')}\n\nPodés agregar más productos o continuar a los usuarios.`,
          components: [moreRow],
          ephemeral: true
        });
      }

      
      
      

      if (interaction.customId === 'modal_regalo') {
        const producto = interaction.fields.getTextInputValue('producto_input').trim();
        const juego = interaction.fields.getTextInputValue('juego_input').trim();
        if (!producto || !juego) return interaction.reply({ content: 'Completá ambos campos.', ephemeral: true });
        if (!sesion.productos) sesion.productos = [];
        if (!sesion.juegos) sesion.juegos = [];
        const entry = `${producto} - ${juego}`;
        sesion.productos.push(entry);
        if (!sesion.juegos.includes(juego)) sesion.juegos.push(juego);
        const moreRow = new ActionRowBuilder().addComponents(
          new ButtonBuilder().setCustomId('open_gamepass_modal').setLabel('Agregar otro').setStyle(ButtonStyle.Primary).setEmoji('💎'),
          new ButtonBuilder().setCustomId('eliminar_producto').setLabel('Eliminar último').setStyle(ButtonStyle.Danger),
          new ButtonBuilder().setCustomId('continuar_a_usuarios').setLabel('Continuar a usuarios').setStyle(ButtonStyle.Success)
        );
        return interaction.reply({
          content: `✅ Agregado: **${producto}** de **${juego}**\n\nProductos actuales:\n${sesion.productos.map(p => `• ${p}`).join('\n')}`,
          components: [moreRow],
          ephemeral: true
        });
      }

      
      if (interaction.customId === 'modal_regalo_completo') {
        const juego = interaction.fields.getTextInputValue('juego_input').trim();
        const producto = interaction.fields.getTextInputValue('producto_input').trim();
        const usuario = interaction.fields.getTextInputValue('usuario_input').trim();
        
        const data = await getRobloxUserData(usuario);
        if (!data) return interaction.reply({ content: '❌ Usuario no encontrado.', ephemeral: true });
        
        if (!sesion.productos) sesion.productos = [];
        if (!sesion.juegos) sesion.juegos = [];
        if (!sesion.usuarios) sesion.usuarios = [];
        if (!sesion.userProducts) sesion.userProducts = {};
        
        const entry = `${producto} - ${juego}`;
        sesion.productos.push(entry);
        if (!sesion.juegos.includes(juego)) sesion.juegos.push(juego);
        if (!sesion.usuarios.includes(data.username)) sesion.usuarios.push(data.username);
        if (!sesion.userProducts[data.username]) sesion.userProducts[data.username] = [];
        sesion.userProducts[data.username].push(entry);
        
        const avatar = await getRobloxAvatar(data.id);
        const embed = new EmbedBuilder()
          .setColor(0x00ff88)
          .setAuthor({ name: HEADER })
          .setThumbnail(avatar)
          .setTitle('✅ ' + data.username)
          .setDescription(`**Display:** ${data.displayName}\n**Producto:** ${entry}`)
          .setFooter({ text: FOOTER });
        
        await interaction.channel.send({ embeds: [embed] });
        
        const row = new ActionRowBuilder().addComponents(
          new ButtonBuilder().setCustomId('open_regalo_form').setLabel('Agregar otro').setStyle(ButtonStyle.Primary).setEmoji('💎'),
          new ButtonBuilder().setCustomId('eliminar_ultimo_regalo').setLabel('Eliminar último').setStyle(ButtonStyle.Danger),
          new ButtonBuilder().setCustomId('continuar_pedido').setLabel('Continuar pedido').setStyle(ButtonStyle.Success).setEmoji('➡️')
        );
        
        return interaction.reply({
          content: `✅ Agregado: **${data.username}** → ${entry}`,
          components: [row],
          ephemeral: true
        });
      }

      
      if (interaction.customId === 'eliminar_ultimo_regalo') {
        if (sesion.usuarios && sesion.usuarios.length) {
          const last = sesion.usuarios.pop();
          if (sesion.userProducts && sesion.userProducts[last]) delete sesion.userProducts[last];
          if (sesion.productos && sesion.productos.length) sesion.productos.pop();
        }
        return interaction.reply({ content: '✅ Último eliminado.', ephemeral: true });
      }

      if (interaction.customId === 'modal_add_user') {
        let raw = interaction.fields.getTextInputValue('username_input').trim();
        let u = raw;
        let cant = null;

        // Try to get separate cantidad field (for grupo/gamepass/plus)
        try {
          const cantRaw = interaction.fields.getTextInputValue('cantidad_input');
          if (cantRaw) cant = parseInt(cantRaw.replace(/[^0-9]/g, '')) || null;
        } catch {}

        // Fallback: parse from single field (pavos / regalo / old style)
        if (!cant) {
          const mNum = raw.match(/^([a-zA-Z0-9_]+)\s*\(\s*(\d+)\s*\)$/);
          const mProd = raw.match(/^([a-zA-Z0-9_]+)\s*\(\s*([^)]+)\s*\)$/);
          if (mNum) { u = mNum[1]; cant = parseInt(mNum[2]); }
          else if (mProd && sesion.producto === 'regalo') { 
            u = mProd[1]; 
            if (!sesion.userProducts) sesion.userProducts = {};
            if (!sesion.userProducts[u]) sesion.userProducts[u] = [];
            sesion.userProducts[u].push(mProd[2]);
          }
        }

        if (!sesion.usuarios) sesion.usuarios = [];

        // Pavos: no Roblox lookup
        if (sesion.producto === 'pavos') {
          if (!sesion.usuarios.includes(u)) sesion.usuarios.push(u);
          if (cant) {
            if (!sesion.cantidades) sesion.cantidades = {};
            sesion.cantidades[u] = cant;
            sesion.cantidad = (sesion.cantidad || 0) + cant;
          }
          const embed = new EmbedBuilder()
            .setColor(0x00ff88)
            .setAuthor({ name: HEADER })
            .setTitle('✅ Usuario agregado')
            .setDescription(`**Fortnite user:** ${u}\n**Pavos:** ${(sesion.cantidades?.[u] || 0).toLocaleString()}`)
            .setFooter({ text: FOOTER });
          const row = new ActionRowBuilder().addComponents(
            new ButtonBuilder().setCustomId('continuar_pedido').setLabel('Continuar pedido').setStyle(ButtonStyle.Success).setEmoji('➡️'),
            new ButtonBuilder().setCustomId('user_add').setLabel('Agregar otro usuario').setStyle(ButtonStyle.Secondary)
          );
          return interaction.reply({ embeds: [embed], components: [row] });
        }

        // Roblox products
        const data = await getRobloxUserData(u);
        if (!data) return interaction.reply({ content: '❌ Usuario no encontrado.', ephemeral: true });
        if (!sesion.usuarios.includes(data.username)) sesion.usuarios.push(data.username);
        if (cant) {
          if (!sesion.cantidades) sesion.cantidades = {};
          sesion.cantidades[data.username] = cant;
          sesion.cantidad = (sesion.cantidad || 0) + cant;
        }
        const avatar = await getRobloxAvatar(data.id);
        const embed = new EmbedBuilder()
          .setColor(0x00ff88)
          .setAuthor({ name: HEADER })
          .setThumbnail(avatar)
          .setTitle('✅ Usuario agregado')
          .setDescription(sesion.producto === 'regalo' 
            ? `**Username:** ${data.username}\n**Display:** ${data.displayName}\n\n**Productos:**\n${(sesion.userProducts?.[data.username] || []).map(p => `• ${p}`).join('\n') || 'Ninguno'}`
            : `**Username:** ${data.username}\n**Display:** ${data.displayName}\n**Robux:** ${(sesion.cantidades?.[data.username] || 0).toLocaleString()}`)
          .setFooter({ text: FOOTER });
        const row = new ActionRowBuilder().addComponents(
          new ButtonBuilder().setCustomId('continuar_pedido').setLabel('Continuar pedido').setStyle(ButtonStyle.Success).setEmoji('➡️'),
          new ButtonBuilder().setCustomId('user_add').setLabel('Agregar otro usuario').setStyle(ButtonStyle.Secondary)
        );
        return interaction.reply({ embeds: [embed], components: [row] });
      }

      if (interaction.customId === 'modal_add_multi') {
        await interaction.deferReply();
        const text = interaction.fields.getTextInputValue('usernames_input');
        if (!sesion.usuarios) sesion.usuarios = [];
        if (!sesion.userProducts) sesion.userProducts = {};
        const addedData = [];
        
        if (sesion.producto === 'regalo') {
          // Formato: usuario (nombre del producto)
          const matches = [...text.matchAll(/([a-zA-Z0-9_]+)\s*\(\s*([^)]+)\s*\)/g)];
          for (const m of matches) {
            const username = m[1];
            const producto = m[2].trim();
            const d = await getRobloxUserData(username);
            if (d && !sesion.usuarios.includes(d.username)) {
              sesion.usuarios.push(d.username);
              if (!sesion.userProducts[d.username]) sesion.userProducts[d.username] = [];
              sesion.userProducts[d.username].push(producto);
              addedData.push({ ...d, producto });
            }
          }
        } else if (sesion.producto === 'pavos') {
          // Pavos: no Roblox lookup
          const matches = [...text.matchAll(/([a-zA-Z0-9_]+)\s*\(\s*(\d+)\s*\)/g)];
          if (!sesion.cantidades) sesion.cantidades = {};
          let total = 0;
          for (const m of matches) {
            const username = m[1];
            const cant = parseInt(m[2]);
            if (!sesion.usuarios.includes(username)) {
              sesion.usuarios.push(username);
              sesion.cantidades[username] = cant;
              addedData.push({ username, cant, isPavos: true });
              total += cant;
            }
          }
          sesion.cantidad = (sesion.cantidad || 0) + total;
        } else {
          // Formato: usuario (cantidad) - Roblox
          const matches = [...text.matchAll(/([a-zA-Z0-9_]+)\s*\(\s*(\d+)\s*\)/g)];
          if (!sesion.cantidades) sesion.cantidades = {};
          let total = 0;
          for (const m of matches) {
            const username = m[1];
            const cant = parseInt(m[2]);
            const d = await getRobloxUserData(username);
            if (d && !sesion.usuarios.includes(d.username)) {
              sesion.usuarios.push(d.username);
              sesion.cantidades[d.username] = cant;
              addedData.push({ ...d, cant });
              total += cant;
            }
          }
          sesion.cantidad = (sesion.cantidad || 0) + total;
        }

        if (addedData.length === 0) {
          return interaction.editReply({ content: '❌ No se encontró ningún usuario válido.' });
        }

        // Public message per user
        for (const d of addedData) {
          try {
            if (d.isPavos) {
              const embed = new EmbedBuilder()
                .setColor(0x00ff88)
                .setAuthor({ name: HEADER })
                .setTitle('✅ ' + d.username)
                .setDescription('**Fortnite user:** ' + d.username + '\n**Pavos:** ' + (d.cant || 0).toLocaleString())
                .setFooter({ text: FOOTER });
              await interaction.channel.send({ embeds: [embed] });
            } else {
              const avatar = await getRobloxAvatar(d.id);
              const embed = new EmbedBuilder()
                .setColor(0x00ff88)
                .setAuthor({ name: HEADER })
                .setThumbnail(avatar)
                .setTitle('✅ ' + d.username)
                .setDescription(sesion.producto === 'regalo'
                ? '**Display Name:** ' + (d.displayName || d.username) + '\n**Producto:** ' + (d.producto || sesion.userProducts?.[d.username]?.join(', ') || 'N/A')
                : '**Display Name:** ' + (d.displayName || d.username) + '\n**Robux:** ' + (d.cant || sesion.cantidades?.[d.username] || 0).toLocaleString())
                .setFooter({ text: FOOTER });
              await interaction.channel.send({ embeds: [embed] });
            }
          } catch (err) {
            await interaction.channel.send('✅ ' + d.username);
          }
        }

        const row = new ActionRowBuilder().addComponents(
          new ButtonBuilder().setCustomId('continuar_pedido').setLabel('Continuar con el pedido').setStyle(ButtonStyle.Success).setEmoji('➡️'),
          new ButtonBuilder().setCustomId('user_add').setLabel('Agregar otro').setStyle(ButtonStyle.Secondary),
          new ButtonBuilder().setCustomId('user_remove').setLabel('Quitar último').setStyle(ButtonStyle.Danger)
        );

        return interaction.editReply({
          content: '✅ Agregados: ' + addedData.map(d => d.username).join(', '),
          components: [row]
        });
      }
      return;
    }

    if (!interaction.isChatInputCommand()) return;

    await interaction.deferReply();

    
    if (interaction.commandName === 'juegos') {
      const embed = new EmbedBuilder()
        .setColor(0x5865F2)
        .setAuthor({ name: HEADER })
        .setTitle('🎮 Juegos populares para Regalo')
        .setDescription(
          
          '🍎 Ink Game — Mismo servidor\n' +
          '⚔️ Blade Ball — Mismo servidor\n' +
          '👗 Dress to Impress — Mismo servidor\n' +
          '🍎 Blox Fruits — Entrega global\n' +
          '🎯 Rivals — Mismo servidor\n' +
          '💅 Baddies — Mismo servidor\n' +
          '🔫 Da Hood — Mismo servidor\n' +
          '🥚 Roba un Huevo — Mismo servidor\n' +
          '🧠 Steal a Brainrot — Mismo servidor\n' +
          '🌲 99 Nights in the Forest — Mismo servidor\n' +
          '🏠 Brookhaven — Entrega global\n' +
          '🐶 Adopt Me! — Mismo servidor\n' +
          '🥚 Pet Simulator 99 — Mismo servidor\n' +
          '🔪 Jailbreak — Mismo servidor\n' +
          '🔫 Arsenal — Mismo servidor\n' +
          '🛏️ BedWars — Mismo servidor\n' +
          '🚪 Doors — Mismo servidor\n' +
          
          '🐷 Piggy — Mismo servidor\n' +
          
          
          
          
          '💪 Strongest Battlegrounds — Mismo servidor\n' +
          '🌱 Grow a Garden — Mismo servidor\n' +
          
          '🏡 Welcome to Bloxburg — Mismo servidor\n' +
          '💰 Pls Donate — Entrega global\n' +
          ''
        )
        .setFooter({ text: FOOTER });
      return interaction.editReply({ embeds: [embed] });
    }

    if (interaction.commandName === 'verificar') {
      const username = interaction.options.getString('usuario');
      const userData = await getRobloxUserData(username);
      if (!userData) return interaction.editReply('Usuario no encontrado.');
      const avatar = await getRobloxAvatar(userData.id);
      let elegibles = [], espera = [], sin = [];
      for (const g of GROUPS) {
        const mem = await getMembership(g.id, userData.id);
        const link = `https://www.roblox.com/groups/${g.id}`;
        if (!mem) sin.push(`${EMOJI_RED} [${g.name}](${link})\n└ No pertenece al grupo`);
        else if (mem.days >= 15) elegibles.push(`${EMOJI_VERI} [${g.name}](${link})\n└ Cumple ${mem.days}/15 días`);
        else espera.push(`${EMOJI_ORANGE} [${g.name}](${link})\n└ Lleva ${mem.days}/15 días`);
      }
      let desc = `# ${EMOJI_FELIZ} Verificación de ${userData.username}\n**RESUMEN DE VERIFICACIÓN**\n${EMOJI_VERI} ${elegibles.length} elegibles  ${EMOJI_ORANGE} ${espera.length} en espera  ${EMOJI_RED} ${sin.length} sin unirse\n${GROUPS.length} grupos configurados\n\n`;
      if (elegibles.length) desc += `**GRUPOS ELEGIBLES (${elegibles.length})**\n${elegibles.join('\n\n')}\n\n`;
      if (espera.length) desc += `**EN ESPERA (${espera.length})**\n${espera.join('\n\n')}\n\n`;
      if (sin.length) desc += `**SIN UNIRSE (${sin.length})**\n${sin.join('\n\n')}`;
      const embed = new EmbedBuilder()
        .setColor(0x5865F2)
        .setAuthor({ name: HEADER })
        .setThumbnail(avatar)
        .setDescription(desc)
        .setFooter({ text: FOOTER });
      return interaction.editReply({ embeds: [embed] });
    }

    if (interaction.commandName === 'perfil') {
      const user = interaction.options.getUser('usuario') || interaction.user;
      const data = compradores[user.id] || { robux: 0, dinero: 0, compras: 0 };
      const rol = getRolActual(data.dinero);
      const next = getNextRole(data.dinero);
      const barra = next ? createProgressBar(data.dinero, next.min) : '▰'.repeat(10);
      const progresoText = next 
        ? barra + '\nFaltan $' + next.needed.toFixed(2) + ' para el siguiente rango'
        : barra + '\n¡Rango máximo alcanzado!';
      const embed = new EmbedBuilder()
        .setColor(0x00ff88)
        .setAuthor({ name: HEADER })
        .setTitle('# ' + EMOJI_FELIZ + ' 𝐏𝐞𝐫𝐟𝐢𝐥 𝐝𝐞: ' + user.username)
        .setThumbnail(user.displayAvatarURL({ size: 256 }))
        .setDescription(
          EMOJI_STAR + ' **𝐑𝐀𝐍𝐆𝐎**\n' + rol.nombre + '\n\n' +
          EMOJI_ROBUX + ' **𝐑𝐎𝐁𝐔𝐗 𝐂𝐎𝐌𝐏𝐑𝐀𝐃𝐎𝐒**\n' + data.robux.toLocaleString() + '\n\n' +
          EMOJI_MONEY + ' **𝐃𝐈𝐍𝐄𝐑𝐎 𝐆𝐀𝐒𝐓𝐀𝐃𝐎**\n$' + data.dinero.toFixed(2) + '\n\n' +
          EMOJI_BAGS + ' **𝐂𝐎𝐌𝐏𝐑𝐀𝐒**\n' + data.compras + '\n\n' +
          EMOJI_FIRE + ' **𝐏𝐑𝐎𝐗𝐈𝐌𝐎 𝐑𝐀𝐍𝐆𝐎**\n' + (next ? getRolActual(next.min).nombre : 'Máximo') + '\n' + progresoText
        )
        .setFooter({ text: FOOTER });
      return interaction.editReply({ embeds: [embed] });
    }

    if (interaction.commandName === 'precio') {
      const tipo = interaction.options.getString('tipo') || 'producto_a_dinero';
      const cantidad = interaction.options.getNumber('cantidad');
      const pais = interaction.options.getString('pais');
      const metodo = interaction.options.getString('metodo') || 'grupo';
      const embed = await crearEmbedPrecio(pais, cantidad, tipo, metodo);
      if (!embed) return interaction.editReply('País no válido.');
      return interaction.editReply({ embeds: [embed] });
    }
    if (interaction.commandName === 'top') {
      const sorted = Object.entries(compradores).sort((a,b) => b[1].robux - a[1].robux).slice(0,10);
      let desc = '';
      for (let i = 0; i < sorted.length; i++) {
        const [id, d] = sorted[i];
        const user = await client.users.fetch(id).catch(() => null);
        const name = user ? user.username : 'Unknown';
        desc += `**#${i+1}** ${name}\n${EMOJI_ROBUX} ${d.robux.toLocaleString()} Robux • $${d.dinero.toFixed(2)} • ${d.compras} compra(s)\n━━━━━━━━━━━━━━━━━━━━\n`;
      }
      if (!desc) desc = 'Aún no hay compradores registrados.';
      const embed = new EmbedBuilder()
        .setColor(0x5865F2)
        .setAuthor({ name: HEADER })
        .setTitle('Top 10 Compradores')
        .setDescription(desc)
        .setFooter({ text: FOOTER });
      return interaction.editReply({ embeds: [embed] });
    }


    if (interaction.commandName === 'vouchauto') {
      const messages = await interaction.channel.messages.fetch({ limit: 50 });
      const resumen = messages.find(m => 
        (m.content && m.content.includes('RESUMEN DE COMPRA')) || 
        m.embeds.some(e => e.description && e.description.includes('RESUMEN DE COMPRA'))
      );
      if (!resumen) return interaction.editReply('No encontré un mensaje con RESUMEN DE COMPRA en este ticket.');

      const text = resumen.content || (resumen.embeds[0] && resumen.embeds[0].description) || '';
      const clienteMatch = text.match(/Cliente:\s*<@!?(\d+)>/i) || text.match(/Cliente:\s*@?(\S+)/i);
      const productoMatch = text.match(/Producto:\s*(.+)/i);
      const cantidadMatch = text.match(/Cantidad:\s*([\d,]+)/i);
      const precioMatch = text.match(/Precio:\s*(.+)/i);
      const refMatch = text.match(/Referencia:\s*(.+)/i);

      const clienteIdFromText = clienteMatch ? clienteMatch[1] : null;
      const producto = productoMatch ? productoMatch[1].trim() : 'Robux';
      const cantidad = cantidadMatch ? parseInt(cantidadMatch[1].replace(/,/g,'')) : 0;
      const precio = precioMatch ? precioMatch[1].trim() : '0';
      const referencia = refMatch ? refMatch[1].trim() : interaction.channel.name;

      // Use real USDT and userId from pending order if available
      const pedido = pedidosPendientes[referencia] || pedidosPendientes[interaction.channel.name] || {};

      let cliente = null;
      // 1. ID del mention en el resumen
      if (clienteIdFromText && /^\d+$/.test(clienteIdFromText)) {
        try {
          const member = await interaction.guild.members.fetch(clienteIdFromText);
          if (member) cliente = member.user;
        } catch {}
      }
      // 2. userId guardado en pedidosPendientes
      if (!cliente && pedido.userId) {
        try {
          const member = await interaction.guild.members.fetch(pedido.userId);
          if (member) cliente = member.user;
        } catch {}
      }
      // 3. Autor del ticket (topic)
      if (!cliente && interaction.channel.topic) {
        const topicMatch = interaction.channel.topic.match(/<@!?(\d+)>/);
        if (topicMatch) {
          try {
            const member = await interaction.guild.members.fetch(topicMatch[1]);
            if (member) cliente = member.user;
          } catch {}
        }
      }
      // 4. Fallback por nombre
      if (!cliente && clienteIdFromText && !/^\d+$/.test(clienteIdFromText)) {
        const name = clienteIdFromText.replace(/^@/, '');
        const member = interaction.guild.members.cache.find(m => 
          m.user.username.toLowerCase() === name.toLowerCase() || 
          m.displayName.toLowerCase() === name.toLowerCase()
        );
        if (member) cliente = member.user;
      }
      // 5. Último recurso: quien ejecutó el comando
      if (!cliente) cliente = interaction.user;
      let usdtReal = pedido.precioUSDT || pedido.dinero || 0;
      if (!usdtReal) {
        const precioNum = parseFloat(precio.replace(/[^0-9.]/g, '')) || 0;
        // Fallback rough estimate only if no stored value
        usdtReal = precioNum > 100 ? precioNum / 4000 : precioNum;
      }

      const data = compradores[cliente.id] || { robux: 0, dinero: 0, compras: 0 };
      data.dinero += usdtReal;
      data.compras += 1;
      data.robux += cantidad;
      compradores[cliente.id] = data;
      await saveCompras();
      await asignarRolComprador(interaction.guild, cliente.id, data.dinero);
      await saveCompraLog(cliente.id, producto, cantidad, precio, referencia, usdtReal);

      const rol = getRolActual(data.dinero);
      const next = getNextRole(data.dinero);
      const barra = next ? createProgressBar(data.dinero, next.min) : '▰'.repeat(10);

      const embed = new EmbedBuilder()
        .setColor(0x00ff88)
        .setAuthor({ name: HEADER })
        .setTitle('🛒 ¡Nueva compra registrada!')
        .setDescription(cliente.toString() + ' ha realizado una compra en Haiden Store.')
        .addFields(
          { name: '👤 Cliente', value: cliente.toString(), inline: true },
          { name: '📋 Referencia', value: '`' + referencia + '`', inline: true },
          { name: '🛒 Compra', value: producto, inline: true },
          { name: '💎 Cantidad', value: cantidad.toLocaleString() + ' Robux', inline: true },
          { name: '💵 Precio', value: precio, inline: true },
          { name: '🏆 Rango', value: rol.nombre, inline: true },
          { name: '📊 Progreso', value: barra + (next ? '\nFaltan ' + next.needed.toFixed(2) + ' USDT' : ''), inline: false }
        )
        .setFooter({ text: FOOTER });

      const vouchChannel = client.channels.cache.get(VOUCH_CHANNEL_ID);
      if (vouchChannel) await vouchChannel.send({ embeds: [embed] });
      return interaction.editReply({ content: 'Vouch automático publicado.', ephemeral: true });
    }
    if (interaction.commandName === 'vouchmanual') {
      const cliente = interaction.options.getUser('discord');
      const compra = interaction.options.getString('compra');
      const precioStr = interaction.options.getString('precio');
      const cantidad = interaction.options.getNumber('cantidad') || 0;
      const referencia = interaction.options.getString('referencia') || interaction.channel.name;

      const precioNum = parseFloat(precioStr.replace(/[^0-9.]/g, '')) || 0;
      // For manual, staff should ideally put USDT value, but we estimate better
      const usdtApprox = precioNum > 1000 ? precioNum / 4000 : precioNum;

      const data = compradores[cliente.id] || { robux: 0, dinero: 0, compras: 0 };
      data.dinero += usdtApprox;
      data.compras += 1;
      data.robux += cantidad;
      compradores[cliente.id] = data;
      await saveCompras();
      await asignarRolComprador(interaction.guild, cliente.id, data.dinero);
      await saveCompraLog(cliente.id, compra, cantidad, precioStr, referencia, usdtApprox);

      const rol = getRolActual(data.dinero);
      const next = getNextRole(data.dinero);
      const barra = next ? createProgressBar(data.dinero, next.min) : '▰'.repeat(10);

      const embed = new EmbedBuilder()
        .setColor(0x00ff88)
        .setAuthor({ name: HEADER })
        .setTitle('🛒 ¡Nueva compra registrada!')
        .setDescription(cliente.toString() + ' ha realizado una compra en Haiden Store.')
        .addFields(
          { name: '👤 Cliente', value: cliente.toString(), inline: true },
          { name: '📋 Referencia', value: '`' + referencia + '`', inline: true },
          { name: '🛒 Compra', value: compra, inline: true },
          { name: '💎 Cantidad', value: cantidad.toLocaleString() + ' Robux', inline: true },
          { name: '💵 Precio', value: precioStr, inline: true },
          { name: '🏆 Rango', value: rol.nombre, inline: true },
          { name: '📊 Progreso', value: barra + (next ? '\nFaltan ' + next.needed.toFixed(2) + ' USDT' : ''), inline: false }
        )
        .setFooter({ text: FOOTER });

      const vouchChannel = client.channels.cache.get(VOUCH_CHANNEL_ID);
      if (vouchChannel) await vouchChannel.send({ embeds: [embed] });
      return interaction.editReply({ content: 'Vouch publicado.', ephemeral: true });
    }
    return interaction.editReply('Comando disponible. Usá !pagocon, !juegos, etc.');

  } catch (e) {
    console.error('interaction error:', e);
    if (!interaction.replied && !interaction.deferred) {
      await interaction.reply({ content: 'Error interno.', ephemeral: true }).catch(() => {});
    }
  }
});

client.login(process.env.DISCORD_TOKEN);
