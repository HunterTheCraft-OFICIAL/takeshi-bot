// src/commands/moderation/blacklist-global.js
import { PREFIX } from "../../../config.js";
import { InvalidParameterError, WarningError } from "../../../errors/index.js";
import { addGlobalBlacklistEntry, getGlobalBlacklist } from "../../../utils/database.js";

export default {
  name: "blacklist-global",
  description: "Adiciona um usuário à lista negra GLOBAL (todos os grupos).",
  commands: ["listanegrag", "banglobal", "blacklistg"],
  usage: `${PREFIX}listanegrag @usuário`,
  handle: async ({ replyLid, mentionedJids, sendReply, sendSuccessReact, isOwner }) => {
    if (!isOwner) {
      throw new WarningError("🔐 Apenas o dono do bot pode usar este comando!");
    }

    const targetJid = mentionedJids?.[0] || replyLid;
    if (!targetJid) {
      throw new InvalidParameterError(
        `Mencione um usuário ou responda sua mensagem!\nEx: ${PREFIX}listanegrag @usuário`
      );
    }

    const globalList = getGlobalBlacklist();
    if (globalList.some(entry => entry.jid === targetJid)) {
      throw new WarningError("🚫 Este usuário já está na lista negra GLOBAL!");
    }

    addGlobalBlacklistEntry(targetJid);
    await sendSuccessReact();
    await sendReply("✅ Usuário adicionado à LISTA NEGRA GLOBAL!\nSerá removido de TODOS os grupos onde o bot for admin.");
  },
};