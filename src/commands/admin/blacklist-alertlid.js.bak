// src/commands/moderation/blacklist-lid-alert.js
import { PREFIX } from "../../../config.js";
import { InvalidParameterError, WarningError } from "../../../errors/index.js";
import {
  activateLidWarning,
  deactivateLidWarning,
  isLidWarningActive
} from "../../../utils/database.js";

export default {
  name: "blacklist-lid-alert",
  description: "Ativa/desativa alertas para usuários com identidade oculta (LID-only).",
  commands: ["avisolid", "alertalid", "lidalert"],
  usage: `${PREFIX}avisolid 1|0`,
  handle: async ({ args, sendReply, sendSuccessReact, remoteJid, isAdmin }) => {
    if (!isAdmin) {
      throw new WarningError("⚠️ Apenas administradores podem usar este comando!");
    }

    if (!args.length || !["1", "0"].includes(args[0])) {
      throw new InvalidParameterError(
        `Use ${PREFIX}avisolid 1 para ATIVAR ou ${PREFIX}avisolid 0 para DESATIVAR.`
      );
    }

    const shouldActivate = args[0] === "1";
    const currentlyActive = isLidWarningActive(remoteJid);

    if (shouldActivate && currentlyActive) {
      throw new WarningError("ℹ️ O alerta para identidade oculta já está ATIVADO!");
    }
    if (!shouldActivate && !currentlyActive) {
      throw new WarningError("ℹ️ O alerta para identidade oculta já está DESATIVADO!");
    }

    if (shouldActivate) {
      activateLidWarning(remoteJid);
    } else {
      deactivateLidWarning(remoteJid);
    }

    await sendSuccessReact();
    await sendReply(
      shouldActivate 
        ? "✅ Alerta para usuários com identidade oculta ATIVADO!\nAdmins receberão notificação ao entrar."
        : "✅ Alerta para usuários com identidade oculta DESATIVADO."
    );
  },
};