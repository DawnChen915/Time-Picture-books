/**
 * Character and world library: one card per recurring character and per story world, read by the
 * library books, scripts/draw-book.mjs and the custom templates. The data is in characters.mjs and
 * worlds.mjs (plain JS so Node scripts can import it); this file adds the types for TypeScript.
 */
import * as cast from "./prompt.mjs";
import type { Character, World } from "./types";

export type { Character, World, CastColor, CastReference } from "./types";

export const CHARACTERS: Character[] = cast.CHARACTERS;
export const WORLDS: World[] = cast.WORLDS;

export const getCharacter: (id: string) => Character = cast.getCharacter;
export const getWorld: (id: string) => World = cast.getWorld;
export const charactersInBook: (bookId: string) => Character[] = cast.charactersInBook;
export const worldOfBook: (bookId: string) => World | undefined = cast.worldOfBook;
export const characterPrompt: (id: string) => string = cast.characterPrompt;
export const worldPrompt: (id: string) => string = cast.worldPrompt;
export const castPrompt: (ids: string[]) => string = cast.castPrompt;
export const referencesFor: (opts: { characters?: string[]; world?: string; perCharacter?: number; perWorld?: number }) => string[] =
  cast.referencesFor;
