/**
 * Funções úteis para trabalhar
 * com dados.
 *
 * @author Dev Gui
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { PREFIX, SPIDER_API_TOKEN } from "../config.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const databasePath = path.resolve(__dirname, "..", "..", "database");

// === ARQUIVOS DE CONFIGURAÇÃO ===
const ANTI_LINK_GROUPS_FILE = "anti-link-groups";
const AUTO_RESPONDER_FILE = "auto-responder";
const AUTO_RESPONDER_GROUPS_FILE = "auto-responder-groups";
const AUTO_STICKER_GROUPS_FILE = "auto-sticker-groups";
const CONFIG_FILE = "config";
const GROUP_RESTRICTIONS_FILE = "group-restrictions";
const INACTIVE_GROUPS_FILE = "inactive-groups";
const MUTE_FILE = "muted";
const ONLY_ADMINS_FILE = "only-admins";
const PREFIX_GROUPS_FILE = "prefix-groups";
const RESTRICTED_MESSAGES_FILE = "restricted-messages";

// === SISTEMA DE BOAS-VINDAS ===
const WELCOME_GROUPS_FILE = "welcome-groups";
const WELCOME_MESSAGES_FILE = "welcome-messages";
const WELCOME2_GROUPS_FILE = "welcome2-groups";
const WELCOME2_MESSAGES_FILE = "welcome2-messages";

// === SISTEMA DE DESPEDIDAS ===
const EXIT_GROUPS_FILE = "exit-groups";
const EXIT_MESSAGES_FILE = "exit-messages";
const EXIT2_GROUPS_FILE = "exit2-groups";
const EXIT2_MESSAGES_FILE = "exit2-messages";

function createIfNotExists(fullPath, formatIfNotExists = []) {
  if (!fs.existsSync(fullPath)) {
    fs.writeFileSync(fullPath, JSON.stringify(formatIfNotExists));
  }
}

function readJSON(jsonFile, formatIfNotExists = []) {
  const fullPath = path.resolve(databasePath, `${jsonFile}.json`);
  createIfNotExists(fullPath, formatIfNotExists);

  return JSON.parse(fs.readFileSync(fullPath, "utf8"));
}

function writeJSON(jsonFile, data, formatIfNotExists = []) {
  const fullPath = path.resolve(databasePath, `${jsonFile}.json`);

  createIfNotExists(fullPath, formatIfNotExists);

  fs.writeFileSync(fullPath, JSON.stringify(data, null, 2), "utf8");
}

// === FUNÇÕES GERAIS ===

export function activateGroup(groupId) {
  const filename = INACTIVE_GROUPS_FILE;
  const inactiveGroups = readJSON(filename);
  const index = inactiveGroups.indexOf(groupId);
  if (index === -1) return;
  inactiveGroups.splice(index, 1);
  writeJSON(filename, inactiveGroups);
}

export function deactivateGroup(groupId) {
  const filename = INACTIVE_GROUPS_FILE;
  const inactiveGroups = readJSON(filename);
  if (!inactiveGroups.includes(groupId)) {
    inactiveGroups.push(groupId);
  }
  writeJSON(filename, inactiveGroups);
}

export function isActiveGroup(groupId) {
  const filename = INACTIVE_GROUPS_FILE;
  const inactiveGroups = readJSON(filename);
  return !inactiveGroups.includes(groupId);
}

export function setPrefix(groupJid, prefix) {
  const filename = PREFIX_GROUPS_FILE;
  const prefixGroups = readJSON(filename, {});
  prefixGroups[groupJid] = prefix;
  writeJSON(filename, prefixGroups, {});
}

export function getPrefix(groupJid) {
  const filename = PREFIX_GROUPS_FILE;
  const prefixGroups = readJSON(filename, {});
  return prefixGroups[groupJid] || PREFIX;}

// === AUTO RESPONDER ===

export function getAutoResponderResponse(match) {
  const filename = AUTO_RESPONDER_FILE;
  const responses = readJSON(filename);
  const matchUpperCase = match.toLocaleUpperCase();
  const data = responses.find(
    (response) => response.match.toLocaleUpperCase() === matchUpperCase
  );
  return data?.answer || null;
}

export function activateAutoResponderGroup(groupId) {
  const filename = AUTO_RESPONDER_GROUPS_FILE;
  const autoResponderGroups = readJSON(filename);
  if (!autoResponderGroups.includes(groupId)) {
    autoResponderGroups.push(groupId);
  }
  writeJSON(filename, autoResponderGroups);
}

export function deactivateAutoResponderGroup(groupId) {
  const filename = AUTO_RESPONDER_GROUPS_FILE;
  const autoResponderGroups = readJSON(filename);
  const index = autoResponderGroups.indexOf(groupId);
  if (index !== -1) {
    autoResponderGroups.splice(index, 1);
  }
  writeJSON(filename, autoResponderGroups);
}

export function isActiveAutoResponderGroup(groupId) {
  const filename = AUTO_RESPONDER_GROUPS_FILE;
  const autoResponderGroups = readJSON(filename);
  return autoResponderGroups.includes(groupId);
}

export function listAutoResponderItems() {
  const filename = AUTO_RESPONDER_FILE;
  const responses = readJSON(filename, []);
  return responses.map((item, index) => ({
    key: index + 1,
    match: item.match,
    answer: item.answer,
  }));
}

export function addAutoResponderItem(match, answer) {  const filename = AUTO_RESPONDER_FILE;
  const responses = readJSON(filename, []);
  const matchUpperCase = match.toLocaleUpperCase();
  const existingItem = responses.find(
    (response) => response.match.toLocaleUpperCase() === matchUpperCase
  );
  if (existingItem) return false;
  responses.push({ match: match.trim(), answer: answer.trim() });
  writeJSON(filename, responses, []);
  return true;
}

export function removeAutoResponderItemByKey(key) {
  const filename = AUTO_RESPONDER_FILE;
  const responses = readJSON(filename, []);
  const index = key - 1;
  if (index < 0 || index >= responses.length) return false;
  responses.splice(index, 1);
  writeJSON(filename, responses, []);
  return true;
}

// === ANTI-LINK ===

export function activateAntiLinkGroup(groupId) {
  const filename = ANTI_LINK_GROUPS_FILE;
  const antiLinkGroups = readJSON(filename);
  if (!antiLinkGroups.includes(groupId)) {
    antiLinkGroups.push(groupId);
  }
  writeJSON(filename, antiLinkGroups);
}

export function deactivateAntiLinkGroup(groupId) {
  const filename = ANTI_LINK_GROUPS_FILE;
  const antiLinkGroups = readJSON(filename);
  const index = antiLinkGroups.indexOf(groupId);
  if (index !== -1) {
    antiLinkGroups.splice(index, 1);
  }
  writeJSON(filename, antiLinkGroups);
}

export function isActiveAntiLinkGroup(groupId) {
  const filename = ANTI_LINK_GROUPS_FILE;
  const antiLinkGroups = readJSON(filename);
  return antiLinkGroups.includes(groupId);
}

// === AUTO STICKER ===
export function activateAutoStickerGroup(groupId) {
  const filename = AUTO_STICKER_GROUPS_FILE;
  const autoStickerGroups = readJSON(filename);
  if (!autoStickerGroups.includes(groupId)) {
    autoStickerGroups.push(groupId);
  }
  writeJSON(filename, autoStickerGroups);
}

export function deactivateAutoStickerGroup(groupId) {
  const filename = AUTO_STICKER_GROUPS_FILE;
  const autoStickerGroups = readJSON(filename);
  const index = autoStickerGroups.indexOf(groupId);
  if (index !== -1) {
    autoStickerGroups.splice(index, 1);
  }
  writeJSON(filename, autoStickerGroups);
}

export function isActiveAutoStickerGroup(groupId) {
  const filename = AUTO_STICKER_GROUPS_FILE;
  const autoStickerGroups = readJSON(filename);
  return autoStickerGroups.includes(groupId);
}

// === MUTE ===

export function muteMember(groupId, memberId) {
  const filename = MUTE_FILE;
  const mutedMembers = readJSON(filename, JSON.stringify({}));
  if (!mutedMembers[groupId]) {
    mutedMembers[groupId] = [];
  }
  if (!mutedMembers[groupId]?.includes(memberId)) {
    mutedMembers[groupId].push(memberId);
  }
  writeJSON(filename, mutedMembers);
}

export function unmuteMember(groupId, memberId) {
  const filename = MUTE_FILE;
  const mutedMembers = readJSON(filename, JSON.stringify({}));
  if (!mutedMembers[groupId]) return;
  const index = mutedMembers[groupId].indexOf(memberId);
  if (index !== -1) {
    mutedMembers[groupId].splice(index, 1);
  }
  writeJSON(filename, mutedMembers);
}
export function checkIfMemberIsMuted(groupId, memberId) {
  const filename = MUTE_FILE;
  const mutedMembers = readJSON(filename, JSON.stringify({}));
  return mutedMembers[groupId]?.includes(memberId) || false;
}

// === ONLY ADMINS ===

export function activateOnlyAdmins(groupId) {
  const filename = ONLY_ADMINS_FILE;
  const onlyAdminsGroups = readJSON(filename, []);
  if (!onlyAdminsGroups.includes(groupId)) {
    onlyAdminsGroups.push(groupId);
  }
  writeJSON(filename, onlyAdminsGroups);
}

export function deactivateOnlyAdmins(groupId) {
  const filename = ONLY_ADMINS_FILE;
  const onlyAdminsGroups = readJSON(filename, []);
  const index = onlyAdminsGroups.indexOf(groupId);
  if (index !== -1) {
    onlyAdminsGroups.splice(index, 1);
  }
  writeJSON(filename, onlyAdminsGroups);
}

export function isActiveOnlyAdmins(groupId) {
  const filename = ONLY_ADMINS_FILE;
  const onlyAdminsGroups = readJSON(filename, []);
  return onlyAdminsGroups.includes(groupId);
}

// === RESTRIÇÕES DE GRUPO ===

export function readGroupRestrictions() {
  return readJSON(GROUP_RESTRICTIONS_FILE, {});
}

export function saveGroupRestrictions(restrictions) {
  writeJSON(GROUP_RESTRICTIONS_FILE, restrictions, {});
}

export function isActiveGroupRestriction(groupId, restriction) {
  const restrictions = readGroupRestrictions();
  return restrictions[groupId]?.[restriction] === true;
}

export function updateIsActiveGroupRestriction(groupId, restriction, isActive) {  const restrictions = readGroupRestrictions();
  if (!restrictions[groupId]) {
    restrictions[groupId] = {};
  }
  restrictions[groupId][restriction] = isActive;
  saveGroupRestrictions(restrictions);
}

// === TIPOS DE MENSAGEM RESTRITOS ===

export function readRestrictedMessageTypes() {
  return readJSON(RESTRICTED_MESSAGES_FILE, {
    sticker: "stickerMessage",
    video: "videoMessage", 
    image: "imageMessage",
    audio: "audioMessage",
    product: "productMessage",
    document: "documentMessage",
    event: "eventMessage",
  });
}

// === SPIDER API ===

export function setSpiderApiToken(token) {
  const filename = CONFIG_FILE;
  const config = readJSON(filename, {});
  config.spider_api_token = token;
  writeJSON(filename, config, {});
}

export function getSpiderApiToken() {
  const filename = CONFIG_FILE;
  const config = readJSON(filename, {});
  return config.spider_api_token || SPIDER_API_TOKEN;
}

// === SISTEMA DE BOAS-VINDAS (COM FOTO) ===

export function activateWelcomeGroup(groupId) {
  const filename = WELCOME_GROUPS_FILE;
  const welcomeGroups = readJSON(filename);
  if (!welcomeGroups.includes(groupId)) {
    welcomeGroups.push(groupId);
  }
  writeJSON(filename, welcomeGroups);
}

export function deactivateWelcomeGroup(groupId) {
  const filename = WELCOME_GROUPS_FILE;  const welcomeGroups = readJSON(filename);
  const index = welcomeGroups.indexOf(groupId);
  if (index !== -1) {
    welcomeGroups.splice(index, 1);
  }
  writeJSON(filename, welcomeGroups);
}

export function isActiveWelcomeGroup(groupId) {
  const filename = WELCOME_GROUPS_FILE;
  const welcomeGroups = readJSON(filename);
  return welcomeGroups.includes(groupId);
}

export function setWelcomeMessage(groupId, message) {
  console.log('📝 SET WELCOME MESSAGE:', { groupId, message });
  const messages = readJSON(WELCOME_MESSAGES_FILE, {});
  messages[groupId] = message.trim();
  writeJSON(WELCOME_MESSAGES_FILE, messages, {});
  console.log('✅ WELCOME MESSAGE SALVO:', groupId);
}

export function getWelcomeMessage(groupId) {
  const messages = readJSON(WELCOME_MESSAGES_FILE, {});
  // Se mensagem estiver vazia, retorna padrão
  const message = messages[groupId] || "Olá #nome#! 👋 Bem-vindo(a) ao *#grupo#*!";
  console.log('🔍 GET WELCOME MESSAGE:', { groupId, message });
  return message;
}

// === SISTEMA DE BOAS-VINDAS (SEM FOTO) ===

export function activateWelcome2Group(groupId) {
  const filename = WELCOME2_GROUPS_FILE;
  const groups = readJSON(filename, []);
  if (!groups.includes(groupId)) groups.push(groupId);
  writeJSON(filename, groups);
}

export function deactivateWelcome2Group(groupId) {
  const filename = WELCOME2_GROUPS_FILE;
  const groups = readJSON(filename, []);
  const index = groups.indexOf(groupId);
  if (index !== -1) groups.splice(index, 1);
  writeJSON(filename, groups);
}

export function isActiveWelcome2Group(groupId) {
  return readJSON(WELCOME2_GROUPS_FILE, []).includes(groupId);
}
export function setWelcome2Message(groupId, message) {
  console.log('📝 SET WELCOME2 MESSAGE:', { groupId, message });
  const messages = readJSON(WELCOME2_MESSAGES_FILE, {});
  messages[groupId] = message.trim();
  writeJSON(WELCOME2_MESSAGES_FILE, messages, {});
  console.log('✅ WELCOME2 MESSAGE SALVO:', groupId);
}

export function getWelcome2Message(groupId) {
  const messages = readJSON(WELCOME2_MESSAGES_FILE, {});
  // Se mensagem estiver vazia, retorna padrão
  const message = messages[groupId] || "Olá #nome#! 👋 Bem-vindo(a) ao *#grupo#*!";
  console.log('🔍 GET WELCOME2 MESSAGE:', { groupId, message });
  return message;
}

// === SISTEMA DE DESPEDIDAS (COM FOTO) ===

export function activateExitGroup(groupId) {
  const filename = EXIT_GROUPS_FILE;
  const exitGroups = readJSON(filename);
  if (!exitGroups.includes(groupId)) {
    exitGroups.push(groupId);
  }
  writeJSON(filename, exitGroups);
}

export function deactivateExitGroup(groupId) {
  const filename = EXIT_GROUPS_FILE;
  const exitGroups = readJSON(filename);
  const index = exitGroups.indexOf(groupId);
  if (index !== -1) {
    exitGroups.splice(index, 1);
  }
  writeJSON(filename, exitGroups);
}

export function isActiveExitGroup(groupId) {
  const filename = EXIT_GROUPS_FILE;
  const exitGroups = readJSON(filename);
  return exitGroups.includes(groupId);
}

export function setExitMessage(groupId, message) {
  console.log('📝 SET EXIT MESSAGE:', { groupId, message });
  const messages = readJSON(EXIT_MESSAGES_FILE, {});
  messages[groupId] = message.trim();
  writeJSON(EXIT_MESSAGES_FILE, messages, {});
  console.log('✅ EXIT MESSAGE SALVO:', groupId);}

export function getExitMessage(groupId) {
  const messages = readJSON(EXIT_MESSAGES_FILE, {});
  // Se mensagem estiver vazia, retorna padrão
  const message = messages[groupId] || "Até logo, #nome#! 👋";
  console.log('🔍 GET EXIT MESSAGE:', { groupId, message });
  return message;
}

// === SISTEMA DE DESPEDIDAS (SEM FOTO) ===

export function activateExit2Group(groupId) {
  const filename = EXIT2_GROUPS_FILE;
  const groups = readJSON(filename, []);
  if (!groups.includes(groupId)) groups.push(groupId);
  writeJSON(filename, groups);
}

export function deactivateExit2Group(groupId) {
  const filename = EXIT2_GROUPS_FILE;
  const groups = readJSON(filename, []);
  const index = groups.indexOf(groupId);
  if (index !== -1) groups.splice(index, 1);
  writeJSON(filename, groups);
}

export function isActiveExit2Group(groupId) {
  return readJSON(EXIT2_GROUPS_FILE, []).includes(groupId);
}

export function setExit2Message(groupId, message) {
  console.log('📝 SET EXIT2 MESSAGE:', { groupId, message });
  const messages = readJSON(EXIT2_MESSAGES_FILE, {});
  messages[groupId] = message.trim();
  writeJSON(EXIT2_MESSAGES_FILE, messages, {});
  console.log('✅ EXIT2 MESSAGE SALVO:', groupId);
}

export function getExit2Message(groupId) {
  const messages = readJSON(EXIT2_MESSAGES_FILE, {});
  // Se mensagem estiver vazia, retorna padrão
  const message = messages[groupId] || "Até logo, #nome#! 👋";
  console.log('🔍 GET EXIT2 MESSAGE:', { groupId, message });
  return message;
}

//Lista Negra 

// ===================================================================
// 🔒 SISTEMA DE LISTA NEGRA – TAKESHI (LID-FIRST, COM SUPORTE A NÚMERO)
// ===================================================================

// === LISTA NEGRA POR GRUPO ===

/**
 * Adiciona ou atualiza entrada na lista negra do grupo.
 * @param {string} groupId - ID do grupo
 * @param {string|null} lid - LID do usuário (ex: "abcd1234@lid")
 * @param {string|null} numero - Número do usuário (ex: "5511999999999")
 */
