// src/commands/group/blacklist.js
import { PREFIX } from "../../config.js";
import { InvalidParameterError, WarningError } from "../../errors/index.js";
import { addBlacklistEntry } from "../../utils/database.js";
import { onlyNumbers } from "../../utils/index.js";
import { BOT_LID } from "../../config.js";

export default {
  name: "blacklist-add",
  description: "Adiciona um usuário à lista negra do grupo (impede entrada futura).",
  commands: ["listanegra"],
  usage: `${PREFIX}listanegra @usuário\n${PREFIX}listanegra 5511999999999`,
  handle: async ({ fullArgs, replyLid, mentionedJids, sendReply, sendSuccessReact, remoteJid }) => {
    let targetLid = null;
    let targetNumber = null;

    // Obter alvo por menção ou número
    if (mentionedJids?.[0] || replyLid) {
      targetLid = mentionedJids?.[0] || replyLid;
    } else {
      const cleanNumber = onlyNumbers(fullArgs.trim());
      if (cleanNumber.length >= 10) {
        targetNumber = cleanNumber;
      }
    }

    // Validação: pelo menos um dado deve existir
    if (!targetLid && !targetNumber) {
      throw new InvalidParameterError(
        `Use:\n${PREFIX}listanegra @usuário\n${PREFIX}listanegra 5511999999999`
      );
    }

    // Proteção contra auto-ban do bot
    if (targetLid === BOT_LID || (targetNumber && targetNumber === onlyNumbers(BOT_LID))) {
      throw new WarningError("🤖 Não posso ser adicionado à lista negra!");
    }

    addBlacklistEntry(remoteJid, targetLid, targetNumber);
    await sendSuccessReact();
    await sendReply("✅ Usuário/número adicionado à lista negra deste grupo!\nSerá removido automaticamente ao tentar entrar.");
  },
};