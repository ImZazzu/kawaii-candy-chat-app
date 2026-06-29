/** REST API path constants shared by web and future clients. */
export const API_CHARACTERS = "/api/characters";
export const API_CHARACTERS_PUBLIC = "/api/characters/public";

export function apiCharacterPath(id: string): string {
  return `${API_CHARACTERS}/${id}`;
}

export function apiCharacterLikesPath(id: string): string {
  return `${apiCharacterPath(id)}/likes`;
}

export function apiCharacterCommentsPath(id: string): string {
  return `${apiCharacterPath(id)}/comments`;
}

export function apiCharacterTipPath(id: string): string {
  return `${apiCharacterPath(id)}/tip`;
}

export function apiCharacterImagePath(id: string): string {
  return `${apiCharacterPath(id)}/image`;
}

export const API_ADMIN_CHARACTERS = "/api/admin/characters";

export function apiAdminCharacterPath(id: string): string {
  return `${API_ADMIN_CHARACTERS}/${id}`;
}

export const API_MEDIA_CHARACTERS = "/api/media/characters";

export function apiMediaCharacterPath(id: string, ext: string): string {
  return `${API_MEDIA_CHARACTERS}/${id}.${ext}`;
}
