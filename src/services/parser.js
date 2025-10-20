const TAG_REGEX = /#([\p{L}\p{N}-]{1,20})/giu
const PRIORITY_REGEX = /!(low|normal|high)/i
const TIME_REGEX = /@(\d{1,2})(?::(\d{2}))?/i

export function parseTitleInput(input) {
  let workingTitle = input
  const tags = new Set()

  workingTitle = workingTitle.replace(TAG_REGEX, (_, tag) => {
    const cleaned = tag.toLowerCase()
    if (cleaned) tags.add(cleaned)
    return ''
  })

  let priority
  const priorityMatch = workingTitle.match(PRIORITY_REGEX)
  if (priorityMatch) {
    priority = priorityMatch[1].toLowerCase()
    workingTitle = workingTitle.replace(PRIORITY_REGEX, '')
  }

  let time
  const timeMatch = workingTitle.match(TIME_REGEX)
  if (timeMatch) {
    const hours = String(Math.min(Number(timeMatch[1]), 23)).padStart(2, '0')
    const minutes = String(
      Math.min(Number(timeMatch[2] ?? '0'), 59)
    ).padStart(2, '0')
    time = `${hours}:${minutes}`
    workingTitle = workingTitle.replace(TIME_REGEX, '')
  }

  const title = workingTitle.replace(/\s+/g, ' ').trim()

  return {
    title,
    tags: Array.from(tags),
    priority,
    time
  }
}
