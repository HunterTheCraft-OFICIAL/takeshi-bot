import { PREFIX } from "../../config.js";
import { InvalidParameterError } from "../../errors/index.js";
import { setExit2Message } from "../../utils/database.js";

export default {
  name: "caption-goodbye2",
  description: "Define ou limpa a legenda personalizada para despedidas sem foto.",
  commands: ["legendasai2", "caption-goodbye2", "legenda-despedida2"],
  usage: `${PREFIX}legendasai2 <mensagem> | ${PREFIX}legendasai2 0`,
  handle: async ({ fullArgs, sendReply, sendSuccessReact, remoteJid }) => {
    const args = fullArgs.trim();
    
    if (!args) {
      throw new InvalidParameterError(
        "Você precisa digitar uma mensagem ou 0 para limpar!\n\nExemplo: !legendasai2 Até logo #nome#!\nOu: !legendasai2 0 (para limpar)"
      );
    }
    
    // Limpar mensagem personalizada
    if (args === "0") {
      setExit2Message(remoteJid, "");
      await sendSuccessReact();
      await sendReply("✅ Legenda de despedidas sem foto LIMPA! Será usada a mensagem padrão.");
      return;
    }
    
    // Validar se contém pelo menos um placeholder útil
    if (!args.includes("#nome#") && !args.includes("@member")) {
      throw new InvalidParameterError(
        "Sua mensagem deve conter #nome# ou @member para funcionar corretamente!"
      );
    }
    
    setExit2Message(remoteJid, args);
    await sendSuccessReact();
    await sendReply("✅ Legenda de despedidas sem foto definida com sucesso!");
  },
};