// src/commands/group/dellblacklist.js
import { PREFIX } from "../../config.js";
import { InvalidParameterError, WarningError } from "../../errors/index.js";
import { removeBlacklistEntry } from "../../utils/database.js";
import { onlyNumbers } from "../../utils/index.js";

export default {
  name: "blacklist-remove",
  description: "Remove usuário da lista negra do grupo (por menção ou número).",
  commands: ["tirardalista", "desban"],
  usage: `${PREFIX}tirardalista @usuário\n${PREFIX}tirardalista 5511999999999`,
  handle: async ({ fullArgs, replyLid, mentionedJids, sendReply, sendSuccessReact, remoteJid }) => {
    let targetLid = null;
    let targetNumber = null;

    if (mentionedJids?.[0] || replyLid) {
      targetLid = mentionedJids?.[0] || replyLid;
    } else {
      const cleanNumber = onlyNumbers(fullArgs.trim());
      if (cleanNumber.length < 10) {
        throw new InvalidParameterError(
          `Use:\n${PREFIX}tirardalista @usuário\n${PREFIX}tirardalista 5511999999999`
        );
      }
      targetNumber = cleanNumber;
    }

    const removed = removeBlacklistEntry(remoteJid, targetLid, targetNumber);
    
    if (!removed) {
      throw new WarningError("ℹ️ Usuário/número não encontrado na lista negra deste grupo.");
    }

    await sendSuccessReact();
    await sendReply("✅ Usuário/número removido da lista negra deste grupo!");
  },
};