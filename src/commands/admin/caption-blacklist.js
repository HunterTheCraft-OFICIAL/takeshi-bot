// src/commands/moderation/caption-blacklist.js
import { PREFIX } from "../../../config.js";
import { InvalidParameterError } from "../../../errors/index.js";
import { setBlacklistRemoveMessage } from "../../../utils/database.js";

export default {
  name: "caption-blacklist",
  description: "Define ou limpa a mensagem de remoção da lista negra por grupo.",
  commands: ["msgremocao", "caption-blacklist", "mensagemban"],
  usage: `${PREFIX}msgremocao <mensagem> | ${PREFIX}msgremocao 0`,
  handle: async ({ fullArgs, sendReply, sendSuccessReact, remoteJid }) => {
    const args = fullArgs.trim();
    
    if (!args) {
      throw new InvalidParameterError(
        `Digite uma mensagem ou 0 para usar a padrão!\nEx: ${PREFIX}msgremocao 🚫 #nome#, você está banido deste grupo!`
      );
    }
    
    if (args === "0") {
      setBlacklistRemoveMessage(remoteJid, "");
      await sendSuccessReact();
      await sendReply("✅ Mensagem de remoção LIMPA! Será usada a mensagem padrão.");
      return;
    }
    
    // Opcional: exigir placeholder útil
    if (!args.includes("#nome#") && !args.includes("@")) {
      throw new InvalidParameterError(
        "Sua mensagem deve conter #nome# ou @ para identificar o usuário!"
      );
    }
    
    setBlacklistRemoveMessage(remoteJid, args);
    await sendSuccessReact();
    await sendReply("✅ Mensagem de remoção da lista negra definida!");
  },
};