export function addBlacklistEntry(groupId, lid = null, numero = null) {
  // 🔴 VALIDAÇÃO: pelo menos um deve existir
  if (!lid && !numero) {
    console.warn('[BLACKLIST] Tentativa de adicionar entrada vazia ao grupo! Ignorada.');
    return;
  }

  const entries = readJSON('blacklist-groups', {});
  if (!entries[groupId]) entries[groupId] = [];

  // Verificar se já existe por LID ou número
  let existing = null;
  if (lid) {
    existing = entries[groupId].find(e => e.lid === lid);
  }
  if (!existing && numero) {
    existing = entries[groupId].find(e => e.numero === numero);
  }

  if (existing) {
    // Atualizar campos faltantes
    if (lid && !existing.lid) existing.lid = lid;
    if (numero && !existing.numero) existing.numero = numero;
  } else {
    // Nova entrada
    entries[groupId].push({
      lid,
      numero,
      addedBy: 'admin',
      addedAt: Date.now()
    });
  }

  writeJSON('blacklist-groups', entries);
}

/**
 * Remove entrada da lista negra do grupo (por LID ou número). * @returns {boolean} true se removeu, false se não encontrou
 */
export function removeBlacklistEntry(groupId, lid = null, numero = null) {
  if (!lid && !numero) return false;

  const entries = readJSON('blacklist-groups', {});
  if (!entries[groupId]) return false;

  const initialLength = entries[groupId].length;
  entries[groupId] = entries[groupId].filter(entry => {
    const matchByLid = lid && entry.lid === lid;
    const matchByNumber = numero && entry.numero === numero;
    return !(matchByLid || matchByNumber);
  });

  const wasRemoved = entries[groupId].length < initialLength;
  if (wasRemoved) {
    writeJSON('blacklist-groups', entries);
  }
  return wasRemoved;
}

