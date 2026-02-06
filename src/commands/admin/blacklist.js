import { PREFIX } from "../../config.js";
import { InvalidParameterError, WarningError } from "../../errors/index.js";
import { addBlacklistEntry } from "../../utils/database.js";
import { onlyNumbers } from "../../utils/index.js";
import { BOT_LID } from "../../config.js";

export default {
  name: "blacklist-add",
  description: "Adiciona usuário à lista negra do grupo (por menção ou número).",
  commands: ["listanegra", "blacklist", "blacklist-add"],
  usage: `${PREFIX}listanegra @usuário\n${PREFIX}listanegra 5511999999999`,
  handle: async ({ fullArgs, replyLid, mentionedJids, sendReply, sendSuccessReact, remoteJid }) => {
    let targetLid = null;
    let targetNumber = null;

    if (mentionedJids?.[0] || replyLid) {
      targetLid = mentionedJids?.[0] || replyLid;
    } else {
      const cleanNumber = onlyNumbers(fullArgs.trim());
      if (cleanNumber.length < 10) {
        throw new InvalidParameterError(
          `Use:\n${PREFIX}listanegra @usuário\n${PREFIX}listanegra 5511999999999`
        );
      }
      targetNumber = cleanNumber;
    }

    if (targetLid === BOT_LID) {
      throw new WarningError("🤖 Não posso me banir!");
    }

    addBlacklistEntry(remoteJid, targetLid, targetNumber);
    await sendSuccessReact();
    await sendReply("✅ Usuário/número adicionado à lista negra deste grupo!");
  },
};