/**
 * Types for the character and world library (src/cast/). The data itself is plain .mjs so that
 * Node scripts (scripts/draw-book.mjs, the story workbench) can import it without a build step.
 */

/** A colour of a character or world, with a hex picked from the existing illustrations. */
export interface CastColor {
  name: string;
  hex?: string;
}

/**
 * A picture that shows the character or world. `file` is relative to the repository root, e.g.
 * public/library/red-scarf/p01.jpg or a character sheet in 代码绘本样张/角色设定/.
 */
export interface CastReference {
  file: string;
  note: string;
}

export interface Character {
  /** kebab-case, stable: books, templates and scripts refer to it. */
  id: string;
  name: string;
  /** Other names the text uses for the same character. */
  aliases?: string[];
  species: string;
  /** Main character, family, friend… one short line. */
  role: string;
  /** Where the character lives. */
  worldId?: string;
  /** Library book ids the character appears in (src/library). */
  books: string[];
  look: {
    /** Body shape, size, face: what stays the same in every picture. */
    body: string;
    colors: CastColor[];
    outfit: string;
    /** Things the character often carries or has nearby. */
    props?: string;
  };
  personality: string[];
  /** 专属本领: the one thing this character does best, which stories can lean on. */
  ability?: string;
  /** Lines from the books (or in the books' voice) the character says. */
  catchphrases: string[];
  /** Sound words that belong to the character (脚步声、叫声…). */
  sounds?: string[];
  /** 招牌动作 and 小毛病: gestures and habits that make it recognisable. */
  habits?: string[];
  likes?: string[];
  fears?: string[];
  /** 画的时候: what image models get wrong about this character and how to prevent it. */
  drawingNotes?: string[];
  /** Story seeds from the character notes, not yet used in a book. */
  storyIdeas?: string[];
  /** Other characters it is often seen with: character ids or plain names. */
  relations?: { who: string; note: string }[];
  references: CastReference[];
  /** A ready-to-use Chinese paragraph for image prompts: the character's look in one breath. */
  prompt: string;
  /** The same in English, as on the character sheet's prompt (for the website's English prompts). */
  promptEn?: string;
  /**
   * What is not confirmed by 代码绘本样张/角色设定/角色档案.md, a character sheet prompt or the book
   * text, only inferred from the pictures or invented to fill a gap. Items marked （新） inside other
   * fields come from 角色档案.md: proposed there, not yet used in a book. Each entry names the field and the guess, e.g. "look.outfit: 毛衣颜色看插图推测".
   */
  guesses: string[];
}

export interface World {
  id: string;
  name: string;
  aliases?: string[];
  /** One paragraph: what kind of place this is, the season and mood. */
  setting: string;
  places: { name: string; look: string }[];
  palette: CastColor[];
  /** Art style paragraph for image prompts. */
  style: string;
  /** Character ids (or plain names for one-off neighbours) who live here. */
  recurringCast: string[];
  books: string[];
  /** Rules that keep the series consistent (what never happens, what always shows). */
  rules?: string[];
  references: CastReference[];
  /** A ready-to-use Chinese paragraph for image prompts: the place in one breath. */
  prompt: string;
  guesses: string[];
}
