import { PREFIX } from "../../config.js";
import { InvalidParameterError } from "../../errors/index.js";
import { setExitMessage } from "../../utils/database.js";

export default {
  name: "caption-goodbye",
  description: "Define ou limpa a legenda personalizada para despedidas com foto.",
  commands: ["legendasai", "caption-goodbye", "legenda-despedida"],
  usage: `${PREFIX}legendasai <mensagem> | ${PREFIX}legendasai 0`,
  handle: async ({ fullArgs, sendReply, sendSuccessReact, remoteJid }) => {
    const args = fullArgs.trim();
    
    if (!args) {
      throw new InvalidParameterError(
        "Você precisa digitar uma mensagem ou 0 para limpar!\n\nExemplo: !legendasai Até logo #nome#!\nOu: !legendasai 0 (para limpar)"
      );
    }
    
    // Limpar mensagem personalizada
    if (args === "0") {
      setExitMessage(remoteJid, "");
      await sendSuccessReact();
      await sendReply("✅ Legenda de despedidas com foto LIMPA! Será usada a mensagem padrão.");
      return;
    }
    
    // Validar se contém pelo menos um placeholder útil
    if (!args.includes("#nome#") && !args.includes("@member")) {
      throw new InvalidParameterError(
        "Sua mensagem deve conter #nome# ou @member para funcionar corretamente!"
      );
    }
    
    setExitMessage(remoteJid, args);
    await sendSuccessReact();
    await sendReply("✅ Legenda de despedidas com foto definida com sucesso!");
  },
};