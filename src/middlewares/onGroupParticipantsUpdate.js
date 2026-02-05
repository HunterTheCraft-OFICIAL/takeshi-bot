/**
 * Evento chamado quando um usuário
 * entra ou sai de um grupo de WhatsApp.
 *
 * @author Dev Gui
 */
import fs from "node:fs";
import { getProfileImageData } from "../services/baileys.js";
import {
  isActiveWelcomeGroup,
  getWelcomeMessage,
  isActiveExitGroup,
  getExitMessage,
  // === LISTA NEGRA ===
  isBlacklisted,
  getGlobalBlacklistMessage,
  getBlacklistRemoveMessage,
  isLidWarningActive,
  getBlacklistAlertMessage,
} from "../utils/database.js";
import { 
  extractUserLid, 
  onlyNumbers,
  replacePlaceholders 
} from "../utils/index.js";
import { errorLog } from "../utils/logger.js";

// === CONFIGURAÇÃO DE DEBUG ===
const DEBUG_RECEIVE_EVENTS = true;    // Log de eventos recebidos 
const DEBUG_SEND_MESSAGES = true;     // Log de mensagens enviadas welcome/bye

//const DEBUG_SEND_MESSAGES = true;     // Log de mensagens enviadas blacklist/blacklist-g

export async function onGroupParticipantsUpdate({
  data,
  remoteJid,
  socket,
  action,
}) {
  try {
    // 🔍 Log de evento recebido (configurável)
    if (DEBUG_RECEIVE_EVENTS) {
      console.log('🔍 EVENTO PARTICIPANTE RECEBIDO:', {
        remoteJid,
        action,
        dataSample: Array.isArray(data) ? data[0] : data
      });
    }

    if (!remoteJid.endsWith("@g.us")) {
      if (DEBUG_RECEIVE_EVENTS) console.log('ℹ️  Ignorado: não é grupo');
      return;    }

    // Verificar se grupo está ativo
    const isActive = await checkIfGroupIsActive(remoteJid);
    if (!isActive) {
      if (DEBUG_RECEIVE_EVENTS) console.log('ℹ️  Ignorado: grupo desativado');
      return;
    }

    // Parsear participantes
    const participants = parseParticipants(data);
    if (!participants.length) {
      if (DEBUG_RECEIVE_EVENTS) console.log('⚠️  Nenhum participante válido encontrado');
      return;
    }

    // Obter metadados do grupo
    const groupMetadata = await getGroupMetadata(socket, remoteJid);
    const groupName = groupMetadata?.subject || "este grupo";

    // Processar cada participante
    for (const participant of participants) {
      const userLid = extractUserLid(participant);
      const hasPhoneNumber = typeof participant === 'object' && participant?.phoneNumber;

      // Extrair número real para exibição (se disponível)
      let realPhoneNumber = '';
      if (hasPhoneNumber) {
        realPhoneNumber = participant.phoneNumber;
      }
      const mentionNumber = onlyNumbers(userLid);
      const displayNumber = realPhoneNumber ? onlyNumbers(realPhoneNumber) : mentionNumber;

      // Buscar nome real nos metadados
      let userName = displayNumber;
      if (groupMetadata) {
        let foundMember = null;
        if (realPhoneNumber) {
          // Garantir que seja um JID completo
          const phoneJid = realPhoneNumber.includes('@')
            ? realPhoneNumber
            : `${realPhoneNumber}@s.whatsapp.net`;
          foundMember = groupMetadata.participants.find(p => p.id === phoneJid);
        }
        if (!foundMember) {
          foundMember = groupMetadata.participants.find(p => p.id === userLid);
        }
        userName = foundMember?.notify || displayNumber;
      }
      if (DEBUG_RECEIVE_EVENTS) {
        console.log('👤 PARTICIPANTE PROCESSADO:', {
          action,
          userLid,
          mentionNumber,
          displayNumber,
          userName,
          groupName,
          hasPhoneNumber
        });
      }

      // 🔒 AÇÃO: ENTRADA DE USUÁRIO
      if (action === "add") {
        // 1. Verificar LISTA NEGRA
        const blacklistMatch = isBlacklisted(userLid, remoteJid);

        if (blacklistMatch) {
          // Verificar se bot é admin
          const botJid = socket.user.id.split(':')[0] + '@s.whatsapp.net';
          const botIsAdmin = groupMetadata.participants
            .find(p => p.id === botJid)?.admin;

          if (botIsAdmin) {
            let message;
            if (blacklistMatch.type === 'global') {
              message = getGlobalBlacklistMessage();
            } else {
              message = getBlacklistRemoveMessage(remoteJid);
            }

            await socket.sendMessage(remoteJid, { text: message });
            // ⚠️ REMOÇÃO REAL — COMENTE PARA TESTAR
            await socket.groupParticipantsUpdate(remoteJid, [userLid], 'remove');

            console.log(`[LISTA NEGRA] Removido: ${userLid} (${blacklistMatch.type})`);
            continue; // Pula o bem-vindo
          } else {
            console.log('[LISTA NEGRA] Bot não é admin, não pode remover');
            // Continua para bem-vindo (não ideal, mas evita falha silenciosa)
          }
        }

        // 2. Alerta para contas LID-only (sem número visível)
        if (!hasPhoneNumber && userLid.endsWith('@lid') && isLidWarningActive(remoteJid)) {
          const alertMsg = getBlacklistAlertMessage(remoteJid);
          const adminJids = groupMetadata.participants
            .filter(p => p.admin)
            .map(p => p.id);
          if (adminJids.length > 0) {
            await socket.sendMessage(remoteJid, {
              text: alertMsg,
              mentions: adminJids
            });
          }
        }

        // 3. Bem-vindo normal
        await handleWelcome({
          socket,
          remoteJid,
          userLid,
          userName,
          mentionNumber,
          displayNumber,
          groupName
        });
      } 
      // 👋 AÇÃO: SAÍDA DE USUÁRIO
      else if (action === "remove") {
        await handleExit({
          socket,
          remoteJid,
          userLid,
          userName,
          mentionNumber,
          displayNumber,
          groupName
        });
      }
    }
  } catch (error) {
    errorLog(`Erro em onGroupParticipantsUpdate: ${error.message}`);
    console.error('❌ ERRO DETALHADO:', error);
  }
}