/**
 * Obtém todas as entradas da lista negra do grupo.
 */
export function getBlacklistEntries(groupId) {
  return readJSON('blacklist-groups', {})[groupId] || [];
}

// === LISTA NEGRA GLOBAL ===

/**
 * Adiciona ou atualiza entrada na lista negra global.
 * @param {string|null} lid - LID do usuário
 * @param {string|null} numero - Número do usuário
 */
export function addGlobalBlacklistEntry(lid = null, numero = null) {
  // 🔴 VALIDAÇÃO: pelo menos um deve existir
  if (!lid && !numero) {
    console.warn('[BLACKLIST] Tentativa de adicionar entrada global vazia! Ignorada.');
    return;
  }

  const entries = readJSON('blacklist-global', []);
  let existing = null;

  if (lid) {
    existing = entries.find(e => e.lid === lid);
  }
  if (!existing && numero) {    existing = entries.find(e => e.numero === numero);
  }

  if (existing) {
    if (lid && !existing.lid) existing.lid = lid;
    if (numero && !existing.numero) existing.numero = numero;
  } else {
    entries.push({
      lid,
      numero,
      addedBy: 'owner',
      addedAt: Date.now()
    });
  }

  writeJSON('blacklist-global', entries);
}

/**
 * Remove entrada da lista negra global (por LID ou número).
 * @returns {boolean} true se removeu, false se não encontrou
 */
