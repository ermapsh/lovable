import { useMemo } from 'react'
import type { BackendChatEvent, BackendChatEventType } from '../lib/types'

const PARSE_REGEX = /<(tool|message|file|thought)(?:[^>]*)>([\s\S]*?)(?:<\/\1>|$)/gi
const ATTR_REGEX = /(?:path|args)="([^"]+)"/i

export function parseStreamEvents(streamBuffer: string): BackendChatEvent[] {
  if (!streamBuffer) return []

  const events: BackendChatEvent[] = []
  let match: RegExpExecArray | null
  let foundTag = false

  PARSE_REGEX.lastIndex = 0
  while ((match = PARSE_REGEX.exec(streamBuffer)) !== null) {
    foundTag = true
    const [fullMatch, tagName, rawContent] = match
    const tag = tagName.toLowerCase()

    const openTagEnd = fullMatch.indexOf('>')
    const openTag = openTagEnd >= 0 ? fullMatch.slice(0, openTagEnd + 1) : ''
    const attrMatch = ATTR_REGEX.exec(openTag)
    const attrValue = attrMatch ? attrMatch[1] : undefined

    let type: BackendChatEventType = 'MESSAGE'
    let filePath: string | undefined
    let metadata: string | undefined

    if (tag === 'tool') {
      type = 'TOOL_LOG'
      metadata = attrValue
    } else if (tag === 'file') {
      type = 'FILE_EDIT'
      filePath = attrValue
    } else if (tag === 'thought') {
      type = 'THOUGHT'
    }

    events.push({
      type,
      content: rawContent.trim(),
      filePath,
      metadata,
    })
  }

  // Fallback for plain-text responses without XML tags
  if (!foundTag && streamBuffer.trim()) {
    events.push({ type: 'MESSAGE', content: streamBuffer })
  }

  return events
}

export function useStreamParser(streamBuffer: string): BackendChatEvent[] {
  return useMemo(() => parseStreamEvents(streamBuffer), [streamBuffer])
}
