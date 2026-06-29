#!/usr/bin/env node
/**
 * One-time restructure: fix imports and rename Bot -> Character across the monorepo.
 */
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

const TEXT_EXTENSIONS = new Set([".ts", ".tsx", ".mts", ".json", ".md", ".mjs"]);

const REPLACEMENTS = [
  // Longer tokens first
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
  ["getBot", "getCharacter"],
  ["getBotById", "getCharacterById"],
  ["getBotsByCreator", "getCharactersByCreator"],
  ["getPublicBots", "getPublicCharacters"],
  ["getFeaturedBots", "getFeaturedCharacters"],
  ["enrichBotsWithLikes", "enrichCharactersWithLikes"],
  ["isNewBot", "isNewCharacter"],
  ["discoverBotPath", "discoverCharacterPath"],
  ["discoverBotEditPath", "discoverCharacterEditPath"],
  ["uploadBotImage", "uploadCharacterImage"],
  ["VariableContextBotInput", "VariableContextCharacterInput"],
  ["buildFirstMessageVariableContext", "buildFirstMessageVariableContext"],
  ["featured-bots-section", "featured-characters-section"],
  ["FeaturedBotsSection", "FeaturedCharactersSection"],
  ["bot-meta-badges", "character-meta-badges"],
  ["bot-summary-card", "character-summary-card"],
  ["bots-admin-client", "characters-admin-client"],
  ["bot-avatar", "character-avatar"],
  ["botId", "characterId"],
  ["botName", "characterName"],
  ["/api/admin/bots", "/api/admin/characters"],
  ["/api/bots", "/api/characters"],
  ["/api/media/bots/", "/api/media/characters/"],
  ["/uploads/bots/", "/uploads/characters/"],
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
  ["@/lib/", "@kawaii/core/"],
  ["prisma.bot", "prisma.character"],
  ["prisma.botLike", "prisma.characterLike"],
  ["prisma.botComment", "prisma.characterComment"],
  ["prisma.botTip", "prisma.characterTip"],
  ["include: { bot:", "include: { character:"],
  ["select: { bot:", "select: { character:"],
];

function walk(dir, files = []) {
  if (!fs.existsSync(dir)) return files;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (entry.name === "node_modules" || entry.name === ".next" || entry.name === ".git") continue;
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) walk(full, files);
    else if (TEXT_EXTENSIONS.has(path.extname(entry.name))) files.push(full);
  }
  return files;
}

function renamePath(from, to) {
  if (fs.existsSync(from) && !fs.existsSync(to)) {
    fs.renameSync(from, to);
    console.log(`Renamed: ${from} -> ${to}`);
  }
}

// Filesystem renames
renamePath(path.join(root, "packages/core/src/bot"), path.join(root, "packages/core/src/characters"));
renamePath(
  path.join(root, "packages/core/src/admin/bots"),
  path.join(root, "packages/core/src/admin/characters")
);
renamePath(path.join(root, "packages/core/src/discover"), path.join(root, "packages/core/src/navigation"));

const billingDir = path.join(root, "packages/core/src/billing");
const configDir = path.join(root, "packages/core/src/config");
if (!fs.existsSync(configDir)) fs.mkdirSync(configDir, { recursive: true });
if (fs.existsSync(path.join(billingDir, "app-url.ts"))) {
  fs.renameSync(path.join(billingDir, "app-url.ts"), path.join(configDir, "app-url.ts"));
}
if (fs.existsSync(path.join(root, "packages/core/src/brand.ts"))) {
  fs.renameSync(path.join(root, "packages/core/src/brand.ts"), path.join(configDir, "brand.ts"));
}

// Component renames
const componentsRoot = path.join(root, "apps/web/src/components");
renamePath(path.join(componentsRoot, "bots"), path.join(componentsRoot, "characters"));
renamePath(path.join(componentsRoot, "dashboard"), path.join(componentsRoot, "creator"));

const componentRenames = [
  ["bot-avatar.tsx", "character-avatar.tsx"],
  ["featured-bots-section.tsx", "featured-characters-section.tsx"],
  ["bots-admin-client.tsx", "characters-admin-client.tsx"],
  ["bot-card.tsx", "character-card.tsx"],
  ["bot-list.tsx", "character-list.tsx"],
  ["bot-form.tsx", "character-form.tsx"],
  ["bot-detail.tsx", "character-detail.tsx"],
  ["bot-cover-image.tsx", "character-cover-image.tsx"],
  ["bot-like-button.tsx", "character-like-button.tsx"],
  ["bot-meta-badges.tsx", "character-meta-badges.tsx"],
  ["bot-comments-section.tsx", "character-comments-section.tsx"],
  ["bot-social-actions.tsx", "character-social-actions.tsx"],
  ["bot-image-upload.tsx", "character-image-upload.tsx"],
  ["bot-variables-reference.tsx", "character-variables-reference.tsx"],
  ["bot-creator-card.tsx", "character-creator-card.tsx"],
  ["bot-summary-card.tsx", "character-summary-card.tsx"],
  ["chat-summary-card.tsx", "chat-summary-card.tsx"],
  ["creator-stats-panel.tsx", "creator-stats-panel.tsx"],
];

for (const [from, to] of componentRenames) {
  for (const dir of [
    path.join(componentsRoot, "characters"),
    path.join(componentsRoot, "creator"),
    path.join(componentsRoot, "sections"),
    path.join(componentsRoot, "admin"),
    path.join(componentsRoot, "shared"),
  ]) {
    renamePath(path.join(dir, from), path.join(dir, to));
  }
}

// API route renames
renamePath(
  path.join(root, "apps/web/src/app/api/bots"),
  path.join(root, "apps/web/src/app/api/characters")
);
renamePath(
  path.join(root, "apps/web/src/app/api/admin/bots"),
  path.join(root, "apps/web/src/app/api/admin/characters")
);

// Admin discover -> characters
renamePath(
  path.join(root, "apps/web/src/app/admin/discover"),
  path.join(root, "apps/web/src/app/admin/characters")
);

// Delete legacy routes
for (const legacy of [
  "apps/web/src/app/bots",
  "apps/web/src/app/dashboard",
  "apps/web/src/app/admin/bots",
  "apps/web/src/app/billing",
  "packages/core/src/db.ts",
  "packages/core/src/load-env.ts",
]) {
  const full = path.join(root, legacy);
  if (fs.existsSync(full)) {
    fs.rmSync(full, { recursive: true, force: true });
    console.log(`Removed: ${legacy}`);
  }
}

// Fix core internal imports: @/lib/ -> @/
const dirs = [
  path.join(root, "packages/core"),
  path.join(root, "apps/web"),
  path.join(root, "tests"),
];

const allFiles = dirs.flatMap((d) => walk(d));

for (const file of allFiles) {
  let content = fs.readFileSync(file, "utf8");
  let original = content;
  for (const [from, to] of REPLACEMENTS) {
    content = content.split(from).join(to);
  }
  // Core internal: @kawaii/core/foo -> relative or keep as package import
  if (file.includes("packages\\core\\") || file.includes("packages/core/")) {
    content = content.replace(/@kawaii\/core\//g, "@/");
  }
  if (content !== original) {
    fs.writeFileSync(file, content, "utf8");
  }
}

console.log("Restructure script complete.");
