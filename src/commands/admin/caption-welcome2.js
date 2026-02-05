import { PREFIX } from "../../config.js";
import { InvalidParameterError } from "../../errors/index.js";
import { setWelcome2Message } from "../../utils/database.js";

export default {
  name: "caption-welcome2",
  description: "Define ou limpa a legenda personalizada para boas-vindas sem foto.",
  commands: ["legendabv2", "caption-welcome2", "legenda-bemvindo2"],
  usage: `${PREFIX}legendabv2 <mensagem> | ${PREFIX}legendabv2 0`,
  handle: async ({ fullArgs, sendReply, sendSuccessReact, remoteJid }) => {
    const args = fullArgs.trim();
    
    if (!args) {
      throw new InvalidParameterError(
        "Você precisa digitar uma mensagem ou 0 para limpar!\n\nExemplo: !legendabv2 Olá #nome#, bem-vindo ao #grupo#!\nOu: !legendabv2 0 (para limpar)"
      );
    }
    
    // Limpar mensagem personalizada
    if (args === "0") {
      setWelcome2Message(remoteJid, "");
      await sendSuccessReact();
      await sendReply("✅ Legenda de boas-vindas sem foto LIMPA! Será usada a mensagem padrão.");
      return;
    }
    
    // Validar se contém pelo menos um placeholder útil
    if (!args.includes("#nome#") && !args.includes("@member")) {
      throw new InvalidParameterError(
        "Sua mensagem deve conter #nome# ou @member para funcionar corretamente!"
      );
    }
    
    setWelcome2Message(remoteJid, args);
    await sendSuccessReact();
    await sendReply("✅ Legenda de boas-vindas sem foto definida com sucesso!");
  },
};