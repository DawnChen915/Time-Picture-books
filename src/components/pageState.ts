import { createContext } from "react";

/**
 * Where a page of the book is, for pictures that move (MovingPicture). PageTurner provides it.
 * still:   not in the reader at all (export, book list, the back of the turning paper): a plain picture
 * open:    lying open, being read
 * turning: one of the two pages of a turn in progress
 * away:    mounted next to the open page, out of sight
 */
export type PageState = "still" | "open" | "turning" | "away";

export const PageStateContext = createContext<PageState>("still");
