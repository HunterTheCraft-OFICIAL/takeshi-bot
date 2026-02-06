// src/commands/caption-blacklistg.js
import { PREFIX } from "../../config.js";
import { InvalidParameterError, WarningError } from "../../errors/index.js";
import { setGlobalBlacklistMessage } from "../../utils/database.js";
import { OWNER_LID } from "../../config.js";

export default {
  name: "caption-blacklistg",
  description: "Define a mensagem de remoção da lista negra GLOBAL.",
  commands: ["msgglobalban", "caption-blacklistg", "mensagembanglobal"],
  usage: `${PREFIX}msgglobalban <mensagem> | ${PREFIX}msgglobalban 0`,
  handle: async ({ fullArgs, sendReply, sendSuccessReact, userLid }) => {
    if (userLid !== OWNER_LID) {
      throw new WarningError("🔐 Apenas o dono do bot pode alterar a mensagem global!");
    }

    const args = fullArgs.trim();
    if (!args) {
      throw new InvalidParameterError(
        `Digite uma mensagem ou 0 para usar a padrão!\nEx: ${PREFIX}msgglobalban 🌍 #nome# está banido globalmente!`
      );
    }
    
    if (args === "0") {
      setGlobalBlacklistMessage("");
      await sendSuccessReact();
      await sendReply("✅ Mensagem global LIMPA! Será usada a padrão.");
      return;
    }
    
    if (!args.includes("#nome#") && !args.includes("@")) {
      throw new InvalidParameterError(
        "Sua mensagem deve conter #nome# ou @ para identificar o usuário!"
      );
    }
    
    setGlobalBlacklistMessage(args);
    await sendSuccessReact();
    await sendReply("✅ Mensagem de banimento global definida!");
  },
};