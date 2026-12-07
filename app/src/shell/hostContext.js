// CI1: what the shell host (shell/ShellHost.jsx) tells the pages: { active: the host is drawing the shell, register({ page, title, back }) }.
// Null when a page is drawn on its own (a test mounting one page), then the page draws the whole shell itself.
import { createContext } from "react";

export const HostContext = createContext(null);