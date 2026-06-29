#!/usr/bin/env node
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const TEXT_EXTENSIONS = new Set([".ts", ".tsx"]);

const REPLACEMENTS = [
  ["BotPromptInput", "CharacterPromptInput"],
  ["Prisma.BotWhereInput", "Prisma.CharacterWhereInput"],
  ["Prisma.BotOrderByWithRelationInput", "Prisma.CharacterOrderByWithRelationInput"],
  ["import { Bot } from \"@prisma/client\"", "import { Character } from \"@prisma/client\""],
  ["Pick<\n  Bot,", "Pick<\n  Character,"],
  ["getLikedBotIdsForUser", "getLikedCharacterIdsForUser"],
  ["tipBot", "tipCharacter"],
  ["saveBotImage", "saveCharacterImage"],
  ["updateOwnedBot", "updateOwnedCharacter"],
  ["deleteOwnedBot", "deleteOwnedCharacter"],
  ["listPublicBotTags", "listPublicCharacterTags"],
  ["getPublicBotTags", "getPublicCharacterTags"],
  ["publicBotInclude", "publicCharacterInclude"],
  ["buildPublicBotsWhere", "buildPublicCharactersWhere"],
  ["getTrendingPublicBots", "getTrendingPublicCharacters"],
  ["isAllowedBotMediaKey", "isAllowedCharacterMediaKey"],
  ["parseBotKey", "parseCharacterKey"],
  ["generateBotResponse", "generateCharacterResponse"],
  ["@/billing/app-url", "@/config/app-url"],
  ["@/lib/auth/tokens", "@/auth/tokens"],
  ["@/lib/seo", "@/config/seo-defaults"],
  ["from \"@/lib/auth/password-strength\"", "from \"@kawaii/core/auth/password-strength\""],
  ["from \"@/lib/auth/tokens\"", "from \"@kawaii/core/auth/tokens\""],
  ["  bot: BotPromptInput", "  character: CharacterPromptInput"],
  ["  bot: CharacterPromptInput", "  character: CharacterPromptInput"],
  ["input.bot", "input.character"],
  ["bot: input.bot", "character: input.character"],
  ["bot: input.character", "character: input.character"],
  ["buildVariableContext({ bot:", "buildVariableContext({ character:"],
  ["{ bot,", "{ character,"],
  ["(bot)", "(character)"],
  ["(bot,", "(character,"],
  [" bots.map", " characters.map"],
  ["...bot,", "...character,"],
  ["const bot =", "const character ="],
  ["if (!bot)", "if (!character)"],
  ["throw new Error(\"Bot not found\")", "throw new Error(\"Character not found\")"],
  ["@kawaii/core/billing/app-url", "@kawaii/core/config/app-url"],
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

for (const file of [
  ...walk(path.join(root, "packages/core")),
  ...walk(path.join(root, "apps/web")),
  ...walk(path.join(root, "tests")),
]) {
  let content = fs.readFileSync(file, "utf8");
  const original = content;
  for (const [from, to] of REPLACEMENTS) content = content.split(from).join(to);
  if (content !== original) fs.writeFileSync(file, content, "utf8");
}

console.log("Pass 2 complete.");
