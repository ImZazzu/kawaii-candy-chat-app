import fs from "node:fs";
import path from "node:path";

const root = path.resolve(import.meta.dirname, "..");

function rmrf(p) {
  if (!fs.existsSync(p)) return;
  fs.rmSync(p, { recursive: true, force: true });
  console.log("removed", path.relative(root, p));
}

// Remove legacy root src (unmigrated copy)
rmrf(path.join(root, "src"));

// Remove duplicate web lib (domain lives in @kawaii/core)
const webLib = path.join(root, "apps/web/src/lib");
const keepLib = new Set([
  "auth.ts",
  "auth.config.ts",
  "seo.ts",
  "utils.ts",
]);
for (const entry of fs.readdirSync(webLib, { withFileTypes: true })) {
  if (entry.name === "auth" && entry.isDirectory()) continue;
  if (keepLib.has(entry.name)) continue;
  rmrf(path.join(webLib, entry.name));
}

// Remove duplicate core bot folders
rmrf(path.join(root, "packages/core/src/bot"));
rmrf(path.join(root, "packages/core/src/admin/bots"));

// Remove duplicate web component folders
rmrf(path.join(root, "apps/web/src/components/bots"));
rmrf(path.join(root, "apps/web/src/components/dashboard"));
rmrf(path.join(root, "apps/web/src/lib/discover"));

// Remove stale API routes
rmrf(path.join(root, "apps/web/src/app/api/bots"));
rmrf(path.join(root, "apps/web/src/app/api/admin/bots"));

const textDirs = [
  path.join(root, "apps/web"),
  path.join(root, "packages/core"),
  path.join(root, "tests"),
];

const replacements = [
  [/botObjectKey/g, "characterObjectKey"],
  [/botPublicUrl/g, "characterPublicUrl"],
  [/BOT_MEDIA_KEY_PATTERN/g, "CHARACTER_MEDIA_KEY_PATTERN"],
  [/`bots\//g, "`characters/"],
  [/"bots\//g, '"characters/'],
  [/\/bots\//g, "/characters/"],
  [/\bbotId\b/g, "characterId"],
  [/\bBotRow\b/g, "CharacterRow"],
  [/\bbots:\s*CharacterRow/g, "characters: CharacterRow"],
  [/\{ bots:/g, "{ characters:"],
  [/\bbots\.map/g, "characters.map"],
  [/\bbots\.length/g, "characters.length"],
  [/\bbots\.filter/g, "characters.filter"],
  [/\bbots\.slice/g, "characters.slice"],
  [/\bbotsWithLikes\b/g, "charactersWithLikes"],
  [/\bbot=\{/g, "character={"],
  [/\bbots=\{/g, "characters={"],
  [/\bkey=\{bot\.id\}/g, "key={character.id}"],
  [/\bbot\.id\b/g, "character.id"],
  [/\bbot\.name\b/g, "character.name"],
  [/\bbot\.creator/g, "character.creator"],
  [/\bbot\.visibility/g, "character.visibility"],
  [/\bbot\.isFeatured/g, "character.isFeatured"],
  [/\bbot\.createdAt/g, "character.createdAt"],
  [/\bbot\.updatedAt/g, "character.updatedAt"],
  [/\bbot\._count/g, "character._count"],
  [/\bbot:\s*Character/g, "character: Character"],
  [/\bbot:\s*baseCharacter/g, "character: baseCharacter"],
  [/\bbot:\s*\{/g, "character: {"],
  [/\bbot:\s*character/g, "character: character"],
  [/\binterface BotDetail/g, "interface CharacterDetail"],
  [/\bBotDetailData\b/g, "CharacterDetailData"],
  [/\bBotDetailProps\b/g, "CharacterDetailProps"],
  [/\bBotDetail\b/g, "CharacterDetail"],
  [/\bBotFormValues\b/g, "CharacterFormValues"],
  [/\bBotFormProps\b/g, "CharacterFormProps"],
  [/\bBotForm\b/g, "CharacterForm"],
  [/\buploadBotImage\b/g, "uploadCharacterImage"],
  [/\bMyBotsPage\b/g, "MyCharactersPage"],
  [/\bBotSummary\b/g, "CharacterSummary"],
  [/\bBotSummaryCard\b/g, "CharacterSummaryCard"],
  [/\bfetchBots\b/g, "fetchCharacters"],
  [/\bdata\?\.bots\b/g, "data?.characters"],
  [/\buser\._count\.bots\b/g, "user._count.characters"],
  [/\bprivateBots\b/g, "privateCharacters"],
  [/\bVariableContextBotInput\b/g, "VariableContextCharacterInput"],
  [/\bCharacterPromptInput\b/g, "CharacterPromptInput"],
  [/\bgetLikedBotIdsForUser\b/g, "getLikedCharacterIdsForUser"],
  [/\battachLikedByMeToBots\b/g, "attachLikedByMeToCharacters"],
  [/\blistMyBots\b/g, "listMyCharacters"],
  [/\bcreateBot\b/g, "createCharacter"],
  [/\bgetBotById\b/g, "getCharacterById"],
  [/\btipBot\b/g, "tipCharacter"],
  [/\bbotService\b/g, "characterService"],
  [/\/api\/bots\b/g, "/api/characters"],
  [/\/bots\//g, "/discover/"],
  [/\bBotCardData\b/g, "CharacterCardData"],
  [/\bBotList\b/g, "CharacterList"],
  [/\bFeaturedBotsSection\b/g, "FeaturedCharactersSection"],
];

function walk(dir, files = []) {
  if (!fs.existsSync(dir)) return files;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      if (["node_modules", ".next", ".git"].includes(entry.name)) continue;
      walk(full, files);
    } else if (/\.(ts|tsx|md|json|mjs)$/.test(entry.name)) {
      files.push(full);
    }
  }
  return files;
}

for (const dir of textDirs) {
  for (const file of walk(dir)) {
    let text = fs.readFileSync(file, "utf8");
    let next = text;
    for (const [from, to] of replacements) {
      next = next.replace(from, to);
    }
    if (next !== text) {
      fs.writeFileSync(file, next);
      console.log("patched", path.relative(root, file));
    }
  }
}

console.log("done");
