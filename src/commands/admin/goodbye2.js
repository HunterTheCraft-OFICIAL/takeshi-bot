import { PREFIX } from "../../config.js";
import { InvalidParameterError, WarningError } from "../../errors/index.js";
import {
  activateExit2Group,
  deactivateExit2Group,
  isActiveExit2Group,
} from "../../utils/database.js";

export default {
  name: "goodbye2",
  description: "Ativo/desativo o recurso de despedidas sem foto no grupo.",
  commands: [
    "goodbye2",
    "tchau2",
    "adeus2",
    "sair2",
    "saida2",
    "despedida2",
    "leave2",
    "bye2",
  ],
  usage: `${PREFIX}goodbye2 (1/0)`,
  handle: async ({ args, sendReply, sendSuccessReact, remoteJid }) => {
    if (!args.length) {
      throw new InvalidParameterError(
        "Você precisa digitar 1 ou 0 (ligar ou desligar)!"
      );
    }
    const goodbye = args[0] == "1";
    const notGoodbye = args[0] == "0";
    if (!goodbye && !notGoodbye) {
      throw new InvalidParameterError(
        "Você precisa digitar 1 ou 0 (ligar ou desligar)!"
      );
    }
    const hasActive = goodbye && isActiveExit2Group(remoteJid);
    const hasInactive = notGoodbye && !isActiveExit2Group(remoteJid);
    if (hasActive || hasInactive) {
      throw new WarningError(
        `O recurso de despedidas sem foto já está ${
          goodbye ? "ativado" : "desativado"
        }!`
      );
    }
    if (goodbye) {
      activateExit2Group(remoteJid);
    } else {
      deactivateExit2Group(remoteJid);
    }
    await sendSuccessReact();
    const context = goodbye ? "ativado" : "desativado";
    await sendReply(`Recurso de despedidas sem foto ${context} com sucesso!`);
  },
};