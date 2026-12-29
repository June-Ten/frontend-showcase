import DOMPurify from 'dompurify'
import hljs from 'highlight.js/lib/common'
import { marked } from 'marked'

function highlightCode(text: string, lang?: string) {
  if (lang && hljs.getLanguage(lang)) {
    return hljs.highlight(text, { language: lang }).value
  }
  return hljs.highlightAuto(text).value
}

marked.setOptions({
  gfm: true,
  breaks: true,
})

marked.use({
  renderer: {
    code({ text, lang }) {
      const language = lang && hljs.getLanguage(lang) ? lang : 'plaintext'
      const highlighted = highlightCode(text, language === 'plaintext' ? undefined : language)
      return `<pre class="hljs-code-block"><code class="hljs language-${language}">${highlighted}</code></pre>`
    },
  },
})

/**
 * Markdown HTML is untrusted (LLM / mock echo). Keep formatting tags, but drop
 * interactive chrome that can phish or overlay the chat UI.
 */
const CHAT_PURIFY_CONFIG: DOMPurify.Config = {
  USE_PROFILES: { html: true },
  ADD_ATTR: ['class'],
  FORBID_TAGS: [
    'form',
    'input',
    'button',
    'textarea',
    'select',
    'option',
    'optgroup',
    'style',
    'dialog',
    'object',
    'embed',
    'base',
  ],
  FORBID_ATTR: ['action', 'formaction'],
}

export function renderChatMarkdown(content: string): string {
  if (!content) return ''
  const raw = marked.parse(content, { async: false }) as string
  return DOMPurify.sanitize(raw, CHAT_PURIFY_CONFIG)
}
