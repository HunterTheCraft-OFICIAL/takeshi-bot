import { PREFIX } from "../../config.js";
import { InvalidParameterError, WarningError } from "../../errors/index.js";
import {
  activateExitGroup,
  deactivateExitGroup,
  isActiveExitGroup,
} from "../../utils/database.js";

export default {
  name: "goodbye",
  description: "Ativo/desativo o recurso de despedidas com foto no grupo.",
  commands: [
    "goodbye",
    "tchau",
    "adeus",
    "sair",
    "saida",
    "despedida",
    "leave",
    "bye",
  ],
  usage: `${PREFIX}goodbye (1/0)`,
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
    const hasActive = goodbye && isActiveExitGroup(remoteJid);
    const hasInactive = notGoodbye && !isActiveExitGroup(remoteJid);
    if (hasActive || hasInactive) {
      throw new WarningError(
        `O recurso de despedidas com foto já está ${
          goodbye ? "ativado" : "desativado"
        }!`
      );
    }
    if (goodbye) {
      activateExitGroup(remoteJid);
    } else {
      deactivateExitGroup(remoteJid);
    }
    await sendSuccessReact();
    const context = goodbye ? "ativado" : "desativado";
    await sendReply(`Recurso de despedidas com foto ${context} com sucesso!`);
  },
};