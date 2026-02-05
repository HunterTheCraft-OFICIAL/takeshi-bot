// src/commands/moderation/blacklist-remove.js
import { PREFIX } from "../../../config.js";
import { InvalidParameterError, WarningError } from "../../../errors/index.js";
import { removeBlacklistEntry, getBlacklistEntries } from "../../../utils/database.js";

export default {
  name: "blacklist-remove",
  description: "Remove um usuário da lista negra do grupo atual.",
  commands: ["tirardalista", "desban", "unblacklist"],
  usage: `${PREFIX}tirardalista @usuário`,
  handle: async ({ replyLid, mentionedJids, sendReply, sendSuccessReact, remoteJid, isAdmin }) => {
    if (!isAdmin) {
      throw new WarningError("⚠️ Apenas administradores podem usar este comando!");
    }

    const targetJid = mentionedJids?.[0] || replyLid;
    if (!targetJid) {
      throw new InvalidParameterError(
        `Mencione um usuário ou responda sua mensagem!\nEx: ${PREFIX}tirardalista @usuário`
      );
    }

    const currentList = getBlacklistEntries(remoteJid);
    if (!currentList.some(entry => entry.jid === targetJid)) {
      throw new WarningError("ℹ️ Este usuário não está na lista negra deste grupo.");
    }

    removeBlacklistEntry(remoteJid, targetJid);
    await sendSuccessReact();
    await sendReply("✅ Usuário removido da lista negra deste grupo!");
  },
};