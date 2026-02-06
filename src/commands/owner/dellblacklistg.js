// src/commands/owner/dellblacklistg.js
import { PREFIX } from "../../config.js";
import { InvalidParameterError, WarningError } from "../../errors/index.js";
import { removeGlobalBlacklistEntry } from "../../utils/database.js";
import { onlyNumbers } from "../../utils/index.js";
import { OWNER_LID } from "../../config.js";

export default {
  name: "blacklist-global-remove",
  description: "Remove usuário da lista negra GLOBAL (por número).",
  commands: ["tirardalistag", "desbanglobal"],
  usage: `${PREFIX}tirardalistag 5511999999999`,
  handle: async ({ fullArgs, sendReply, sendSuccessReact, userLid }) => {
    if (userLid !== OWNER_LID) {
      throw new WarningError("🔐 Apenas o dono do bot pode usar este comando!");
    }

    const cleanNumber = onlyNumbers(fullArgs.trim());
    if (cleanNumber.length < 10) {
      throw new InvalidParameterError(`Use: ${PREFIX}tirardalistag 5511999999999`);
    }

    const removed = removeGlobalBlacklistEntry(null, cleanNumber);
    
    if (!removed) {
      throw new WarningError("ℹ️ Número não encontrado na lista negra global.");
    }

    await sendSuccessReact();
    await sendReply("✅ Número removido da LISTA NEGRA GLOBAL!");
  },
};