export function removeGlobalBlacklistEntry(lid = null, numero = null) {
  if (!lid && !numero) return false;

  const entries = readJSON('blacklist-global', []);
  const initialLength = entries.length;
  
  const filtered = entries.filter(entry => {
    const matchByLid = lid && entry.lid === lid;
    const matchByNumber = numero && entry.numero === numero;
    return !(matchByLid || matchByNumber);
  });

  const wasRemoved = filtered.length < initialLength;
  if (wasRemoved) {
    writeJSON('blacklist-global', filtered);
  }
  return wasRemoved;
}

/**
 * Obtém todas as entradas da lista negra global.
 */
export function getGlobalBlacklist() {
  return readJSON('blacklist-global', []);
}

// === VERIFICAÇÃO DE BANIMENTO ===
/**
 * Verifica se usuário está banido (por LID ou número).
 * @param {string} lid - LID do usuário que está entrando
 * @param {string} numero - Número do usuário que está entrando (pode ser vazio)
 * @param {string|null} groupId - ID do grupo (opcional, para verificação local)
 * @returns {object|null} { type: 'global'|'local', entry } ou null
 */
export function isBlacklisted(lid, numero, groupId = null) {
  // Verificar global
  const globalList = getGlobalBlacklist();
  const globalMatch = globalList.find(
    e => (e.lid && e.lid === lid) || (e.numero && e.numero === numero)
  );
  if (globalMatch) return { type: 'global', entry: globalMatch };

  // Verificar local
  if (groupId) {
    const localList = getBlacklistEntries(groupId);
    const localMatch = localList.find(
      e => (e.lid && e.lid === lid) || (e.numero && e.numero === numero)
    );
    if (localMatch) return { type: 'local', entry: localMatch };
  }

  return null;
}