// === FUNÇÕES AUXILIARES ===

async function checkIfGroupIsActive(remoteJid) {
  const { isActiveGroup } = await import("../utils/database.js");
  return isActiveGroup(remoteJid);
}

function parseParticipants(data) {
  if (!data) return [];
  if (Array.isArray(data)) return data;
  if (typeof data === 'object' && data !== null) return [data];
  if (typeof data === 'string') {    try {
      const parsed = JSON.parse(data);
      return Array.isArray(parsed) ? parsed : [parsed];
    } catch {
      return [data];
    }
  }
  return [];
}

async function getGroupMetadata(socket, remoteJid) {
  try {
    return await socket.groupMetadata(remoteJid);
  } catch (error) {
    console.log('⚠️  Erro ao obter metadados do grupo:', error.message);
    return null;
  }
}

// === FUNÇÕES DE FORMATAÇÃO DE DATA ===

function formatTimestamp(template = 'full') {
  const now = new Date();
  const options = {
    full: 'dd/MM/yyyy HH:mm:ss',
    date: 'dd/MM/yyyy',
    time: 'HH:mm:ss',
    datetime: 'dd/MM/yyyy HH:mm',
    iso: 'yyyy-MM-dd HH:mm:ss'
  };
  const format = options[template] || options.full;
  return format
    .replace('dd', String(now.getDate()).padStart(2, '0'))
    .replace('MM', String(now.getMonth() + 1).padStart(2, '0'))
    .replace('yyyy', now.getFullYear())
    .replace('HH', String(now.getHours()).padStart(2, '0'))
    .replace('mm', String(now.getMinutes()).padStart(2, '0'))
    .replace('ss', String(now.getSeconds()).padStart(2, '0'));
}

// === HANDLE WELCOME ===

