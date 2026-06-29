#!/usr/bin/env node
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const TEXT_EXTENSIONS = new Set([".ts", ".tsx", ".mts", ".json", ".md", ".mjs"]);

const REPLACEMENTS = [
  ["BotComment", "CharacterComment"],
  ["BotLike", "CharacterLike"],
  ["BotTip", "CharacterTip"],
  ["BotCardData", "CharacterCardData"],
  ["BotStatusBadges", "CharacterStatusBadges"],
  ["BotMetaLine", "CharacterMetaLine"],
  ["BotVariablesReference", "CharacterVariablesReference"],
  ["BotImageUpload", "CharacterImageUpload"],
  ["BotCoverImage", "CharacterCoverImage"],
  ["BotLikeButton", "CharacterLikeButton"],
  ["BotCreatorCard", "CharacterCreatorCard"],
  ["BotCommentsSection", "CharacterCommentsSection"],
  ["BotSocialActions", "CharacterSocialActions"],
  ["BotSummaryCard", "CharacterSummaryCard"],
  ["BotsAdminClient", "CharactersAdminClient"],
  ["BotDetailData", "CharacterDetailData"],
  ["BotFormValues", "CharacterFormValues"],
  ["BotForm", "CharacterForm"],
  ["BotDetail", "CharacterDetail"],
  ["BotList", "CharacterList"],
  ["BotCard", "CharacterCard"],
  ["BotAvatar", "CharacterAvatar"],
  ["listAdminBots", "listAdminCharacters"],
  ["updateAdminBot", "updateAdminCharacter"],
  ["deleteAdminBot", "deleteAdminCharacter"],
  ["ListAdminBotsParams", "ListAdminCharactersParams"],
  ["PublicBotFilters", "PublicCharacterFilters"],
  ["CreateBotInput", "CreateCharacterInput"],
  ["UpdateBotInput", "UpdateCharacterInput"],
  ["createBotSchema", "createCharacterSchema"],
  ["updateBotSchema", "updateCharacterSchema"],
  ["createBot", "createCharacter"],
  ["updateBot", "updateCharacter"],
  ["deleteBot", "deleteCharacter"],
  ["getBotById", "getCharacterById"],
  ["getBotsByCreator", "getCharactersByCreator"],
  ["getPublicBots", "getPublicCharacters"],
  ["getFeaturedBots", "getFeaturedCharacters"],
  ["enrichBotsWithLikes", "enrichCharactersWithLikes"],
  ["getBot", "getCharacter"],
  ["isNewBot", "isNewCharacter"],
  ["discoverBotEditPath", "discoverCharacterEditPath"],
  ["discoverBotPath", "discoverCharacterPath"],
  ["uploadBotImage", "uploadCharacterImage"],
  ["VariableContextBotInput", "VariableContextCharacterInput"],
  ["FeaturedBotsSection", "FeaturedCharactersSection"],
  ["featured-bots-section", "featured-characters-section"],
  ["bots-admin-client", "characters-admin-client"],
  ["bot-variables-reference", "character-variables-reference"],
  ["bot-summary-card", "character-summary-card"],
  ["bot-social-actions", "character-social-actions"],
  ["bot-comments-section", "character-comments-section"],
  ["bot-meta-badges", "character-meta-badges"],
  ["bot-like-button", "character-like-button"],
  ["bot-cover-image", "character-cover-image"],
  ["bot-creator-card", "character-creator-card"],
  ["bot-image-upload", "character-image-upload"],
  ["bot-detail", "character-detail"],
  ["bot-form", "character-form"],
  ["bot-list", "character-list"],
  ["bot-card", "character-card"],
  ["bot-avatar", "character-avatar"],
  ["characterId", "characterId"],
  ["botId", "characterId"],
  ["botName", "characterName"],
  ["/api/admin/bots", "/api/admin/characters"],
  ["/api/bots", "/api/characters"],
  ["/api/media/bots/", "/api/media/characters/"],
  ["/uploads/bots/", "/uploads/characters/"],
  ["/admin/discover", "/admin/characters"],
  ["@/lib/admin/bots", "@kawaii/core/admin/characters"],
  ["@/lib/bot", "@kawaii/core/characters"],
  ["@/lib/chat", "@kawaii/core/chat"],
  ["@/lib/persona", "@kawaii/core/persona"],
  ["@/lib/billing", "@kawaii/core/billing"],
  ["@/lib/credits", "@kawaii/core/credits"],
  ["@/lib/subscriptions", "@kawaii/core/subscriptions"],
  ["@/lib/user", "@kawaii/core/user"],
  ["@/lib/admin", "@kawaii/core/admin"],
  ["@/lib/ai-gateway", "@kawaii/core/ai-gateway"],
  ["@/lib/storage", "@kawaii/core/storage"],
  ["@/lib/email", "@kawaii/core/email"],
  ["@/lib/moderation", "@kawaii/core/moderation"],
  ["@/lib/marketing", "@kawaii/core/marketing"],
  ["@/lib/validation", "@kawaii/core/validation"],
  ["@/lib/creator", "@kawaii/core/creator"],
  ["@/lib/discover", "@kawaii/core/navigation"],
  ["@/lib/brand", "@kawaii/core/config/brand"],
  ["@/lib/db", "@kawaii/db"],
  ["@/lib/load-env", "@kawaii/db"],
  ["@/components/bots/", "@/components/characters/"],
  ["@/components/dashboard/", "@/components/creator/"],
  ["prisma.botLike", "prisma.characterLike"],
  ["prisma.botComment", "prisma.characterComment"],
  ["prisma.botTip", "prisma.characterTip"],
  ["prisma.bot", "prisma.character"],
  ["include: { bot:", "include: { character:"],
  ["select: { bot:", "select: { character:"],
  ["conversation.bot", "conversation.character"],
];

function walk(dir, files = []) {
  if (!fs.existsSync(dir)) return files;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (["node_modules", ".next", ".git"].includes(entry.name)) continue;
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) walk(full, files);
    else if (TEXT_EXTENSIONS.has(path.extname(entry.name))) files.push(full);
  }
  return files;
}

const dirs = [
  path.join(root, "packages/core"),
  path.join(root, "apps/web"),
  path.join(root, "tests"),
  path.join(root, "apps/discord"),
  path.join(root, "apps/mobile"),
];

for (const file of dirs.flatMap((d) => walk(d))) {
  let content = fs.readFileSync(file, "utf8");
  const original = content;
  for (const [from, to] of REPLACEMENTS) content = content.split(from).join(to);
  if (file.includes(`${path.sep}packages${path.sep}core${path.sep}`)) {
    content = content.replace(/@kawaii\/core\//g, "@/");
  }
  if (content !== original) fs.writeFileSync(file, content, "utf8");
}

console.log("Text replacements complete.");