// === MENSAGENS PERSONALIZADAS ===

export function setBlacklistRemoveMessage(groupId, message) {
  const msgs = readJSON('blacklist-msg-remove', {});
  msgs[groupId] = message.trim();
  writeJSON('blacklist-msg-remove', msgs);
}

export function getBlacklistRemoveMessage(groupId) {
  const msgs = readJSON('blacklist-msg-remove', {});
  return msgs[groupId] || "⚠️ Usuário banido por violação de regras.";
}

export function setBlacklistAlertMessage(groupId, message) {
  const msgs = readJSON('blacklist-msg-alert', {});
  msgs[groupId] = message.trim();
  writeJSON('blacklist-msg-alert', msgs);
}

export function getBlacklistAlertMessage(groupId) {
  const msgs = readJSON('blacklist-msg-alert', {});
  return msgs[groupId] || "🛡️ *ALERTA*: Usuário com identidade oculta entrou.";
}
export function setGlobalBlacklistMessage(message) {
  writeJSON('blacklist-msg-global', { message: message.trim() });
}

export function getGlobalBlacklistMessage() {
  const data = readJSON('blacklist-msg-global', {});
  return data.message || "🚫 Este usuário está banido globalmente.";
}

// === AVISO PARA CONTAS LID-ONLY ===

