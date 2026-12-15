// Compiles block states that are not open in the editor, so every sprite's
// scripts run — not just the one whose workspace is on screen.

import * as Blockly from 'blockly'
import { generatePrograms } from './generators.js'
import { EMPTY_BLOCKS } from './model.js'

export function programsFromState(state) {
  const workspace = new Blockly.Workspace()
  try {
    Blockly.serialization.workspaces.load(state || EMPTY_BLOCKS, workspace)
    return generatePrograms(workspace)
  } catch (error) {
    console.error('[elfcode] could not read a sprite’s blocks', error)
    return []
  } finally {
    workspace.dispose()
  }
}
