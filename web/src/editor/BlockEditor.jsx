import { useEffect, useRef } from 'react'
import * as Blockly from 'blockly'
import { toolbox, theme } from './blocks.js'
import { codeFor, generatePrograms } from './generators.js'

const EMPTY_STATE = { blocks: { languageVersion: 0, blocks: [] } }

export default function BlockEditor({ initialState, onChange, onReady, onClose, onVariablesChange }) {
  const hostRef = useRef(null)
  const workspaceRef = useRef(null)

  useEffect(() => {
    const workspace = Blockly.inject(hostRef.current, {
      toolbox,
      theme,
      renderer: 'zelos',
      media: '/blockly-media/',
      sounds: false,
      grid: { spacing: 22, length: 3, colour: '#e3e7f6', snap: true },
      zoom: {
        controls: true,
        wheel: true,
        startScale: 0.85,
        minScale: 0.4,
        maxScale: 2,
        scaleSpeed: 1.15,
        pinch: true,
      },
      move: { scrollbars: true, drag: true, wheel: true },
      trashcan: true,
    })
    workspaceRef.current = workspace

    // Blockly's dynamic Variables category needs its flyout callback. Without
    // it, opening the category can leave the toolbox unresponsive.
    workspace.registerToolboxCategoryCallback(
      'VARIABLE',
      Blockly.Variables.flyoutCategory,
    )

    let quiet = true
    try {
      Blockly.serialization.workspaces.load(initialState || EMPTY_STATE, workspace)
    } catch (error) {
      console.error('[elfcode] could not restore blocks', error)
      Blockly.serialization.workspaces.load(EMPTY_STATE, workspace)
    }
    requestAnimationFrame(() => {
      quiet = false
      workspace.scrollCenter()
    })

    const api = {
      workspace,
      getState: () => Blockly.serialization.workspaces.save(workspace),
      getCode: () => codeFor(workspace),
      getPrograms: () => generatePrograms(workspace),
      getVariables: () => workspace.getAllVariables().map((variable) => variable.name),
      replaceState: (next) => {
        Blockly.serialization.workspaces.load(next || EMPTY_STATE, workspace)
        workspace.scrollCenter()
      },
      appendSnippet: (snippet) => {
        const state = Blockly.serialization.workspaces.save(workspace)
        if (!state.blocks) state.blocks = { languageVersion: 0, blocks: [] }
        const incoming = (snippet && snippet.blocks && snippet.blocks.blocks) || []
        const offset = (state.blocks.blocks || []).length * 36
        const moved = incoming.map((block) => ({
          ...block,
          x: (block.x || 40) + offset,
          y: (block.y || 40) + offset,
        }))
        state.blocks.blocks = [...(state.blocks.blocks || []), ...moved]
        Blockly.serialization.workspaces.load(state, workspace)
        workspace.scrollCenter()
      },
    }
    if (onVariablesChange) onVariablesChange(api.getVariables())
    if (onReady) onReady(api)

    let timer = 0
    const listener = () => {
      if (quiet) return
      clearTimeout(timer)
      timer = setTimeout(() => {
        if (onChange) onChange(api.getState(), api.getCode())
        if (onVariablesChange) onVariablesChange(api.getVariables())
      }, 300)
    }
    workspace.addChangeListener(listener)

    const observer = new ResizeObserver(() => Blockly.svgResize(workspace))
    observer.observe(hostRef.current)

    return () => {
      observer.disconnect()
      clearTimeout(timer)
      workspace.dispose()
      workspaceRef.current = null
      if (onClose) onClose()
    }
    // The workspace is created once; project switching remounts the editor.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  return <div className="blockly-host" ref={hostRef} />
}