export function activateLidWarning(groupId) {
  const config = readJSON('blacklist-warn-lid', {});
  config[groupId] = true;
  writeJSON('blacklist-warn-lid', config);
}

export function deactivateLidWarning(groupId) {
  const config = readJSON('blacklist-warn-lid', {});
  delete config[groupId];
  writeJSON('blacklist-warn-lid', config);
}

export function isLidWarningActive(groupId) {
  const config = readJSON('blacklist-warn-lid', {});
  return !!config[groupId];
}

/**
 * Normaliza número brasileiro para comparação.
 * Remove nono dígito se estiver presente (após DDD de 2 dígitos).
 * Ex: 
 *   "5562900000000" → "556200000000"
 *   "556200000000"  → "5562900000000"
 */
export function normalizeBrazilianNumber(number) {
  if (!number || !number.startsWith('55') || number.length < 12) {
    return number; // Não é número brasileiro
  }

  // Extrair DDD (2 dígitos após 55)
  const ddd = number.substring(2, 4);
  const rest = number.substring(4);

  // Verificar se tem 9 dígitos no restante (celular com nono dígito)
  if (rest.length === 9 && rest[0] === '9') {
    // Remover o nono dígito para padronizar
    return `55${ddd}${rest.substring(1)}`;
  }

  return number;
}