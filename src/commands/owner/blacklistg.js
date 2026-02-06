// src/commands/owner/blacklistg.js
import { PREFIX } from "../../config.js";
import { InvalidParameterError, WarningError } from "../../errors/index.js";
import { addGlobalBlacklistEntry } from "../../utils/database.js";
import { onlyNumbers } from "../../utils/index.js";
import { BOT_LID, OWNER_LID } from "../../config.js";

export default {
  name: "blacklist-global-add",
  description: "Adiciona um número à lista negra GLOBAL (todos os grupos).",
  commands: ["listanegrag"],
  usage: `${PREFIX}listanegrag 5511999999999`,
  handle: async ({ fullArgs, sendReply, sendSuccessReact, userLid }) => {
    if (userLid !== OWNER_LID) {
      throw new WarningError("🔐 Apenas o dono do bot pode usar este comando!");
    }

    const cleanNumber = onlyNumbers(fullArgs.trim());
    if (cleanNumber.length < 10) {
      throw new InvalidParameterError(`Use: ${PREFIX}listanegrag 5511999999999`);
    }

    if (cleanNumber === onlyNumbers(BOT_LID)) {
      throw new WarningError("🤖 Não posso ser adicionado à lista negra global!");
    }

    addGlobalBlacklistEntry(null, cleanNumber);
    await sendSuccessReact();
    await sendReply("✅ Número adicionado à LISTA NEGRA GLOBAL!\nSerá removido de todos os grupos onde o bot for admin.");
  },
};