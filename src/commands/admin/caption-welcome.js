import { PREFIX } from "../../config.js";
import { InvalidParameterError } from "../../errors/index.js";
import { setWelcomeMessage } from "../../utils/database.js";

export default {
  name: "caption-welcome",
  description: "Define ou limpa a legenda personalizada para boas-vindas com foto.",
  commands: ["legendabv", "caption-welcome", "legenda-bemvindo"],
  usage: `${PREFIX}legendabv <mensagem> | ${PREFIX}legendabv 0`,
  handle: async ({ fullArgs, sendReply, sendSuccessReact, remoteJid }) => {
    const args = fullArgs.trim();
    
    if (!args) {
      throw new InvalidParameterError(
        "Você precisa digitar uma mensagem ou 0 para limpar!\n\nExemplo: !legendabv Olá #nome#, bem-vindo ao #grupo#!\nOu: !legendabv 0 (para limpar)"
      );
    }
    
    // Limpar mensagem personalizada
    if (args === "0") {
      setWelcomeMessage(remoteJid, "");
      await sendSuccessReact();
      await sendReply("✅ Legenda de boas-vindas com foto LIMPA! Será usada a mensagem padrão.");
      return;
    }
    
    // Validar se contém pelo menos um placeholder útil
    if (!args.includes("#nome#") && !args.includes("@member")) {
      throw new InvalidParameterError(
        "Sua mensagem deve conter #nome# ou @member para funcionar corretamente!"
      );
    }
    
    setWelcomeMessage(remoteJid, args);
    await sendSuccessReact();
    await sendReply("✅ Legenda de boas-vindas com foto definida com sucesso!");
  },
};