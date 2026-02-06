// src/commands/blacklist.js
import { PREFIX } from "../../config.js";
import { InvalidParameterError, WarningError } from "../../errors/index.js";
import { addBlacklistEntry, getBlacklistEntries } from "../../utils/database.js";
import { BOT_LID } from "../../config.js";

export default {
  name: "blacklist-add",
  description: "Adiciona um usuário à lista negra do grupo atual.",
  commands: ["listanegra", "ban", "blacklist"],
  usage: `${PREFIX}listanegra @usuário`,
  handle: async ({ replyLid, mentionedJids, sendReply, sendSuccessReact, remoteJid }) => {
    const targetJid = mentionedJids?.[0] || replyLid;
    if (!targetJid) {
      throw new InvalidParameterError(
        `Mencione um usuário ou responda sua mensagem!\nEx: ${PREFIX}listanegra @usuário`
      );
    }

    if (targetJid === BOT_LID) {
      throw new WarningError("🤖 Não posso me banir!");
    }

    const currentList = getBlacklistEntries(remoteJid);
    if (currentList.some(entry => entry.jid === targetJid)) {
      throw new WarningError("🚫 Este usuário já está na lista negra deste grupo!");
    }

    addBlacklistEntry(remoteJid, targetJid);
    await sendSuccessReact();
    await sendReply("✅ Usuário adicionado à lista negra deste grupo!\nSerá removido automaticamente ao tentar entrar.");
  },
};