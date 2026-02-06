/**
 * Interceptadores diversos.
 *
 * @author Dev Gui
 */
import { messageHandler } from "./messageHandler.js";
import { onGroupParticipantsUpdate } from "./onGroupParticipantsUpdate.js";
import { onMessagesUpsert } from "./onMesssagesUpsert.js";

export { messageHandler, onGroupParticipantsUpdate, onMessagesUpsert };

import { delay } from "baileys";
import { OWNER_LID, BOT_LID } from "../config.js";
import { getPrefix } from "../utils/database.js";

export function verifyPrefix(prefix, groupJid) {
  const groupPrefix = getPrefix(groupJid);
  return groupPrefix === prefix;
}

export function hasTypeAndCommand({ type, command }) {
  return !!type && !!command;
}

export function isLink(text) {
  const cleanText = text.trim();

  if (/^\d+$/.test(cleanText)) {
    return false;
  }

  if (/[.]{2,3}/.test(cleanText)) {
    return false;
  }

  const ipPattern =
    /^(25[0-5]|2[0-4][0-9]|[01]?[0-9][0-9]?)\.(25[0-5]|2[0-4][0-9]|[01]?[0-9][0-9]?)\.(25[0-5]|2[0-4][0-9]|[01]?[0-9][0-9]?)\.(25[0-5]|2[0-4][0-9]|[01]?[0-9][0-9]?)$/;

  if (ipPattern.test(cleanText.split("/")[0])) {
    return true;
  }

  const urlPattern =
    /(https?:\/\/)?(www\.)?[a-zA-Z0-9]([a-zA-Z0-9-]*[a-zA-Z0-9])?(\.[a-zA-Z0-9]([a-zA-Z0-9-]*[a-zA-Z0-9])?)*\.[a-zA-Z]{2,}(\/[^\s]*)?/g;

  const matches = cleanText.match(urlPattern);

  if (!matches || matches.length === 0) {
    return false;
  }
  const fileExtensions =
    /\.(txt|pdf|doc|docx|xls|xlsx|ppt|pptx|zip|rar|exe|jpg|jpeg|png|gif|mp4|mp3|avi)$/i;

  return matches.some((match) => {
    const cleanMatch = match.replace(/^https?:\/\//, "").replace(/^www\./, "");

    const matchIndex = cleanText.indexOf(match);

    const beforeMatch = cleanText.substring(0, matchIndex);

    const afterMatch = cleanText.substring(matchIndex + match.length);

    const charBefore = beforeMatch.slice(-1);

    const charAfter = afterMatch.slice(0, 1);

    if (
      charBefore &&
      /[a-zA-Z0-9]/.test(charBefore) &&
      !/[\s\.\,\:\;\!\?\(\)\[\]\{\}]/.test(charBefore)
    ) {
      return false;
    }

    if (
      charAfter &&
      /[a-zA-Z0-9]/.test(charAfter) &&
      !/[\s\.\,\:\;\!\?\(\)\[\]\{\}\/]/.test(charAfter)
    ) {
      return false;
    }

    if (/\s/.test(cleanMatch)) {
      return false;
    }

    if (fileExtensions.test(cleanMatch)) {
      return false;
    }

    const domainPart = cleanMatch.split("/")[0];
    if (domainPart.split(".").length < 2) {
      return false;
    }

    const parts = domainPart.split(".");
    const extension = parts[parts.length - 1];
    if (extension.length < 2) {
      return false;    }

    try {
      const url = new URL("https://" + cleanMatch);
      return url.hostname.includes(".") && url.hostname.length > 4;
    } catch {
      return false;
    }
  });
}

export async function isAdmin({ remoteJid, userLid, socket }) {
  const { participants, owner } = await socket.groupMetadata(remoteJid);

  const participant = participants.find(
    (participant) => participant.id === userLid
  );

  if (!participant) {
    return userLid === OWNER_LID;
  }

  const isOwner = userLid === owner || participant.admin === "superadmin";
  const isAdmin = participant.admin === "admin";

  return isOwner || isAdmin;
}

/**
 * Verifica se o BOT é administrador do grupo.
 * Usa a identidade real do bot (número) e a lógica oficial do Takeshi.
 */
export async function isBotAdmin({ remoteJid, socket }) {
  // Obter o JID real do bot (pode ser número ou LID)
  const fullBotId = socket.user.id;
  let botJids = [];
  
  // Sempre adicionar o número (se existir)
  if (fullBotId.includes('@s.whatsapp.net')) {
    const numberJid = fullBotId.split(':')[0];
    botJids.push(numberJid);
  }
  
  // Adicionar LID se estiver configurado no config.js
  if (BOT_LID) {
    botJids.push(BOT_LID);
  }
  
  // Também tentar extrair LID do próprio ID (caso seja LID-only)
  if (fullBotId.includes('@lid')) {
    const lidFromId = fullBotId.split(':')[0];
    if (!botJids.includes(lidFromId)) {
      botJids.push(lidFromId);
    }
  }

  const { participants } = await socket.groupMetadata(remoteJid);
  
  // DEBUG
  console.log('🔍 [BOT ADMIN] Procurando por:', botJids);
  console.log('👥 [GRUPO] Participantes:', participants.map(p => p.id));
  
  // Verificar se QUALQUER um dos JIDs do bot está no grupo como admin
  for (const botJid of botJids) {
    const participant = participants.find(p => p.id === botJid);
    if (participant && (participant.admin === "admin" || participant.admin === "superadmin")) {
      console.log('✅ [BOT ADMIN] Encontrado como admin:', botJid);
      return true;
    }
  }
  
  console.log('❌ [BOT ADMIN] Nenhum JID do bot encontrado como admin');
  return false;
}

//↑↑↑

export function isBotOwner({ userLid }) {
  return userLid === OWNER_LID;
}

export async function checkPermission({ type, socket, userLid, remoteJid }) {
  if (type === "member") {
    return true;
  }

  try {
    await delay(500);

    const { participants, owner } = await socket.groupMetadata(remoteJid);

    const participant = participants.find(
      (participant) => participant.id === userLid
    );

    if (!participant) {
      return false;
    }

    const isBotOwner = userLid === OWNER_LID;
    const isOwner = userLid === owner || participant.admin === "superadmin";
    const isAdmin = isOwner || participant.admin === "admin";

    const ownerStillInGroup = participants.some(
      (participant) => participant.id === owner
    );

    const hasSuperAdmin = participants.some(
      (participant) => participant.admin === "superadmin"
    );

    if (type === "admin") {
      return isOwner || isAdmin || isBotOwner;
    }

    if (type === "owner") {
      if (isBotOwner) {
        return true;
      }

      if (isOwner) {
        return true;
      }

      if (!ownerStillInGroup || !hasSuperAdmin) {
        return isAdmin;
      }
      return false;
    }

    return false;
  } catch (error) {
    return false;
  }
}