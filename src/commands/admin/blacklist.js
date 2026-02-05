// src/commands/moderation/blacklist-add.js
import { PREFIX } from "../../../config.js";
import { InvalidParameterError, WarningError } from "../../../errors/index.js";
import { addBlacklistEntry, getBlacklistEntries } from "../../../utils/database.js";

export default {
  name: "blacklist-add",
  description: "Adiciona um usuário à lista negra do grupo atual.",
  commands: ["listanegra", "ban", "blacklist"],
  usage: `${PREFIX}listanegra @usuário`,
  handle: async ({ replyLid, mentionedJids, sendReply, sendSuccessReact, remoteJid, isAdmin, isOwner }) => {
    // Verificar se é admin do grupo
    if (!isAdmin) {
      throw new WarningError("⚠️ Apenas administradores podem usar este comando!");
    }

    // Obter JID alvo
    const targetJid = mentionedJids?.[0] || replyLid;
    if (!targetJid) {
      throw new InvalidParameterError(
        `Mencione um usuário ou responda sua mensagem!\nEx: ${PREFIX}listanegra @usuário`
      );
    }

    // Evitar banir a si mesmo ou o bot
    const botJid = (await import("../../../app.js")).default.user.id.split(":")[0] + "@s.whatsapp.net";
    if (targetJid === botJid) {
      throw new WarningError("🤖 Não posso me banir!");
    }
    if (targetJid === remoteJid.split("@")[0] + "@s.whatsapp.net") {
      throw new WarningError("👤 Você não pode se banir com este comando!");
    }

    // Verificar se já está banido
    const currentList = getBlacklistEntries(remoteJid);
    if (currentList.some(entry => entry.jid === targetJid)) {
      throw new WarningError("🚫 Este usuário já está na lista negra deste grupo!");
    }

    // Adicionar à lista
    addBlacklistEntry(remoteJid, targetJid);
    await sendSuccessReact();
    await sendReply("✅ Usuário adicionado à lista negra deste grupo!\nSerá removido automaticamente ao tentar entrar.");
  },
};