async function handleWelcome({ socket, remoteJid, userLid, userName, mentionNumber, displayNumber, groupName }) {
  if (!isActiveWelcomeGroup(remoteJid)) {
    if (DEBUG_RECEIVE_EVENTS) console.log('ℹ️  Boas-vindas ignorado: recurso desativado');
    return;
  }

  let rawMessage = "Olá #nome#! 👋 Bem-vindo(a) ao *#grupo#*!";
  try {    rawMessage = getWelcomeMessage(remoteJid);
  } catch (e) {
    console.log('⚠️  Erro ao obter mensagem personalizada, usando padrão');
  }

  const finalMessage = rawMessage
    .replace(/#nome#/g, `@${mentionNumber}`)
    .replace(/#numero#/g, displayNumber)
    .replace(/#numerodele#/g, `@${mentionNumber}`)
    .replace(/#grupo#/g, groupName)
    .replace(/#nomedogp#/g, groupName)
    .replace(/#timestamp_full#/g, formatTimestamp('full'))
    .replace(/#timestamp_date#/g, formatTimestamp('date'))
    .replace(/#timestamp_time#/g, formatTimestamp('time'))
    .replace(/#timestamp_datetime#/g, formatTimestamp('datetime'))
    .replace(/#timestamp_iso#/g, formatTimestamp('iso'))
    .replace(/#timestamp#/g, formatTimestamp('full'));

  if (DEBUG_SEND_MESSAGES) {
    console.log('📤 ENVIANDO BOAS-VINDAS:', {
      message: finalMessage,
      mentions: [userLid]
    });
  }

  const { buffer, profileImage } = await getProfileImageData(socket, userLid);
  const mentions = [userLid];

  try {
    if (buffer) {
      await socket.sendMessage(remoteJid, {
        image: buffer,
        caption: finalMessage,
        mentions
      });
    } else {
      await socket.sendMessage(remoteJid, {
        text: finalMessage,
        mentions
      });
    }
  } finally {
    if (profileImage && !profileImage.includes("default-user")) {
      try {
        fs.unlinkSync(profileImage);
      } catch (e) {
        // Ignorar erro de exclusão
      }
    }
  }}

// === HANDLE EXIT ===

async function handleExit({ socket, remoteJid, userLid, userName, mentionNumber, displayNumber, groupName }) {
  if (!isActiveExitGroup(remoteJid)) {
    if (DEBUG_RECEIVE_EVENTS) console.log('ℹ️  Despedida ignorada: recurso desativado');
    return;
  }

  let rawMessage = "Até logo, #nome#! 👋";
  try {
    rawMessage = getExitMessage(remoteJid);
  } catch (e) {
    console.log('⚠️  Erro ao obter mensagem de saída, usando padrão');
  }

  const finalMessage = rawMessage
    .replace(/#nome#/g, `@${mentionNumber}`)
    .replace(/#numero#/g, displayNumber)
    .replace(/#numerodele#/g, `@${mentionNumber}`)
    .replace(/#grupo#/g, groupName)
    .replace(/#nomedogp#/g, groupName)
    .replace(/#timestamp_full#/g, formatTimestamp('full'))
    .replace(/#timestamp_date#/g, formatTimestamp('date'))
    .replace(/#timestamp_time#/g, formatTimestamp('time'))
    .replace(/#timestamp_datetime#/g, formatTimestamp('datetime'))
    .replace(/#timestamp_iso#/g, formatTimestamp('iso'))
    .replace(/#timestamp#/g, formatTimestamp('full'));

  if (DEBUG_SEND_MESSAGES) {
    console.log('📤 ENVIANDO DESPEDIDA:', {
      message: finalMessage,
      mentions: [userLid]
    });
  }

  const { buffer, profileImage } = await getProfileImageData(socket, userLid);
  const mentions = [userLid];

  try {
    if (buffer) {
      await socket.sendMessage(remoteJid, {
        image: buffer,
        caption: finalMessage,
        mentions
      });
    } else {
      await socket.sendMessage(remoteJid, {
        text: finalMessage,        mentions
      });
    }
  } finally {
    if (profileImage && !profileImage.includes("default-user")) {
      try {
        fs.unlinkSync(profileImage);
      } catch (e) {
        // Ignorar erro de exclusão
      }
    }
  }
}