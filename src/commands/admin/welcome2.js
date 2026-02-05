import { PREFIX } from "../../config.js";
import { InvalidParameterError, WarningError } from "../../errors/index.js";
import {
  activateWelcome2Group,
  deactivateWelcome2Group,
  isActiveWelcome2Group,
} from "../../utils/database.js";

export default {
  name: "welcome2",
  description: "Ativo/desativo o recurso de boas-vindas sem foto no grupo.",
  commands: [
    "welcome2",
    "bemvindo2",
    "boasvinda2",
    "boasvindas2",
    "boavinda2",
    "boavindas2",
    "welkom2",
    "welkon2",
  ],
  usage: `${PREFIX}welcome2 (1/0)`,
  handle: async ({ args, sendReply, sendSuccessReact, remoteJid }) => {
    if (!args.length) {
      throw new InvalidParameterError(
        "Você precisa digitar 1 ou 0 (ligar ou desligar)!"
      );
    }
    const welcome = args[0] == "1";
    const notWelcome = args[0] == "0";
    if (!welcome && !notWelcome) {
      throw new InvalidParameterError(
        "Você precisa digitar 1 ou 0 (ligar ou desligar)!"
      );
    }
    const hasActive = welcome && isActiveWelcome2Group(remoteJid);
    const hasInactive = notWelcome && !isActiveWelcome2Group(remoteJid);
    if (hasActive || hasInactive) {
      throw new WarningError(
        `O recurso de boas-vindas sem foto já está ${
          welcome ? "ativado" : "desativado"
        }!`
      );
    }
    if (welcome) {
      activateWelcome2Group(remoteJid);
    } else {
      deactivateWelcome2Group(remoteJid);
    }
    await sendSuccessReact();
    const context = welcome ? "ativado" : "desativado";
    await sendReply(`Recurso de boas-vindas sem foto ${context} com sucesso!`);
  },
};