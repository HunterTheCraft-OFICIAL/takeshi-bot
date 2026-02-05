// src/commands/moderation/caption-blacklistalertlid.js
import { PREFIX } from "../../../config.js";
import { InvalidParameterError } from "../../../errors/index.js";
import { setBlacklistAlertMessage } from "../../../utils/database.js";

export default {
  name: "caption-blacklistalertlid",
  description: "Define a mensagem de alerta para usuários com identidade oculta (LID-only).",
  commands: ["msgalertalid", "caption-blacklistalertlid", "mensagemalertalid"],
  usage: `${PREFIX}msgalertalid <mensagem> | ${PREFIX}msgalertalid 0`,
  handle: async ({ fullArgs, sendReply, sendSuccessReact, remoteJid }) => {
    const args = fullArgs.trim();
    
    if (!args) {
      throw new InvalidParameterError(
        `Digite uma mensagem ou 0 para usar a padrão!\nEx: ${PREFIX}msgalertalid ⚠️ Admins: usuário oculto entrou (#numero#).`
      );
    }
    
    if (args === "0") {
      setBlacklistAlertMessage(remoteJid, "");
      await sendSuccessReact();
      await sendReply("✅ Mensagem de alerta LID-only LIMPA! Será usada a padrão.");
      return;
    }
    
    setBlacklistAlertMessage(remoteJid, args);
    await sendSuccessReact();
    await sendReply("✅ Mensagem de alerta para identidade oculta definida!");
  },
};